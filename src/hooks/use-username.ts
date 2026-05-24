import { useEffect, useState } from "react";

export function useUserName() {
  const [name, setName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem("tq_username");
      if (stored) setName(stored);
    } catch {}
    setReady(true);
  }, []);
  const save = (n: string) => {
    const v = n.trim().slice(0, 24);
    if (!v) return;
    try { localStorage.setItem("tq_username", v); } catch {}
    setName(v);
  };
  const clear = () => {
    try { localStorage.removeItem("tq_username"); } catch {}
    setName(null);
  };
  return { name, ready, save, clear };
}
