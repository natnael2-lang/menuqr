
"use client";

import { signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthShell } from "@/components/AuthShell";
import {
  Button,
  ErrorNote,
  Field,
  inputCls,
} from "@/components/ui";

import { useAuth } from "@/lib/auth-context";
import type { Key } from "@/lib/dictionary";
import { auth, usernameToEmail } from "@/lib/firebase";
import { useT } from "@/lib/i18n";

export default function LoginPage() {
  const { t } = useT();
  const router = useRouter();

  const {
    user,
    isAdmin,
    restaurant,
    loading,
    authError,
  } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);

  // Wait for Firebase authentication and role verification.
  useEffect(() => {
    if (loading) return;

    if (!user) {
      setBusy(false);
      return;
    }

    if (authError) {
      setBusy(false);
      return;
    }

    // Administrator always goes to admin dashboard.
    if (isAdmin) {
      router.replace("/admin");
      return;
    }

    // Wait until the restaurant document is loaded.
    if (!restaurant) {
      setBusy(false);
      return;
    }

    // Handle restaurant approval status.
    const status = restaurant.status?.toLowerCase();

    if (status === "pending") {
      router.replace("/pending");
      return;
    }

    if (status === "suspended") {
      router.replace("/suspended");
      return;
    }

    // Approved restaurant.
    router.replace("/dashboard");

  }, [
    user,
    isAdmin,
    restaurant,
    loading,
    authError,
    router,
  ]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError(null);

    if (!username.trim() || !password) {
      setError("errRequired");
      return;
    }

    setBusy(true);

    try {
      await signInWithEmailAndPassword(
        auth(),
        usernameToEmail(username.trim()),
        password
      );

      // Do not navigate here.
      // Wait for AuthProvider to verify admin/restaurant status.
    } catch (err) {
      console.error("Login failed:", err);

      const code = (err as { code?: string }).code ?? "";

      const wrong = [
        "auth/invalid-credential",
        "auth/user-not-found",
        "auth/wrong-password",
        "auth/invalid-email",
      ];

      setError(
        wrong.includes(code) ? "errLogin" : "errGeneric"
      );

      setBusy(false);
    }
  }

  // Show authentication verification errors.
  if (authError) {
    return (
      <AuthShell>
        <h1 className="font-display text-3xl">
          Authentication error
        </h1>

        <p className="mt-4 text-red-600">
          {authError}
        </p>

        <Button
          className="mt-6 w-full"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </AuthShell>
    );
  }

  // Show loading while checking an existing session.
  if (user && (loading || busy)) {
    return (
      <AuthShell>
        <div className="py-12 text-center">
          <h1 className="font-display text-2xl">
            Verifying your account...
          </h1>

          <p className="mt-3 text-muted">
            Checking your administrator or restaurant permissions.
          </p>
        </div>
      </AuthShell>
    );
  }

  // Authenticated user without a restaurant or admin record.
  if (user && !loading && !isAdmin && !restaurant) {
    return (
      <AuthShell>
        <h1 className="font-display text-2xl">
          Restaurant account not found
        </h1>

        <p className="mt-3 text-muted">
          Your account is authenticated, but no restaurant
          profile was found. Please contact the administrator.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="font-display text-3xl">
        {t("loginTitle")}
      </h1>

      <p className="mt-2 text-muted">
        {t("loginSub")}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label={t("fUsername")}>
          <input
            className={inputCls}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
          />
        </Field>

        <Field label={t("fPassword")}>
          <input
            className={inputCls}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={busy}
          />
        </Field>

        {error && <ErrorNote>{t(error)}</ErrorNote>}

        <Button
          type="submit"
          disabled={busy}
          className="w-full"
        >
          {busy ? "Verifying..." : t("login")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t("newHere")}{" "}

        <Link
          href="/register"
          className="font-semibold text-ink underline underline-offset-4"
        >
          {t("registerCta")}
        </Link>
      </p>
    </AuthShell>
  );
}
