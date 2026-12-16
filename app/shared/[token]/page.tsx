import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Block } from "@blocknote/core";
import type { TLEditorSnapshot } from "tldraw";
import { DocViewer } from "@/components/DocEditorLoader";
import { Badge } from "@/components/ui/badge";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  getEntitlements,
  workspaceOwnerId,
  workspaceOwnerSelect,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { CanvasViewer } from "./_components/CanvasViewer";

const getSharedWorkspace = cache(async (token: string) => {
  const workspace = await prisma.workspace.findUnique({
    where: { shareToken: token },
    select: {
      name: true,
      ...workspaceOwnerSelect,
      doc: { select: { content: true } },
      canvas: { select: { content: true } },
    },
  });

  if (!workspace) return null;

  const { publicSharing } = await getEntitlements(
    workspaceOwnerId(workspace)
  );
  if (!publicSharing) return null;

  return workspace;
});

export async function generateMetadata({
  params,
}: PageProps<"/shared/[token]">): Promise<Metadata> {
  const { token } = await params;
  const workspace = await getSharedWorkspace(token);

  return {
    title: workspace ? `${workspace.name} — Outpost` : "Shared workspace — Outpost",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function SharedWorkspacePage({
  params,
}: PageProps<"/shared/[token]">) {
  const { token } = await params;
  const workspace = await getSharedWorkspace(token);

  if (!workspace) notFound();

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/6 bg-background px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex size-8 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-80"
          >
            <Image
              src="/brand/mascot-dark.png"
              alt="Outpost"
              width={24}
              height={24}
              className="size-6"
            />
          </Link>

          <span className="truncate text-sm font-medium text-foreground">
            {workspace.name}
          </span>
        </div>

        <Badge variant="secondary">View only</Badge>
      </header>

      <ResizablePanelGroup orientation="horizontal" className="flex-1">
        <ResizablePanel defaultSize={30} minSize={20}>
          <DocViewer
            initialContent={(workspace.doc?.content as Block[] | null) ?? null}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={70} minSize={20}>
          <CanvasViewer
            initialSnapshot={
              (workspace.canvas?.content as TLEditorSnapshot | null) ?? null
            }
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
