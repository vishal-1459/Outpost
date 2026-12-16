"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  FileDown,
  FileText,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { setWorkspaceSharing } from "@/actions/workspace";
import { useUpgradeDialog } from "@/components/UpgradeDialoge";
import { useWorkspaceEditors } from "@/components/WorkspaceEditorContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useFetch } from "@/hooks/use-fetch";
import { UPGRADE_REASONS } from "@/lib/plan-limits";

type ShareDialogProps = {
  workspaceId: string;
  workspaceName: string;
  initialShareToken: string | null;
  canShare: boolean;
  canExportPdf: boolean;
};

function safeFilename(name: string) {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "outpost"
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ShareDialog({
  workspaceId,
  workspaceName,
  initialShareToken,
  canShare,
  canExportPdf,
}: ShareDialogProps) {
  const [open, setOpen] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(initialShareToken);
  const [copied, setCopied] = useState(false);
  const [exportingDoc, setExportingDoc] = useState(false);
  const [exportingCanvas, setExportingCanvas] = useState(false);

  const { docEditor, canvasEditor } = useWorkspaceEditors();
  const openUpgrade = useUpgradeDialog();
  const { fn: setSharingFn, loading: isUpdatingSharing } =
    useFetch(setWorkspaceSharing);

  const sharePath = shareToken ? `/shared/${shareToken}` : "";

  const openUpgradeFromDialog = (
    reason: (typeof UPGRADE_REASONS)[keyof typeof UPGRADE_REASONS]
  ) => {
    setOpen(false);
    openUpgrade(reason);
  };

  const handleToggleSharing = async (enabled: boolean) => {
    if (enabled && !canShare) {
      openUpgradeFromDialog(UPGRADE_REASONS.sharing);
      return;
    }

    const result = await setSharingFn(workspaceId, enabled);
    if (!result) return;

    if ("limit" in result) {
      openUpgradeFromDialog(UPGRADE_REASONS[result.limit]);
      return;
    }

    setShareToken(result.shareToken);
    setCopied(false);
    toast.success(enabled ? "Public link enabled" : "Public link disabled");
  };

  const handleResetToken = async () => {
    if (!canShare) {
      openUpgradeFromDialog(UPGRADE_REASONS.sharing);
      return;
    }

    const result = await setSharingFn(workspaceId, true);
    if (!result) return;

    if ("limit" in result) {
      openUpgradeFromDialog(UPGRADE_REASONS[result.limit]);
      return;
    }

    setShareToken(result.shareToken);
    setCopied(false);
    toast.success("Public link reset");
  };

  const handleCopy = async () => {
    if (!sharePath) return;
    const fullUrl = `${window.location.origin}${sharePath}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportDoc = async () => {
    if (!canExportPdf) {
      openUpgradeFromDialog(UPGRADE_REASONS.pdfExport);
      return;
    }
    if (!docEditor) return;

    setExportingDoc(true);
    try {
      // Lazy-load heavy PDF dependencies only when the user clicks Export.
      const [{ PDFExporter, pdfDefaultSchemaMappings }, { pdf }] =
        await Promise.all([
          import("@blocknote/xl-pdf-exporter/react-pdf"),
          import("@react-pdf/renderer"),
        ]);

      const exporter = new PDFExporter(
        docEditor.schema,
        pdfDefaultSchemaMappings
      );
      const pdfDocument = await exporter.toReactPDFDocument(docEditor.document);
      const blob = await pdf(pdfDocument as Parameters<typeof pdf>[0]).toBlob();
      downloadBlob(blob, `${safeFilename(workspaceName)}-doc.pdf`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to export document PDF"
      );
    } finally {
      setExportingDoc(false);
    }
  };

  const handleExportCanvas = async () => {
    if (!canExportPdf) {
      openUpgradeFromDialog(UPGRADE_REASONS.pdfExport);
      return;
    }
    if (!canvasEditor) return;

    const shapeIds = [...canvasEditor.getCurrentPageShapeIds()];
    if (shapeIds.length === 0) {
      toast.error("Nothing on the canvas to export");
      return;
    }

    setExportingCanvas(true);
    try {
      // Lazy-load jsPDF and render a 2x PNG snapshot of the current page.
      const [{ url, width, height }, { jsPDF }] = await Promise.all([
        canvasEditor.toImageDataUrl(shapeIds, {
          format: "png",
          pixelRatio: 2,
          background: true,
        }),
        import("jspdf"),
      ]);

      const doc = new jsPDF({
        orientation: width >= height ? "landscape" : "portrait",
        unit: "px",
        format: [width, height],
      });
      doc.addImage(url, "PNG", 0, 0, width, height);
      doc.save(`${safeFilename(workspaceName)}-canvas.pdf`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to export canvas PDF"
      );
    } finally {
      setExportingCanvas(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Share2 className="size-4" />
          Share
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share workspace</DialogTitle>
          <DialogDescription>
            Share a read-only link or export your document and canvas as PDFs.
          </DialogDescription>
        </DialogHeader>

        {/* Public read-only link */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label
                htmlFor="workspace-public-link"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <span>Public link</span>
                {!canShare && (
                  <Lock
                    className="size-3.5 text-muted-foreground"
                    aria-label="Paid feature"
                  />
                )}
              </Label>
              <p className="text-xs text-muted-foreground">
                Anyone with the link can view a read-only snapshot.
              </p>
            </div>

            <Switch
              id="workspace-public-link"
              checked={!!shareToken}
              disabled={!!isUpdatingSharing}
              onCheckedChange={handleToggleSharing}
            />
          </div>

          {shareToken && (
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={sharePath}
                aria-label="Public share link"
                className="font-mono text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="shrink-0 gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-primary" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetToken}
                disabled={!!isUpdatingSharing}
                title="Generate a new link and invalidate the old one"
                className="shrink-0 gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            </div>
          )}
        </div>

        <Separator />

        {/* Export as PDF */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            <FileDown className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">Export as PDF</span>
            {!canExportPdf && (
              <Lock
                className="size-3.5 text-muted-foreground"
                aria-label="Paid feature"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleExportDoc}
              disabled={exportingDoc || (canExportPdf && !docEditor)}
              className="justify-start gap-2"
            >
              {!canExportPdf ? (
                <Lock className="size-3.5 text-muted-foreground" />
              ) : (
                <FileText className="size-4 text-primary" />
              )}
              <span>{exportingDoc ? "Exporting..." : "Doc PDF"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleExportCanvas}
              disabled={exportingCanvas || (canExportPdf && !canvasEditor)}
              className="justify-start gap-2"
            >
              {!canExportPdf ? (
                <Lock className="size-3.5 text-muted-foreground" />
              ) : (
                <ImageIcon className="size-4 text-primary" />
              )}
              <span>{exportingCanvas ? "Exporting..." : "Canvas PDF"}</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
