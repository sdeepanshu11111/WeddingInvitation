"use client";
import { useEffect, useRef, useState } from "react";

/** "Copy" beside a sample message or wording line: people come for words to paste into WhatsApp. */
export function CopyText({ text }: { text: string }) {
  const [state, setState] = useState<"" | "Copied ✓" | "Select the text to copy">("");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let ok = true;
    // No clipboard on plain http, and some in-app browsers refuse it.
    await Promise.resolve(navigator.clipboard?.writeText(text) ?? Promise.reject()).catch(() => (ok = false));
    setState(ok ? "Copied ✓" : "Select the text to copy");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(""), 2200);
  };
  return (
    <button type="button" className="copy-text" onClick={copy} aria-live="polite">
      {state || "Copy"}
    </button>
  );
}
