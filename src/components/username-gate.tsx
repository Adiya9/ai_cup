import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useUserName } from "@/hooks/use-username";

interface Props {
  onDone?: (name: string) => void;
}

export function UsernameGate({ onDone }: Props) {
  const { name, ready, save } = useUserName();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    if (ready && !name) setOpen(true);
  }, [ready, name]);

  if (!ready || !open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-deep/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 shadow-soft border border-border">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-stone">
          <span className="h-px w-6 bg-gold" /> Welcome
        </div>
        <h2 className="mt-3 font-display text-3xl text-navy-deep">What should we call you?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your name appears on the board and on your stats. You can change it anytime.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!value.trim()) return;
            save(value);
            setOpen(false);
            onDone?.(value);
          }}
          className="mt-6 space-y-4"
        >
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. Aibek"
            maxLength={24}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:items-center">
            <Link
              to="/tutorial"
              className="text-sm text-stone hover:text-navy underline-offset-4 hover:underline"
            >
              Learn the rules first
            </Link>
            <button
              type="submit"
              disabled={!value.trim()}
              className="rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition hover:bg-navy-deep disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
