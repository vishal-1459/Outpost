"use client";

import { useState } from "react";
import { Check, Plus, Table2, Trash2 } from "lucide-react";
import { stopEventPropagation, useEditor, useIsEditing } from "tldraw";
import {
  TABLE_HEADER_HEIGHT,
  TABLE_ROW_HEIGHT,
  getTableHeight,
  newRow,
  normalizeRow,
  type EntityRow,
  type EntityTableShape,
  type LegacyEntityRow,
} from "./EntityTableShape";

/**
 * React UI rendered inside tldraw's `<HTMLContainer>` for each `"entity-table"` shape.
 *
 * Interaction model:
 * - Normal mode (`!isEditing`): displays the amber-themed header, column names, types,
 *   and active PK/FK badges cleanly while letting tldraw drag/select/bind arrows.
 * - Edit mode (`isEditing === true`, via double-clicking the table): makes the header
 *   `tableName`, "+ Row" button, and ALL rows (name, dataType, PK toggle, FK toggle,
 *   and delete button) directly editable inline.
 *
 * Important tldraw detail:
 * Interactive controls call `onPointerDown={stopEventPropagation}` so clicking inputs
 * or toggle buttons doesn't bubble to tldraw's canvas drag/deselect handlers.
 */
export function EntityTableView({ shape }: { shape: EntityTableShape }) {
  const editor = useEditor();

  // `useIsEditing` is reactive and becomes `true` when tldraw enters `select.editing_shape`
  // for this shape ID (triggered by double-clicking the shape).
  const isEditing = useIsEditing(shape.id);

  // Remembers a newly added row ID so its name input gets auto-focused.
  const [focusedRowId, setFocusedRowId] = useState<string | null>(null);

  const { tableName, rows: rawRows } = shape.props;
  // Normalize any legacy `datatype` rows that were saved before the rename to `dataType`.
  const rows = rawRows.map((row) => normalizeRow(row as LegacyEntityRow));

  /**
   * Helper to patch props on this shape while keeping `h` locked to the row count.
   */
  const updateTable = (
    patch: Partial<Pick<EntityTableShape["props"], "tableName" | "rows">>
  ) => {
    const nextRows = patch.rows ?? rows;
    editor.updateShape({
      id: shape.id,
      type: shape.type,
      props: {
        ...patch,
        h: getTableHeight(nextRows.length),
      },
    });
  };

  /**
   * Appends a new column row and focuses its name input immediately.
   */
  const handleAddRow = () => {
    const addedRow = newRow({ name: `column_${rows.length + 1}` });
    const nextRows = [...rows, addedRow];
    updateTable({ rows: nextRows });
    setFocusedRowId(addedRow.id);
  };

  /**
   * Updates one or more fields on a single row by ID.
   */
  const handleUpdateRow = (rowId: string, patch: Partial<EntityRow>) => {
    const nextRows = rows.map((row) =>
      row.id === rowId ? { ...row, ...patch } : row
    );
    updateTable({ rows: nextRows });
  };

  /**
   * Removes a row by ID and recalculates the shape's height via `updateTable`.
   */
  const handleDeleteRow = (rowId: string) => {
    const nextRows = rows.filter((row) => row.id !== rowId);
    if (focusedRowId === rowId) {
      setFocusedRowId(null);
    }
    updateTable({ rows: nextRows });
  };

  /**
   * Exits tldraw's shape-editing state cleanly (for Enter / Escape / Done button).
   */
  const exitEditMode = () => {
    setFocusedRowId(null);
    editor.setEditingShape(null);
  };

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden rounded-[10px] border border-primary/30 bg-card text-card-foreground shadow-[0_12px_32px_rgba(0,0,0,0.5)] select-none"
      // Allow pointer interactions inside HTML inputs/buttons when tldraw is in edit mode.
      style={{ pointerEvents: isEditing ? "all" : "none" }}
    >
      {/* Header bar: styled in Outpost's amber primary/accent theme */}
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b border-primary/25 bg-gradient-to-r from-primary/20 via-primary/12 to-accent/70 px-3"
        style={{ height: TABLE_HEADER_HEIGHT }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Table2 className="size-3.5 shrink-0 text-primary" />

          {isEditing ? (
            <input
              type="text"
              value={tableName}
              aria-label="Table name"
              onPointerDown={stopEventPropagation}
              onChange={(e) => updateTable({ tableName: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === "Escape") {
                  e.preventDefault();
                  exitEditMode();
                }
              }}
              className="min-w-0 flex-1 rounded border border-primary/50 bg-background/70 px-1.5 py-0.5 text-xs font-semibold text-foreground outline-none focus:border-primary"
            />
          ) : (
            <span className="truncate text-xs font-semibold tracking-tight text-accent-foreground">
              {tableName || "untitled_table"}
            </span>
          )}
        </div>

        {isEditing && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              title="Add column row"
              onPointerDown={stopEventPropagation}
              onClick={handleAddRow}
              className="inline-flex h-6 items-center gap-1 rounded border border-primary/50 bg-primary/20 px-1.5 font-mono text-[10px] font-medium text-primary transition-colors hover:bg-primary/30"
            >
              <Plus className="size-3" />
              Row
            </button>
            <button
              type="button"
              title="Done editing"
              onPointerDown={stopEventPropagation}
              onClick={exitEditMode}
              className="inline-flex size-6 items-center justify-center rounded border border-white/15 bg-background/50 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Check className="size-3" />
            </button>
          </div>
        )}
      </div>

      {/* Column rows: exact `TABLE_ROW_HEIGHT` per row so arrows snap accurately */}
      <div className="flex flex-1 flex-col divide-y divide-border/70">
        {rows.length === 0 ? (
          <div
            style={{ height: TABLE_ROW_HEIGHT }}
            className="flex shrink-0 items-center px-3 font-mono text-[11px] text-muted-foreground/70"
          >
            No columns
          </div>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              style={{ height: TABLE_ROW_HEIGHT }}
              className={`flex shrink-0 items-center justify-between gap-2 px-2.5 transition-colors ${
                isEditing ? "hover:bg-white/[0.03]" : ""
              }`}
            >
              {isEditing ? (
                /* Edit mode: every row exposes name, dataType, PK/FK toggles, and delete */
                <div
                  className="flex min-w-0 flex-1 items-center gap-1"
                  onPointerDown={stopEventPropagation}
                >
                  <input
                    type="text"
                    value={row.name}
                    aria-label="Column name"
                    autoFocus={focusedRowId === row.id}
                    onChange={(e) =>
                      handleUpdateRow(row.id, { name: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        e.preventDefault();
                        exitEditMode();
                      }
                    }}
                    className="min-w-0 flex-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground outline-none focus:border-primary"
                  />

                  <input
                    type="text"
                    value={row.dataType}
                    aria-label="Column data type"
                    onChange={(e) =>
                      handleUpdateRow(row.id, { dataType: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        e.preventDefault();
                        exitEditMode();
                      }
                    }}
                    className="w-16 shrink-0 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground outline-none focus:border-primary focus:text-foreground"
                  />

                  <button
                    type="button"
                    title="Toggle Primary Key"
                    aria-pressed={row.isPK}
                    onClick={() => handleUpdateRow(row.id, { isPK: !row.isPK })}
                    className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9px] font-semibold leading-none transition-colors ${
                      row.isPK
                        ? "border border-primary/60 bg-primary/25 text-primary"
                        : "border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    PK
                  </button>

                  <button
                    type="button"
                    title="Toggle Foreign Key"
                    aria-pressed={row.isFK}
                    onClick={() => handleUpdateRow(row.id, { isFK: !row.isFK })}
                    className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9px] font-semibold leading-none transition-colors ${
                      row.isFK
                        ? "border border-sky-400/50 bg-sky-500/20 text-sky-300"
                        : "border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    FK
                  </button>

                  <button
                    type="button"
                    title="Delete column"
                    aria-label={`Delete ${row.name}`}
                    onClick={() => handleDeleteRow(row.id)}
                    className="inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ) : (
                /* Read-only presentation: column name, dataType, and active PK/FK badges */
                <>
                  <span className="min-w-0 truncate font-mono text-[11px] text-foreground/95">
                    {row.name || "column"}
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {row.dataType || "text"}
                    </span>
                    {row.isPK && (
                      <span className="rounded border border-primary/50 bg-primary/20 px-1 py-[1px] font-mono text-[9px] font-semibold leading-none text-primary">
                        PK
                      </span>
                    )}
                    {row.isFK && (
                      <span className="rounded border border-sky-400/45 bg-sky-500/15 px-1 py-[1px] font-mono text-[9px] font-semibold leading-none text-sky-300">
                        FK
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
