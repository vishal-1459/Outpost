import {
  T,
  Validator,
  type RecordProps,
  type TLBaseShape,
} from "tldraw";

/**
 * Unique shape type identifier registered with tldraw's schema and ShapeUtil.
 */
export const ENTITY_TABLE_TYPE = "entity-table" as const;

/**
 * Fixed layout dimensions (in canvas pixels).
 * Because height is always derived from `getTableHeight(rows.length)`,
 * the table geometry, selection outline, and arrow row-snapping stay in sync.
 */
export const TABLE_HEADER_HEIGHT = 40;
export const TABLE_ROW_HEIGHT = 32;
export const MIN_TABLE_WIDTH = 240;
export const TABLE_WIDTH = 296;

/**
 * Computes the exact height of an entity table from its row count
 * (header height + at least 1 row height).
 */
export function getTableHeight(rowCount: number): number {
  return TABLE_HEADER_HEIGHT + Math.max(1, rowCount) * TABLE_ROW_HEIGHT;
}

/**
 * Computes the vertical center of `rowIndex` as a `0..1` fraction of the table height,
 * used to anchor relationship arrows onto a specific column row.
 */
export function rowAnchorY(rowIndex: number, rowCount: number): number {
  const safeCount = Math.max(1, rowCount);
  const clampedIndex = Math.max(0, Math.min(rowIndex, safeCount - 1));
  const rowCenterY =
    TABLE_HEADER_HEIGHT + clampedIndex * TABLE_ROW_HEIGHT + TABLE_ROW_HEIGHT / 2;
  return rowCenterY / getTableHeight(safeCount);
}

/**
 * Single column definition inside an ERD table.
 */
export interface EntityRow {
  id: string;
  name: string;
  dataType: string;
  isPK: boolean;
  isFK: boolean;
}

/**
 * Legacy shape row shape (persisted before `datatype` was renamed to `dataType`).
 */
export type LegacyEntityRow = Omit<EntityRow, "dataType"> & {
  dataType?: string;
  datatype?: string;
};

/**
 * Normalizes a row (including legacy persisted rows that used `datatype`) into a clean `EntityRow`.
 */
export function normalizeRow(row: LegacyEntityRow): EntityRow {
  return {
    id: row.id,
    name: row.name,
    dataType: row.dataType ?? row.datatype ?? "text",
    isPK: row.isPK,
    isFK: row.isFK,
  };
}

/**
 * Builds a complete `EntityRow` with a fresh `crypto.randomUUID()` id and defaults
 * (`name: ""`, `dataType: "text"`, `isPK: false`, `isFK: false`), overridden by `row`.
 */
export function newRow(row: Partial<EntityRow> = {}): EntityRow {
  return {
    name: "",
    dataType: "text",
    isPK: false,
    isFK: false,
    ...row,
    id: row.id ?? crypto.randomUUID(),
  };
}

/**
 * Custom props stored on every `"entity-table"` shape record in tldraw's store.
 */
export interface EntityTableProps {
  w: number;
  h: number;
  tableName: string;
  rows: EntityRow[];
}

/**
 * Full tldraw shape type combining base TLShape fields (id, x, y, rotation, etc.)
 * with our custom EntityTableProps.
 */
export type EntityTableShape = TLBaseShape<typeof ENTITY_TABLE_TYPE, EntityTableProps>;

/**
 * Module augmentation registers `"entity-table"` with tldraw's global shape map
 * so `editor.createShape`, `editor.updateShape`, and `getShape` are strongly typed.
 */
declare module "@tldraw/tlschema" {
  export interface TLGlobalShapePropsMap {
    [ENTITY_TABLE_TYPE]: EntityTableProps;
  }
}

const strictRowValidator = T.object({
  id: T.string,
  name: T.string,
  dataType: T.string,
  isPK: T.boolean,
  isFK: T.boolean,
});

/**
 * Runtime validator for a single column row.
 * Accepts both `dataType` and legacy `datatype` so existing persisted snapshots /
 * `@tldraw/sync` rooms can load without throwing validation errors before normalization.
 */
const entityRowValidator: Validator<EntityRow> = new Validator((value) => {
  if (typeof value === "object" && value !== null) {
    const candidate = value as Record<string, unknown>;
    if (
      candidate.dataType === undefined &&
      typeof candidate.datatype === "string"
    ) {
      T.string.validate(candidate.id);
      T.string.validate(candidate.name);
      T.boolean.validate(candidate.isPK);
      T.boolean.validate(candidate.isFK);
      return value as EntityRow;
    }
  }
  return strictRowValidator.validate(value);
});

/**
 * Schema validators for all props on `"entity-table"`.
 * Attached to `EntityTableShapeUtil.props` so tldraw and `@tldraw/sync`
 * validate incoming multiplayer updates automatically.
 */
export const entityTableShapeProps: RecordProps<EntityTableShape> = {
  w: T.nonZeroNumber,
  h: T.nonZeroNumber,
  tableName: T.string,
  rows: T.arrayOf(entityRowValidator),
};

/**
 * Builds the default starter columns dropped by the "Add table" toolbar button.
 */
export function createStarterRows(): EntityRow[] {
  return [
    newRow({ name: "id", dataType: "uuid", isPK: true }),
    newRow({ name: "created_at", dataType: "timestamptz" }),
  ];
}
