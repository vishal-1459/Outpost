import { clamp, type Editor, type TLArrowBinding, type TLBinding } from "tldraw";
import {
  ENTITY_TABLE_TYPE,
  TABLE_HEADER_HEIGHT,
  TABLE_ROW_HEIGHT,
  getTableHeight,
  rowAnchorY,
  type EntityTableShape,
} from "./EntityTableShape";

/**
 * Computes a normalized anchor (`{ x, y }` in 0..1) snapped to the nearest column row
 * and left/right edge of an `"entity-table"` shape.
 */
function snapAnchorToNearestRow(
  editor: Editor,
  table: EntityTableShape,
  binding: TLArrowBinding
): { x: number; y: number } {
  const w = table.props.w;
  const rows = table.props.rows;
  const h = getTableHeight(rows.length);

  // When tldraw creates a fast/imprecise binding (`isPrecise === false`), it defaults
  // `normalizedAnchor` to `{ x: 0.5, y: 0.5 }`. Read the live pointer in table-local
  // space so fast arrow draws still target the exact row under the cursor.
  let localX: number;
  let localY: number;
  if (!binding.props.isPrecise) {
    const pagePoint = editor.inputs.getCurrentPagePoint();
    const localPoint = editor.getPointInShapeSpace(table, pagePoint);
    localX = localPoint.x;
    localY = localPoint.y;
  } else {
    localX = binding.props.normalizedAnchor.x * w;
    localY = binding.props.normalizedAnchor.y * h;
  }

  // Pick left (`0`) or right (`1`) edge depending on which side of the table is closer.
  // Note: tldraw clamps `normalizedAnchor` slightly inward from 0/1 internally,
  // while `snap: "edge"` attaches the arrowhead cleanly to the outer table border.
  const snappedX = localX < w / 2 ? 0 : 1;

  // Clamp the Y offset to the rows area (below the header) and snap using `rowAnchorY`.
  const rowIndex =
    rows.length === 0
      ? 0
      : clamp(
          Math.floor((localY - TABLE_HEADER_HEIGHT) / TABLE_ROW_HEIGHT),
          0,
          rows.length - 1
        );

  return {
    x: snappedX,
    y: rowAnchorY(rowIndex, rows.length),
  };
}

/**
 * Normalizes any arrow binding targeting an `"entity-table"` shape so the arrow
 * always binds precisely to the nearest column row edge.
 */
function snapArrowBindingIfTable(
  editor: Editor,
  binding: TLBinding,
  source: "user" | "remote"
): TLBinding {
  // Only adjust local user edits; remote multiplayer records are already snapped.
  if (source !== "user" || binding.type !== "arrow") {
    return binding;
  }

  const target = editor.getShape(binding.toId);
  if (!target || target.type !== ENTITY_TABLE_TYPE) {
    return binding;
  }

  const snappedAnchor = snapAnchorToNearestRow(editor, target, binding);

  return {
    ...binding,
    props: {
      ...binding.props,
      // `isPrecise: true` tells tldraw's arrow renderer to honor `normalizedAnchor`
      // instead of snapping back to the shape's center `{ x: 0.5, y: 0.5 }`.
      isPrecise: true,
      snap: "edge",
      normalizedAnchor: snappedAnchor,
    },
  };
}

/**
 * Registers tldraw store side-effects so arrows drawn onto or dragged along an
 * `"entity-table"` shape snap their binding to the nearest column row.
 *
 * Returns an unsubscribe function to call when the editor unmounts.
 */
export function registerEntityTableArrowSnapping(editor: Editor): () => void {
  const unsubCreate = editor.sideEffects.registerBeforeCreateHandler(
    "binding",
    (binding, source) => snapArrowBindingIfTable(editor, binding, source)
  );

  const unsubChange = editor.sideEffects.registerBeforeChangeHandler(
    "binding",
    (_prev, next, source) => snapArrowBindingIfTable(editor, next, source)
  );

  return () => {
    unsubCreate();
    unsubChange();
  };
}
