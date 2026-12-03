import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: "right" | "center";
  children: ReactNode;
}

export function Sheet({ open, onClose, title, side = "right", children }: Props) {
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
      : "inset-x-0 bottom-0 mx-auto max-h-[92vh] w-full max-w-2xl rounded-t-3xl border sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl animate-[fadeUp_.25s_ease-out]";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fade_.2s_ease-out]" onClick={onClose} />
      <div className={`absolute flex flex-col overflow-hidden border-white/10 bg-zinc-950 shadow-2xl ${panel}`}>
        <div className="flex items-center justify-between gap-4 px-6 pb-2 pt-5">
          <div className="min-w-0 text-base font-semibold">{title}</div>
          <button onClick={onClose} aria-label="Schließen" className="rounded-full p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="scrollbar-none flex-1 overflow-y-auto px-6 pb-8">{children}</div>
      </div>
    </div>
  );
}
