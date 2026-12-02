"use client";

import { Check } from "lucide-react";
import { useT } from "@/lib/i18n";
import { getTheme, THEMES, type Theme } from "@/lib/themes";

/** A tiny menu drawn in the theme's own colours, so the restaurant sees what they will get. */
function Swatch({ theme }: { theme: Theme }) {
  return (
    <span
      aria-hidden="true"
      className="block rounded-xl p-2.5"
      style={{ background: theme.paper, border: `1px solid ${theme.mist}` }}
    >
      <span className="mb-2 flex items-center justify-between">
        <span className="h-2 w-10 rounded-full" style={{ background: theme.ink }} />
        <span className="h-3.5 w-9 rounded-full" style={{ background: theme.accent }} />
      </span>
      <span className="grid grid-cols-2 gap-1.5">
        {[0, 1].map((i) => (
          <span
            key={i}
            className="block rounded-lg p-1"
            style={{ background: theme.card, border: `1px solid ${theme.mist}` }}
          >
            <span className="block h-7 rounded-md" style={{ background: theme.mist }} />
            <span className="mt-1.5 block h-1.5 w-3/4 rounded-full" style={{ background: theme.ink }} />
            <span className="mt-1 flex items-center justify-between">
              <span className="h-1.5 w-1/3 rounded-full" style={{ background: theme.muted }} />
              <span className="size-2.5 rounded-full" style={{ background: theme.accent }} />
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

export function ThemePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { t } = useT();
  const current = getTheme(value).id;

  return (
    <fieldset>
      <legend className="text-sm font-semibold">{t("themeTitle")}</legend>
      <p className="mt-1 max-w-prose text-sm text-muted">{t("themeHelp")}</p>

      <div role="radiogroup" aria-label={t("themeTitle")} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {THEMES.map((theme) => {
          const selected = theme.id === current;
          return (
            <button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(theme.id)}
              className={`relative flex cursor-pointer flex-col gap-2 rounded-2xl border-2 bg-white p-2 text-left transition-colors ${
                selected ? "border-ink" : "border-transparent hover:border-ink/20"
              }`}
            >
              <Swatch theme={theme} />
              <span className="px-1 pb-1 text-sm font-semibold">{t(`theme_${theme.id}`)}</span>
              {selected && (
                <span className="absolute bottom-2.5 right-3 flex size-6 items-center justify-center rounded-full bg-ink text-paper shadow">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
