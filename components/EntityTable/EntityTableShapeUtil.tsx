"use client";

import {
  BaseBoxShapeUtil,
  HTMLContainer,
  Rectangle2d,
  Vec,
  resizeBox,
  type HandleSnapGeometry,
  type TLResizeInfo,
  type TLShapeUtilCanBindOpts,
} from "tldraw";
import { EntityTableView } from "./EntityTableView";
import {
  ENTITY_TABLE_TYPE,
  MIN_TABLE_WIDTH,
  TABLE_HEADER_HEIGHT,
  TABLE_ROW_HEIGHT,
  TABLE_WIDTH,
  createStarterRows,
  entityTableShapeProps,
  getTableHeight,
  normalizeRow,
  type EntityRow,
  type EntityTableProps,
  type EntityTableShape,
  type LegacyEntityRow,
} from "./EntityTableShape";

/**
 * Custom tldraw `ShapeUtil` for `"entity-table"` ERD shapes.
 *
 * Extending `BaseBoxShapeUtil` gives us rectangular hit-testing, bounds,
 * and standard resize-box helpers while letting us override:
 * - `canEdit()` -> double-click opens inline table/row editing
 * - `canBind()` -> arrows can bind to `"entity-table"` shapes
 * - `onResize()` -> width-only resizing (height stays locked to `getTableHeight(rows.length)`)
 * - `onBeforeCreate()` / `onBeforeUpdate()` -> enforces exact height invariant
 * - `getHandleSnapGeometry()` -> exposes left/right anchor points per column row
 * - `getIndicatorPath()` -> draws the tldraw v5 selection outline around the card
 */
export class EntityTableShapeUtil extends BaseBoxShapeUtil<EntityTableShape> {
  static override type = ENTITY_TABLE_TYPE;
  static override props = entityTableShapeProps;

  /**
   * Default props used whenever `editor.createShape({ type: "entity-table" })`
   * omits optional properties.
   */
  override getDefaultProps(): EntityTableProps {
    const starterRows = createStarterRows();
    return {
      w: TABLE_WIDTH,
      h: getTableHeight(starterRows.length),
      tableName: "table_name",
      rows: starterRows,
    };
  }

  /**
   * Enables tldraw's built-in double-click edit mode (`select.editing_shape`).
   */
  override canEdit(): boolean {
    return true;
  }

  /**
   * Allows arrows (and only arrow bindings) to attach to this table shape.
   */
  override canBind({ bindingType }: TLShapeUtilCanBindOpts): boolean {
    return bindingType === "arrow";
  }

  /**
   * Keeps the selection resize handles active (height is locked inside `onResize`).
   */
  override canResize(): boolean {
    return true;
  }

  /**
   * Width and height are independent (height is derived from `rows.length`, not aspect ratio).
   */
  override isAspectRatioLocked(): boolean {
    return false;
  }

  /**
   * Defines the 2D hit-test and arrow-intersection box for the table.
   * Always uses `getTableHeight(rows.length)` so bounds match the rendered rows.
   */
  override getGeometry(shape: EntityTableShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: getTableHeight(shape.props.rows.length),
      isFilled: true,
    });
  }

  /**
   * Selection / hover outline path used by tldraw v5's canvas indicator renderer.
   * Matches the `rounded-[10px]` border radius of `EntityTableView`.
   */
  override getIndicatorPath(shape: EntityTableShape): Path2D {
    const path = new Path2D();
    const height = getTableHeight(shape.props.rows.length);
    path.roundRect(0, 0, shape.props.w, height, 10);
    return path;
  }

  /**
   * Width-only resize: passes `minHeight = maxHeight = fixedHeight` to `resizeBox`
   * so dragging corner or top/bottom handles can widen/narrow the table without
   * ever stretching its vertical height.
   */
  override onResize(
    shape: EntityTableShape,
    info: TLResizeInfo<EntityTableShape>
  ) {
    const fixedHeight = getTableHeight(shape.props.rows.length);
    const resized = resizeBox(shape, info, {
      minWidth: MIN_TABLE_WIDTH,
      minHeight: fixedHeight,
      maxHeight: fixedHeight,
    });

    return {
      ...resized,
      props: {
        ...resized.props,
        h: fixedHeight,
      },
    };
  }

  private normalizeProps(props: EntityTableProps): EntityTableProps {
    const fixedHeight = getTableHeight(props.rows.length);
    const hasLegacyRow = props.rows.some(
      (row) => (row as LegacyEntityRow).dataType === undefined
    );
    if (!hasLegacyRow && props.h === fixedHeight) return props;

    const normalizedRows: EntityRow[] = hasLegacyRow
      ? props.rows.map((row) => normalizeRow(row as LegacyEntityRow))
      : props.rows;

    return {
      ...props,
      h: fixedHeight,
      rows: normalizedRows,
    };
  }

  /**
   * Keeps `props.h` synchronized with `rows.length` and upgrades legacy `datatype` rows on create.
   */
  override onBeforeCreate(next: EntityTableShape): EntityTableShape {
    const normalized = this.normalizeProps(next.props);
    if (normalized === next.props) return next;
    return { ...next, props: normalized };
  }

  /**
   * Keeps `props.h` synchronized with `rows.length` and upgrades legacy `datatype` rows on update.
   */
  override onBeforeUpdate(
    _prev: EntityTableShape,
    next: EntityTableShape
  ): EntityTableShape {
    const normalized = this.normalizeProps(next.props);
    if (normalized === next.props) return next;
    return { ...next, props: normalized };
  }

  /**
   * Exposes left and right edge midpoints for every column row as snap points
   * when dragging handles (such as arrow endpoints) near the table.
   */
  override getHandleSnapGeometry(shape: EntityTableShape): HandleSnapGeometry {
    const { w, rows } = shape.props;
    const points: Vec[] = [];

    if (rows.length === 0) {
      const midY = TABLE_HEADER_HEIGHT + TABLE_ROW_HEIGHT / 2;
      points.push(new Vec(0, midY), new Vec(w, midY));
    } else {
      for (let i = 0; i < rows.length; i++) {
        const rowCenterY = TABLE_HEADER_HEIGHT + i * TABLE_ROW_HEIGHT + TABLE_ROW_HEIGHT / 2;
        points.push(new Vec(0, rowCenterY), new Vec(w, rowCenterY));
      }
    }

    return {
      outline: this.getGeometry(shape),
      points,
    };
  }

  /**
   * Renders the table's React UI inside tldraw's `HTMLContainer`.
   */
  override component(shape: EntityTableShape) {
    return (
      <HTMLContainer
        id={shape.id}
        style={{
          width: shape.props.w,
          height: getTableHeight(shape.props.rows.length),
        }}
      >
        <EntityTableView shape={shape} />
      </HTMLContainer>
    );
  }
}
