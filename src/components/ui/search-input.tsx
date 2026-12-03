// Search pill based on "Ask Nexus Input" by nexus-ui on 21st.dev
// (https://21st.dev/@support_596fe4b8/components/ask-nexus-input).
// Kept: the rotating placeholder with its blur/slide animation and the springy action button.
// Adapted for wostreamt: dark glass styling, a controlled value (results update while typing),
// a loading state and a clear button; the particle "disintegrate on submit" effect is left out
// because searching here is live, not submit-based.

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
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
  const [focused, setFocused] = useState(false);
  const active = placeholders[i % placeholders.length] ?? "";

  // Cycle the suggestions while the field is empty
  useEffect(() => {
    if (value || placeholders.length <= 1) return;
    const id = setInterval(() => setI((n) => (n + 1) % placeholders.length), placeholderInterval);
    return () => clearInterval(id);
  }, [value, placeholders.length, placeholderInterval]);

  // Enter (or the arrow) searches the field, or the suggestion shown when it's empty,
  // and closes the phone keyboard so the results are visible
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!value.trim() && active) onChange(active);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className={cn("w-full", className)}
      role="search"
    >
      <div
        className={cn(
          "flex h-14 items-center gap-3 rounded-full border bg-zinc-900/70 pl-5 pr-2 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-colors",
          focused ? "border-white/25" : "border-white/[0.14]",
        )}
      >
        <Search className="h-[18px] w-[18px] shrink-0 text-zinc-500" strokeWidth={2.2} aria-hidden="true" />
        <div className="relative h-7 flex-1">
          <div className="absolute inset-0 overflow-hidden">
            <input
              ref={ref}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              aria-label="Film oder Serie suchen"
              className="absolute inset-0 w-full bg-transparent text-base text-zinc-100 outline-none"
            />
            <AnimatePresence mode="wait">
              {!value && (
                <motion.span
                  key={i}
                  initial={{ y: 10, opacity: 0, filter: "blur(4px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: -10, opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-0 flex items-center text-base text-zinc-500"
                >
                  <span className="truncate">{active}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        {value && !loading && (
          <button type="button" onClick={() => onChange("")} aria-label="Suche leeren" className="grid h-8 w-8 place-items-center rounded-full text-zinc-500 transition hover:text-zinc-200">
            <X className="h-4 w-4" />
          </button>
        )}
        <motion.button
          type="submit"
          aria-label="Suchen"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-950"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" strokeWidth={2.4} />}
        </motion.button>
      </div>
    </motion.form>
  );
});
