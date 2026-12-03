import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: "right" | "center";
  /** The close button floats over the content (for sheets that open with a full-bleed image) */
  overlayHeader?: boolean;
  children: ReactNode;
}

export function Sheet({ open, onClose, title, side = "right", overlayHeader = false, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const panel =
    side === "right"
      ? "right-0 top-0 h-full w-full max-w-md border-l animate-[slideIn_.25s_ease-out]"
      : "inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-2xl rounded-t-[28px] border sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-[28px] animate-[fadeUp_.3s_cubic-bezier(.22,1,.36,1)]";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fade_.2s_ease-out]" onClick={onClose} />
      <div className={cn("absolute flex flex-col overflow-hidden border-white/10 bg-zinc-950 shadow-2xl", panel)}>
        {overlayHeader ? (
          <>
            {side === "center" && <div className="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-white/40 sm:hidden" />}
            <button
              onClick={onClose}
              aria-label="Schließen"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-zinc-200 ring-1 ring-white/15 backdrop-blur-md transition hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <div className="flex items-center justify-between gap-4 px-6 pb-2 pt-5">
            <div className="min-w-0 text-base font-semibold">{title}</div>
            <button onClick={onClose} aria-label="Schließen" className="rounded-full p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="scrollbar-none flex-1 overflow-y-auto overscroll-contain px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
