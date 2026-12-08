import { useEffect, useState } from "react";

export function usePoll<T>(url: string, ms = 15000): T | null {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok && alive) setData(await res.json());
        else if (alive) setData({ rows: [] } as T);
      } catch {
        if (alive) setData({ rows: [] } as T);
      }
    };
    load();
    const timer = setInterval(load, ms);
    return () => { alive = false; clearInterval(timer); };
  }, [url, ms]);
  return data;
}