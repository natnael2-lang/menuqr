"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { useT } from "@/lib/i18n";

/** Live total of all scans for one restaurant, shown inline. Admin only (see firestore.rules). */
export function ScanCount({ uid }: { uid: string }) {
  const { t } = useT();
  const [total, setTotal] = useState<number | null>(null);

  useEffect(
    () =>
      onSnapshot(
        collection(db(), "restaurants", uid, "scans"),
        (snap) => setTotal(snap.docs.reduce((sum, d) => sum + (Number(d.data().scans) || 0), 0)),
        () => setTotal(0),
      ),
    [uid],
  );

  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
      <BarChart3 size={15} aria-hidden="true" />
      {total === null ? "…" : total.toLocaleString("en-US")}
      <span className="font-normal text-muted">{t("scansTotal")}</span>
    </span>
  );
}