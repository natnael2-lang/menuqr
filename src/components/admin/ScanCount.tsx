"use client";

import { BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

export function ScanCount({ uid, total: given }: { uid?: string; total?: number | null }) {
  const { t } = useT();
  const [fetched, setFetched] = useState<number | null>(null);

  useEffect(() => {
    if (given !== undefined || !uid) return;
    let alive = true;
    fetch(`/api/scans?uid=${uid}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { rows: [] }))
      .then((d: { rows: { scans?: number }[] }) => {
        if (alive) setFetched(d.rows.reduce((sum, r) => sum + (Number(r.scans) || 0), 0));
      })
      .catch(() => alive && setFetched(0));
    return () => {
      alive = false;
    };
  }, [uid, given]);

  const total = given !== undefined ? given : fetched;

  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
      <BarChart3 size={15} aria-hidden="true" />
      {total === null ? "…" : total.toLocaleString("en-US")}
      <span className="font-normal text-muted">{t("scansTotal")}</span>
    </span>
  );
}