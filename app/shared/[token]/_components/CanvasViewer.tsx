"use client";

import {
  ENTITY_TABLE_TYPE,
  EntityTableShapeUtil,
  getTableHeight,
  normalizeRow,
  type EntityTableShape,
  type LegacyEntityRow,
} from "@/components/EntityTable";
import {
  Tldraw,
  type Editor,
  type TLComponents,
  type TLEditorSnapshot,
} from "tldraw";
import "tldraw/tldraw.css";

const CUSTOM_SHAPE_UTILS = [EntityTableShapeUtil];

const READONLY_COMPONENTS: TLComponents = {
  StylePanel: null,
  PageMenu: null,
  MainMenu: null,
};

export function CanvasViewer({
  initialSnapshot,
}: {
  initialSnapshot: TLEditorSnapshot | null;
}) {
  const handleMount = (editor: Editor) => {
    editor.updateInstanceState({ isReadonly: true });

    // Upgrade any legacy `datatype` rows on saved snapshots before rendering.
    const legacyTableUpdates = editor
      .getCurrentPageShapes()
      .filter((s): s is EntityTableShape => s.type === ENTITY_TABLE_TYPE)
      .filter((table) =>
        table.props.rows.some((r) => (r as LegacyEntityRow).dataType === undefined)
      )
      .map((table) => {
        const rows = table.props.rows.map((r) =>
          normalizeRow(r as LegacyEntityRow)
        );
        return {
          id: table.id,
          type: ENTITY_TABLE_TYPE,
          props: { rows, h: getTableHeight(rows.length) },
        };
      });

    if (legacyTableUpdates.length > 0) {
      editor.updateShapes(legacyTableUpdates);
    }

    const fit = () => {
      if (editor.getCurrentPageShapeIds().size > 0) {
        editor.zoomToFit({ animation: { duration: 0 } });
      }
    };

    fit();
    const frameId = requestAnimationFrame(fit);
    return () => cancelAnimationFrame(frameId);
  };

  return (
    <div className="isolate h-full">
      <Tldraw
        snapshot={initialSnapshot ?? undefined}
        shapeUtils={CUSTOM_SHAPE_UTILS}
        components={READONLY_COMPONENTS}
        onMount={handleMount}
        colorScheme="dark"
      />
    </div>
  );
}
