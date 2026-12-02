"use client";

import { Ban, Images, Languages, LayoutGrid, Leaf, QrCode, Search, Store, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { InjeraPlate } from "@/components/InjeraPlate";
import { LangToggle } from "@/components/LangToggle";
import { Logo } from "@/components/Logo";
import { buttonClass } from "@/components/ui";
import { formatPrice } from "@/lib/format";
import { useT } from "@/lib/i18n";

function PhoneMenu() {
  const { t, lang } = useT();
  const am = lang === "am";
  const dishes = [
    { name: am ? "ዶሮ ወጥ" : "Doro wat", price: 380, sold: false },
    { name: am ? "ሽሮ" : "Shiro", price: 140, sold: false },
    { name: am ? "ክትፎ" : "Kitfo", price: 420, sold: true },
    { name: am ? "ጥብስ" : "Tibs", price: 360, sold: false },
  ];
  const chips = am ? ["ዋና ምግቦች", "መጠጦች", "ጣፋጭ"] : ["Mains", "Drinks", "Desserts"];

  return (
    <div
      aria-hidden="true"
      className="w-[212px] rounded-[2rem] border-[5px] border-[#0a1612] bg-paper p-0 shadow-2xl ring-1 ring-paper/20 md:w-[250px]"
    >
      <div className="rounded-t-[1.5rem] bg-ink px-3.5 pb-3 pt-4 text-paper">
        <p className="font-display text-base leading-tight md:text-lg">{am ? "ሀበሻ ኩሽና" : "Habesha Kitchen"}</p>
        <p className="mt-0.5 text-[11px] text-paper/70">{am ? "አዲስ አበባ" : "Addis Ababa"}</p>
      </div>
      <div className="flex gap-1.5 overflow-hidden px-3 py-2">
        {chips.map((c, i) => (
          <span
            key={c}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              i === 0 ? "bg-ink text-paper" : "bg-white text-ink"
            }`}
          >
            {c}
          </span>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-2 px-3 pb-3">
        {dishes.map((d) => (
          <li
            key={d.name}
            className={`rounded-xl border border-mist bg-white p-2 ${d.sold ? "opacity-60" : ""}`}
          >
            <InjeraPlate className="mx-auto size-11 md:size-14" />
            <p className="mt-1.5 truncate text-[12px] font-semibold leading-tight">{d.name}</p>
            {d.sold ? (
              <span className="mt-1 inline-block rounded-full bg-chili/10 px-1.5 py-0.5 text-[10px] font-semibold text-chili">
                {t("soldOut")}
              </span>
            ) : (
              <span className="mt-1 inline-block rounded-full bg-turmeric px-1.5 py-0.5 text-[11px] font-bold text-ink">
                {formatPrice(d.price, "ETB", lang)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const { t } = useT();

  const heroCta = useRef<HTMLAnchorElement>(null);
  const [showBar, setShowBar] = useState(false);

  // Show the sticky button only after the hero button has scrolled out of view.
  useEffect(() => {
    const el = heroCta.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const steps = [
    { icon: Store, title: t("step1Title"), body: t("step1Body") },
    { icon: UtensilsCrossed, title: t("step2Title"), body: t("step2Body") },
    { icon: QrCode, title: t("step3Title"), body: t("step3Body") },
  ];
  const features = [
    { icon: Languages, text: t("featAmharic") },
    { icon: Leaf, text: t("featFasting") },
    { icon: Ban, text: t("featSoldOut") },
    { icon: LayoutGrid, text: t("featTables") },
    { icon: Images, text: t("featLibrary") },
  ];

  return (
    <div className="min-h-screen bg-paper pb-24 md:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-5">
          <Logo light />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LangToggle tone="dark" />
            <div className="hidden sm:block">
              <Link
                href="/explore"
                className={buttonClass("ghost", "h-9 whitespace-nowrap px-4 text-sm text-paper hover:bg-paper/10")}
              >
                {t("navExplore")}
              </Link>
            </div>
            <Link href="/login" className={buttonClass("darkOutline", "h-9 whitespace-nowrap px-4 text-sm")}>
              {t("login")}
            </Link>
          </div>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-14 pt-2 sm:px-5 md:grid-cols-[1.05fr_1fr] md:gap-8 md:pb-28 md:pt-16">
          <div className="relative z-10">
            <h1 className="font-display text-[2.35rem] leading-[1.18] md:text-7xl md:leading-[1.1]">
              {t("heroTitle")}
            </h1>
            <p className="mt-5 max-w-xl text-base text-paper/80 md:text-lg">{t("heroSub")}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link ref={heroCta} href="/register" className={buttonClass("turmeric", "h-12 w-full px-7 sm:w-auto")}>
                {t("registerCta")}
              </Link>
              <div className="hidden sm:block">
                <Link href="/login" className={buttonClass("darkOutline", "h-12 px-7")}>
                  {t("login")}
                </Link>
              </div>
            </div>
          </div>

          <div className="relative mx-auto h-[400px] w-full max-w-[380px] md:h-[500px] md:max-w-none">
            <InjeraPlate className="plate-in absolute -right-24 -top-6 size-[300px] opacity-90 md:-right-28 md:top-0 md:size-[520px]" />
            <div className="absolute right-3 top-2 md:right-16 md:top-6">
              <PhoneMenu />
            </div>
            <div className="absolute bottom-2 left-0 w-[148px] -rotate-3 rounded-2xl bg-white p-3 text-ink shadow-2xl md:bottom-6 md:left-4 md:w-[188px] md:rounded-3xl md:p-4">
              <QRCodeSVG
                value="https://menuqr.app/r/sample"
                size={156}
                level="M"
                fgColor="#12261e"
                className="h-auto w-full"
              />
              <p className="mt-2 text-[13px] font-semibold leading-snug md:mt-3 md:text-sm">{t("scanToSee")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works: a real sequence, so a timeline on phones */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 md:py-24">
        <h2 className="font-display text-[1.75rem] leading-tight md:text-4xl">{t("howTitle")}</h2>
        <ol className="mt-8 space-y-9 md:mt-10 md:grid md:grid-cols-3 md:gap-8 md:space-y-0">
          {steps.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="relative pl-[4.5rem] before:absolute before:bottom-[-2.25rem] before:left-7 before:top-14 before:w-px before:bg-ink/15 last:before:hidden md:pl-0 md:before:hidden"
            >
              <span className="absolute left-0 top-0 flex size-14 items-center justify-center rounded-full bg-turmeric-soft text-ink md:static">
                <Icon size={26} aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl md:mt-5">{title}</h3>
              <p className="mt-1.5 max-w-sm text-muted md:mt-2">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="bg-leaf-soft">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-5 md:py-20">
          <h2 className="font-display text-[1.75rem] leading-tight md:text-4xl">{t("featuresTitle")}</h2>
          <ul className="mt-7 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
            {features.map(({ icon: Icon, text }, i) => (
              <li
                key={text}
                className={`flex flex-col gap-3 rounded-2xl bg-white p-4 md:flex-row md:items-center md:p-5 ${
                  i === features.length - 1 ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-turmeric">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="text-[15px] font-semibold leading-snug md:text-base">{text}</span>
              </li>
            ))}
          </ul>
          <Link href="/register" className={buttonClass("primary", "mt-8 h-12 w-full px-7 sm:w-auto md:mt-10")}>
            {t("registerCta")}
          </Link>
        </div>
      </section>

      {/* Guests: link to the public search */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 md:py-16">
        <div className="flex flex-col gap-5 rounded-3xl bg-ink p-6 text-paper md:flex-row md:items-center md:justify-between md:p-10">
          <h2 className="max-w-xl font-display text-2xl leading-snug md:text-3xl">{t("exploreTitle")}</h2>
          <Link href="/explore" className={buttonClass("turmeric", "h-12 w-full px-7 md:w-auto")}>
            <Search size={18} aria-hidden="true" />
            {t("navExplore")}
          </Link>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-sm text-muted sm:px-5">
        © {t("footerNote")}
      </footer>

      {/* Phones: appears once the hero button has scrolled out of view */}
      <div
        aria-hidden={!showBar}
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-paper/95 p-3 backdrop-blur transition-transform duration-200 md:hidden ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <Link
          href="/register"
          tabIndex={showBar ? 0 : -1}
          className={buttonClass("turmeric", "h-12 w-full")}
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        >
          {t("registerCta")}
        </Link>
      </div>
    </div>
  );
}