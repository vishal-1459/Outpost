"use client";

import { Table2 } from "lucide-react";
import { TldrawUiToolbarButton, createShapeId, useEditor } from "tldraw";
import {
  ENTITY_TABLE_TYPE,
  TABLE_WIDTH,
  createStarterRows,
  getTableHeight,
} from "./EntityTableShape";

/**
 * Toolbar button placed at the top of tldraw's vertical toolbar.
 * Clicking it drops a starter ERD table (`id uuid PK`, `created_at timestamptz`)
 * centered in the user's current viewport.
 */
export function AddTableButton() {
  const editor = useEditor();

  const handleAddTable = () => {
    const starterRows = createStarterRows();
    const tableHeight = getTableHeight(starterRows.length);

    // `getViewportPageBounds()` gives the visible canvas rectangle in page coordinates,
    // so centering on `.center` places the table in the middle of the user's screen
    // regardless of pan or zoom.
    const { center } = editor.getViewportPageBounds();
    const id = createShapeId();

    editor.createShape({
      id,
      type: ENTITY_TABLE_TYPE,
      x: center.x - TABLE_WIDTH / 2,
      y: center.y - tableHeight / 2,
      props: {
        w: TABLE_WIDTH,
        h: tableHeight,
        tableName: "new_table",
        rows: starterRows,
      },
    });

    // Select the newly dropped table and ensure the select tool is active so
    // the user can immediately drag or double-click it.
    editor.select(id);
    editor.setCurrentTool("select");
  };

  return (
    <TldrawUiToolbarButton
      type="icon"
      title="Add table"
      aria-label="Add table"
      tooltip="Add table"
      onClick={handleAddTable}
    >
      <Table2 className="size-4" />
    </TldrawUiToolbarButton>
  );
}
