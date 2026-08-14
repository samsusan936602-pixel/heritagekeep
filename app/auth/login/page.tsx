"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import AuthShell, {
  focusFirstField,
  getSafeReturnTo,
  runCustomerSubmission,
} from "@/components/auth/AuthShell";
import PasswordField from "@/components/auth/PasswordField";
import { useCustomerStore } from "@/lib/customer-store";

type LoginErrors = Partial<Record<"email" | "password" | "submit", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const signIn = useCustomerStore((state) => state.signIn);
  const signOut = useCustomerStore((state) => state.signOut);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [pending, setPending] = useState(false);
  const mountedRef = useRef(true);
  const submissionRef = useRef<AbortController | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      submissionRef.current?.abort();
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionRef.current) return;
    const form = event.currentTarget;
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: LoginErrors = {};

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstField(form, [
        ...(nextErrors.email ? ["email"] : []),
        ...(nextErrors.password ? ["password"] : []),
      ]);
      return;
    }

    const controller = new AbortController();
    submissionRef.current = controller;
    setPending(true);
    let navigationStarted = false;
    try {
      const committed = await runCustomerSubmission({
        signal: controller.signal,
        commit: () => signIn(normalizedEmail, remember),
        rollback: signOut,
      });
      if (committed && mountedRef.current && !controller.signal.aborted) {
        router.push(getSafeReturnTo(window.location.search, window.location.pathname));
        navigationStarted = true;
      }
    } catch {
      try {
        signOut();
      } catch {
        // Persisted state setters update memory before storage, so sign-out can still roll back.
      }
      if (mountedRef.current) {
        setErrors({ submit: "We could not sign you in. Please try again." });
      }
    } finally {
      if (
        !navigationStarted &&
        mountedRef.current &&
        submissionRef.current === controller
      ) {
        submissionRef.current = null;
        setPending(false);
      }
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Return to the details worth keeping.">
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-espresso">
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email ? "true" : undefined}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className="input-field min-h-12 pl-11 aria-[invalid=true]:border-brick"
            />
          </div>
          {errors.email && (
            <p id="login-email-error" role="alert" className="mt-1.5 text-sm text-brick">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
        />

        <div className="-mt-2 flex items-start justify-between gap-4">
          <div>
            <label htmlFor="login-remember" className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-espresso">
              <input
                id="login-remember"
                name="remember"
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-4 w-4 rounded border-parchment text-walnut focus:ring-gold"
                aria-describedby="login-remember-description"
              />
              Remember me
            </label>
            <p id="login-remember-description" className="mt-1 text-xs text-warm-gray">
              Leave unchecked to stay signed in only in this tab.
            </p>
          </div>
          <Link href="/contact" className="shrink-0 text-sm font-semibold text-gold underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>

        {errors.submit && (
          <p role="alert" aria-live="polite" className="text-sm text-brick">
            {errors.submit}
          </p>
        )}

        {pending && (
          <p role="status" aria-live="polite" className="sr-only">
            Signing in to your account.
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary min-h-12 w-full justify-center disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-center text-sm text-warm-gray">
          New to HeritageKeep?{" "}
          <Link href="/auth/register" className="font-semibold text-gold underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
