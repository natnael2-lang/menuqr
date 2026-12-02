"use client";

import { ChevronDown, MapPin, Phone, Search, UtensilsCrossed, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LangToggle } from "@/components/LangToggle";
import { Logo } from "@/components/Logo";
import { buttonClass, TagChip } from "@/components/ui";
import { am, en } from "@/lib/dictionary";
import { formatPrice, mapsLink, telUrl } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { getTheme, themeStyle } from "@/lib/themes";
import { trackScan } from "@/lib/track";
import type { Category, MenuItem, Restaurant } from "@/lib/types";

function haystack(item: MenuItem): string {
  const tagWords = (item.tags ?? []).flatMap((tag) => [en[`tag_${tag}`], am[`tag_${tag}`]]);
  return [item.name, item.nameAm, item.description, item.descriptionAm, ...tagWords]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

interface Section {
  id: string;
  category: Category | null;
  items: MenuItem[];
}

export function MenuView({
  restaurant,
  items,
  table,
  preview = false,
}: {
  restaurant: Restaurant;
  items: MenuItem[];
  table?: string;
  preview?: boolean;
}) {
  const { t, lang, pick } = useT();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  // Only one card is stretched open at a time.
  const [openId, setOpenId] = useState<string | null>(null);

  // Count this visit unless the owner is previewing their own menu.
  useEffect(() => {
    if (!preview) void trackScan(restaurant.uid, table);
  }, [preview, restaurant.uid, table]);

  // Photo area only appears when at least one dish has a photo, so text-only menus stay compact.
  const showPhotos = items.some((i) => i.image);

  // Every category that has dishes, in the restaurant's own order.
  const tabs = useMemo(() => {
    const known = new Set(restaurant.categories.map((c) => c.id));
    const list: { id: string; label: string }[] = restaurant.categories
      .filter((c) => items.some((i) => i.categoryId === c.id))
      .map((c) => ({ id: c.id, label: pick(c.name, c.nameAm) }));
    if (items.some((i) => !known.has(i.categoryId))) list.push({ id: "other", label: t("otherCategory") });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, restaurant.categories, lang]);

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Searching looks through the whole menu, whichever pill is selected.
  const activeCat = words.length > 0 || !tabs.some((x) => x.id === cat) ? "all" : cat;

  const sections = useMemo<Section[]>(() => {
    const matches = (i: MenuItem) => words.every((w) => haystack(i).includes(w));
    const sorted = [...items].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    const known = new Set(restaurant.categories.map((c) => c.id));
    const all: Section[] = [
      ...restaurant.categories.map((c) => ({
        id: c.id,
        category: c,
        items: sorted.filter((i) => i.categoryId === c.id && matches(i)),
      })),
      { id: "other", category: null, items: sorted.filter((i) => !known.has(i.categoryId) && matches(i)) },
    ];
    return all.filter((s) => s.items.length > 0 && (activeCat === "all" || s.id === activeCat));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, restaurant.categories, q, activeCat]);

  const name = pick(restaurant.name, restaurant.nameAm);
  const about = pick(restaurant.description, restaurant.descriptionAm);
  const price = (n: number) => formatPrice(n, restaurant.currency, lang);
  // The restaurant's chosen colours: they re-colour everything inside this wrapper.
  const theme = getTheme(restaurant.theme);

  const pill = (active: boolean) =>
    `h-10 shrink-0 cursor-pointer rounded-full border px-5 text-sm font-semibold transition-colors ${
      active ? "border-turmeric bg-turmeric text-onaccent" : "border-ink/15 text-ink hover:bg-card"
    }`;

  return (
    <div className="min-h-screen bg-paper text-ink" style={themeStyle(theme)}>
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6">
        <div className="flex justify-end">
          <LangToggle />
        </div>

        {/* Heading on the left, category pills on the right */}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-display text-4xl leading-[1.15] sm:text-5xl">{name}</h1>
          {tabs.length > 1 && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
              <button type="button" aria-pressed={activeCat === "all"} onClick={() => setCat("all")} className={pill(activeCat === "all")}>
                {t("all")}
              </button>
              {tabs.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={activeCat === x.id}
                  onClick={() => setCat(x.id)}
                  className={pill(activeCat === x.id)}
                >
                  {x.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {about && <p className="mt-3 max-w-prose text-muted">{about}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={mapsLink(restaurant)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/15 px-4 py-1.5 text-sm font-semibold hover:bg-card"
          >
            <MapPin size={16} aria-hidden="true" />
            <span className="max-w-[14rem] truncate">{restaurant.location}</span>
          </a>
          {restaurant.phone && (
            <a
              href={telUrl(restaurant.phone)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-turmeric px-4 py-1.5 text-sm font-bold text-onaccent hover:brightness-110"
            >
              <Phone size={16} aria-hidden="true" />
              {t("call")} {restaurant.phone}
            </a>
          )}
          {table && (
            <span className="inline-flex min-h-10 items-center rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-paper">
              {table}
            </span>
          )}
          <div className="relative ml-auto w-full sm:w-64">
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("menuSearch")}
              aria-label={t("menuSearch")}
              className="h-10 w-full rounded-full border border-ink/15 bg-transparent pl-10 pr-10 text-base placeholder:text-muted/60 focus:border-turmeric focus:bg-card focus:outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label={t("close")}
                className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-ink/5"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <main className="mt-8">
          {items.length === 0 ? (
            <p className="py-16 text-center text-muted">{t("menuSettingUp")}</p>
          ) : sections.length === 0 ? (
            <p className="py-16 text-center text-muted">{t("noResults")}</p>
          ) : (
            sections.map((s) => (
              <section key={s.id} className="mb-10">
                {activeCat === "all" && sections.length > 1 && (
                  <h2 className="mb-4 font-display text-2xl">
                    {s.category ? pick(s.category.name, s.category.nameAm) : t("otherCategory")}
                  </h2>
                )}
                {/* items-start: only the tapped card grows, its neighbours keep their height. */}
                <ul className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:grid-cols-3">
                  {s.items.map((item) => (
                    <DishCard
                      key={item.id}
                      item={item}
                      showPhotos={showPhotos}
                      price={price(item.price)}
                      isOpen={openId === item.id}
                      onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                    />
                  ))}
                </ul>
              </section>
            ))
          )}
        </main>
      </div>

      <footer className="border-t border-ink/10 py-5 text-center text-sm text-muted">
        <Link href="/explore" className="mr-4 font-semibold hover:text-ink">
          {t("navExplore")}
        </Link>
        <Link href="/" className="hover:text-ink">
          {t("madeWith")}
        </Link>
      </footer>
    </div>
  );
}

function DishCard({
  item,
  showPhotos,
  price,
  isOpen,
  onToggle,
}: {
  item: MenuItem;
  showPhotos: boolean;
  price: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const { t, pick } = useT();
  const desc = pick(item.description, item.descriptionAm);
  const tags = item.tags ?? [];

  const body = (
    <>
      {showPhotos && (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist/60">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className={`size-full object-cover ${item.available ? "" : "grayscale"}`}
            />
          ) : (
            <span className="flex size-full items-center justify-center bg-turmeric-soft text-[#6b4a00]">
              <UtensilsCrossed size={36} aria-hidden="true" />
            </span>
          )}
          {!item.available && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-chili px-3 py-1 text-xs font-bold text-white shadow-sm">
              {t("soldOut")}
            </span>
          )}
          {/* While closed, show up to two tags on the photo; all of them appear when opened. */}
          {!isOpen && tags.length > 0 && (
            <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="rounded-full bg-white/95 shadow-sm">
                  <TagChip tag={tag} />
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="p-3.5 sm:p-5">
        {/* One line while closed, so every card in a row has the same height. */}
        <h3 className={`text-base font-bold leading-snug sm:text-[17px] ${isOpen ? "" : "line-clamp-1"}`}>
          {pick(item.name, item.nameAm)}
        </h3>

        {isOpen ? (
          desc && (
            <p className="reveal mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-muted sm:text-sm">
              {desc}
            </p>
          )
        ) : (
          <p className="mt-1.5 h-5 overflow-hidden text-[13px] leading-5 text-muted sm:text-sm">
            <span className="line-clamp-1">{desc}</span>
          </p>
        )}

        {isOpen && tags.length > 0 && (
          <div className="reveal mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 sm:mt-5">
          <span className="flex min-w-0 items-center gap-2">
            <span className={`text-sm font-bold sm:text-base ${item.available ? "" : "text-ink/50 line-through"}`}>
              {price}
            </span>
            {!showPhotos && !item.available && (
              <span className="rounded-full bg-chili/10 px-2.5 py-0.5 text-xs font-bold text-chili">
                {t("soldOut")}
              </span>
            )}
          </span>
          <span className="inline-flex shrink-0 items-center gap-2 text-[13px] font-bold sm:text-sm">
            {isOpen ? t("close") : t("viewDish")}
            <span className="flex size-6 items-center justify-center rounded-full bg-turmeric text-onaccent">
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              />
            </span>
          </span>
        </div>
      </div>
    </>
  );

  const card = `block w-full overflow-hidden rounded-[20px] border bg-card text-left transition-shadow ${
    isOpen ? "border-ink/25 shadow-md" : "border-ink/10"
  } ${item.available ? "" : "opacity-70"}`;

  return (
    <li className="min-w-0">
      <button type="button" aria-expanded={isOpen} onClick={onToggle} className={`${card} cursor-pointer hover:shadow-md`}>
        {body}
      </button>
    </li>
  );
}

export function MenuNotFound() {
  const { t } = useT();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-5">
        <Logo />
        <LangToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-24">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl">{t("notFoundTitle")}</h1>
          <p className="mt-3 text-muted">{t("notFoundBody")}</p>
          <Link href="/" className={buttonClass("outline", "mt-8")}>
            MenuQR
          </Link>
        </div>
      </main>
    </div>
  );
}

export function MenuSkeleton() {
  return (
    <div className="min-h-screen bg-paper" aria-busy="true">
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="h-12 w-2/3 animate-pulse rounded-xl bg-ink/10" />
        <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-ink/5" />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-[20px] bg-ink/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
