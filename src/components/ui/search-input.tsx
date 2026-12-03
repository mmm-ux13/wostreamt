// Search field based on "Ask Nexus Input" by nexus-ui on 21st.dev
// (https://21st.dev/@support_596fe4b8/components/ask-nexus-input).
// Kept: the rotating placeholder with its blur/slide animation.
// Adapted for wostreamt: the calm input style of the book library app, a controlled value
// (results update while typing), a loading state and a clear button; the submit button and
// the particle "disintegrate on submit" effect are left out because searching here is live.

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, X } from "lucide-react";
import { forwardRef, useEffect, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholders: string[];
  placeholderInterval?: number;
  loading?: boolean;
  className?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, Props>(function SearchInput(
  { value, onChange, placeholders, placeholderInterval = 2600, loading, className },
  ref,
) {
  const [i, setI] = useState(0);
  const active = placeholders[i % placeholders.length] ?? "";

  // Cycle the suggestions while the field is empty
  useEffect(() => {
    if (value || placeholders.length <= 1) return;
    const id = setInterval(() => setI((n) => (n + 1) % placeholders.length), placeholderInterval);
    return () => clearInterval(id);
  }, [value, placeholders.length, placeholderInterval]);

  // Enter searches the field (or the suggestion shown when it's empty) and closes the phone keyboard
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() && active) onChange(active);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <form onSubmit={submit} role="search" className={cn("w-full", className)}>
      <div className="flex h-12 items-center gap-3 rounded-lg border border-line bg-surface px-3.5 transition focus-within:border-neutral-500">
        <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={2.2} aria-hidden="true" />
        <div className="relative h-6 flex-1">
          <div className="absolute inset-0 overflow-hidden">
            <input
              ref={ref}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              aria-label="Film oder Serie suchen"
              className="absolute inset-0 w-full bg-transparent text-base text-ink outline-none sm:text-[15px]"
            />
            <AnimatePresence mode="wait">
              {!value && (
                <motion.span
                  key={i}
                  initial={{ y: 10, opacity: 0, filter: "blur(4px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: -10, opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-0 flex items-center text-base text-muted sm:text-[15px]"
                >
                  <span className="truncate">{active}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted" />
        ) : value ? (
          <button type="button" onClick={() => onChange("")} aria-label="Suche leeren" className="-mr-1.5 grid h-8 w-8 place-items-center rounded-full text-muted transition hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </form>
  );
});
