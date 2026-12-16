"use client"

import { useWorkspaceEditors } from '@/components/WorkspaceEditorContext';
import {
  AddTableButton,
  ENTITY_TABLE_TYPE,
  EntityTableShapeUtil,
  getTableHeight,
  normalizeRow,
  registerEntityTableArrowSnapping,
  type EntityTableShape,
  type LegacyEntityRow,
} from '@/components/EntityTable';
import { useUser } from '@clerk/nextjs';
import React, { useMemo, useRef } from 'react'
import {
  DefaultToolbar,
  DefaultToolbarContent,
  type TLComponents,
  type TLEditorSnapshot,
  Tldraw,
  type Editor,
  atom,
  UserRecordType,
  createUserId,
  createTLCurrentUser,
  computed,
  getUserPreferences,
} from 'tldraw'
import { colorForUser } from "@/lib/utils"
import { useSyncDemo } from "@tldraw/sync"
import { Prisma } from '@/lib/generated/prisma/client';
import { saveCanvasContent } from '@/actions/canvas';
import "tldraw/tldraw.css"

const SAVE_DEBOUNCE_MS = 1000;

/**
 * Custom shape utils registered with both `<Tldraw>` and `useSyncDemo`.
 * Defined at module scope so the array reference stays stable across renders
 * (prevents `useSyncDemo` from re-initializing the store on re-render).
 */
const CUSTOM_SHAPE_UTILS = [EntityTableShapeUtil];

const components: TLComponents = {
  StylePanel: null,
  PageMenu: null,
  MainMenu: null,
  Toolbar: () => (
    <DefaultToolbar orientation='vertical'>
      {/* Custom "Add table" action button pinned to the top of the vertical toolbar */}
      <AddTableButton />
      <DefaultToolbarContent />
    </DefaultToolbar>
  ),
};

const CanvasEditor = ({
  workspaceId,
  initialSnapshot,
}: {
  workspaceId: string;
  initialSnapshot: TLEditorSnapshot | null;
}) => {
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { setCanvasEditor } = useWorkspaceEditors();
  const { user } = useUser();

  const userId = user?.id;
  const username = user?.fullName ?? user?.username ?? "Anonymous";
  const userImageUrl = user?.imageUrl ?? "";

  const users = useMemo(() => {
    if (!userId) return undefined;
    return {
      currentUser: atom(
        "currentUser",
        UserRecordType.create({
          id: createUserId(userId),
          name: username,
          color: colorForUser(userId),
          imageUrl: userImageUrl,
        }),
      ),
    };
  }, [userId, username, userImageUrl]);

  const currentUser = useMemo(() => {
    if (!userId) return undefined;
    return createTLCurrentUser({
      userPreferences: computed("clerkUserPreferences", () => ({
        ...getUserPreferences(),
        id: userId,
        name: username,
        color: colorForUser(userId),
      })),
    });
  }, [userId, username]);

  // Pass `shapeUtils` to `useSyncDemo` so the synced store's schema knows how to
  // validate and synchronize `"entity-table"` records across multiplayer peers.
  const store = useSyncDemo({
    roomId: `outpost-${workspaceId}`,
    users,
    shapeUtils: CUSTOM_SHAPE_UTILS,
  });

  const handleMount = (editor: Editor) => {
    setCanvasEditor(editor);

    if (initialSnapshot && editor.getCurrentPageShapeIds().size === 0) {
      editor.loadSnapshot(initialSnapshot);
    }

    // Upgrade any pre-existing `"entity-table"` rows saved with legacy `datatype` to `dataType`.
    const legacyTableUpdates = editor
      .getCurrentPageShapes()
      .filter((s): s is EntityTableShape => s.type === ENTITY_TABLE_TYPE)
      .filter((table) =>
        table.props.rows.some((r) => (r as LegacyEntityRow).dataType === undefined)
      )
      .map((table) => {
        const rows = table.props.rows.map((r) => normalizeRow(r as LegacyEntityRow));
        return {
          id: table.id,
          type: ENTITY_TABLE_TYPE,
          props: { rows, h: getTableHeight(rows.length) },
        };
      });
    if (legacyTableUpdates.length > 0) {
      editor.updateShapes(legacyTableUpdates);
    }

    // Register arrow-to-row snapping on binding create/update side-effects.
    const unregisterArrowSnapping = registerEntityTableArrowSnapping(editor);

    const unlistenStore = editor.store.listen(
      () => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(() => {
          const plainSnapshot = JSON.parse(
            JSON.stringify(editor.getSnapshot())
          ) as Prisma.InputJsonValue;

          saveCanvasContent(workspaceId, plainSnapshot);
        }, SAVE_DEBOUNCE_MS);
      },
      { source: "user", scope: "document" }
    );

    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      unlistenStore();
      unregisterArrowSnapping();
      setCanvasEditor(null);
    };
  };

  return (
    <div className='isolate h-full [&_.tlui-main-toolbar--vertical]:top-4!'>
      <Tldraw
        store={store}
        user={currentUser}
        onMount={handleMount}
        components={components}
        shapeUtils={CUSTOM_SHAPE_UTILS}
        colorScheme='dark'
      />
    </div>
  );
};

export default CanvasEditor
