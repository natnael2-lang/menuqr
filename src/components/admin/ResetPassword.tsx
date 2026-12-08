"use client";

import { useState, type FormEvent } from "react";
import { Button, ErrorNote, Field, inputCls } from "@/components/ui";
import type { Key } from "@/lib/dictionary";
import { useT } from "@/lib/i18n";
import type { Restaurant } from "@/lib/types";

export function ResetPassword({ restaurant, onClose }: { restaurant: Restaurant; onClose: () => void }) {
  const { t } = useT();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<Key | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError("errPassword");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/restaurants/${restaurant.uid}/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
      setPassword("");
    } catch {
      setError("errGeneric");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm text-muted">@{restaurant.username}</p>
      <Field label={t("fPassword")} hint={t("fPasswordHint")}>
        <input
          className={inputCls}
          type="text"
          value={password}
          onChange={(e) => {
            setDone(false);
            setPassword(e.target.value);
          }}
          autoComplete="off"
        />
      </Field>
      {error && <ErrorNote>{t(error)}</ErrorNote>}
      {done && (
        <p role="status" className="font-semibold text-leaf">
          {t("saved")}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? t("saving") : t("save")}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("close")}
        </Button>
      </div>
    </form>
  );
}