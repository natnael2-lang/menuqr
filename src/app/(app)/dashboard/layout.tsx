"use client";

import {
  Clock,
  ExternalLink,
  LogOut,
  Pause,
  UserX,
} from "lucide-react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { LangToggle } from "@/components/LangToggle";
import { Logo } from "@/components/Logo";
import { Notice, Splash } from "@/components/Notice";
import { buttonClass, IconButton } from "@/components/ui";

import { logout, useAuth } from "@/lib/auth-context";
import { useT } from "@/lib/i18n";

const tabs = [
  { href: "/dashboard", key: "navMenu" },
  { href: "/dashboard/qr", key: "navQr" },
  { href: "/dashboard/settings", key: "navRestaurant" },
] as const;

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, restaurant, isAdmin, loading } = useAuth();

  const { t, pick } = useT();

  const router = useRouter();
  const pathname = usePathname();

  // Redirect users based on their account type
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (isAdmin) {
      router.replace("/admin");
      return;
    }
  }, [loading, user, isAdmin, router]);

  // Wait for Firebase authentication
  if (loading || !user || isAdmin) {
    return <Splash />;
  }

  // Account has no restaurant profile
  if (!restaurant) {
    return (
      <Notice
        icon={<UserX size={28} aria-hidden="true" />}
        title={t("noProfileTitle")}
        body={t("noProfileBody")}
      />
    );
  }

  const status = restaurant.status?.toLowerCase();

  // Restaurant awaiting admin approval
  if (status === "pending") {
    return (
      <Notice
        icon={<Clock size={28} aria-hidden="true" />}
        title={t("pendingTitle")}
        body={t("pendingBody")}
      />
    );
  }

  // Restaurant suspended by admin
  if (status === "suspended") {
    return (
      <Notice
        icon={<Pause size={28} aria-hidden="true" />}
        title={t("suspendedTitle")}
        body={t("suspendedBody")}
      />
    );
  }

  const menuHref = `/r/${restaurant.username}?preview=1`;

  return (
    <div className="min-h-screen">
      <header className="border-b border-mist bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center">
            <Logo href="/dashboard" />
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <LangToggle />

            {/* Wide screens: full button. The wrapper does the hiding because
                buttonClass sets display:inline-flex and would override "hidden". */}
            <div className="hidden sm:block">
              <Link
                href={menuHref}
                target="_blank"
                className={buttonClass("outline", "h-9 whitespace-nowrap px-4 text-sm")}
              >
                {t("viewMenu")}
                <ExternalLink size={15} aria-hidden="true" />
              </Link>
            </div>

            {/* Phones: icon only */}
            <div className="sm:hidden">
              <Link
                href={menuHref}
                target="_blank"
                aria-label={t("viewMenu")}
                className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-ink/5"
              >
                <ExternalLink size={19} aria-hidden="true" />
              </Link>
            </div>

            <IconButton
              label={t("logout")}
              onClick={() => logout()}
            >
              <LogOut size={19} />
            </IconButton>
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-4 sm:px-5">
          <p className="truncate pb-2 pt-2 font-display text-2xl">
            {pick(restaurant.name, restaurant.nameAm)}
          </p>

          <nav className="-mb-px flex gap-6 overflow-x-auto">
            {tabs.map((tab) => {
              const active = pathname === tab.href;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap border-b-[3px] py-3 text-[15px] font-semibold transition-colors ${
                    active
                      ? "border-turmeric text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t(tab.key)}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-5 sm:py-8">
        {children}
      </main>
    </div>
  );
}