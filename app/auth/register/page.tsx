"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import AuthShell, {
  focusFirstField,
  getSafeReturnTo,
  runCustomerSubmission,
} from "@/components/auth/AuthShell";
import PasswordField from "@/components/auth/PasswordField";
import { useCustomerStore } from "@/lib/customer-store";

type RegisterErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword" | "terms" | "submit", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const register = useCustomerStore((state) => state.register);
  const signOut = useCustomerStore((state) => state.signOut);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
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
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: RegisterErrors = {};

    if (!normalizedName) nextErrors.name = "Enter your full name.";
    if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = "Enter a valid email address.";
    if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    if (!termsAccepted) nextErrors.terms = "Please accept the terms to create your account.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstField(form, [
        ...(nextErrors.name ? ["name"] : []),
        ...(nextErrors.email ? ["email"] : []),
        ...(nextErrors.password ? ["password"] : []),
        ...(nextErrors.confirmPassword ? ["confirmPassword"] : []),
        ...(nextErrors.terms ? ["terms"] : []),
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
        commit: () => register(normalizedName, normalizedEmail),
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
        setErrors({ submit: "We could not create your account. Please try again." });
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
    <AuthShell title="Create your account" subtitle="Start a considered record of what matters most.">
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="register-name" className="mb-2 block text-sm font-semibold text-espresso">
            Full name
          </label>
          <div className="relative">
            <User
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray"
            />
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={errors.name ? "true" : undefined}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              className="input-field min-h-12 pl-11 aria-[invalid=true]:border-brick"
            />
          </div>
          {errors.name && (
            <p id="register-name-error" role="alert" className="mt-1.5 text-sm text-brick">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="mb-2 block text-sm font-semibold text-espresso">
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray"
            />
            <input
              id="register-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email ? "true" : undefined}
              aria-describedby={errors.email ? "register-email-error" : undefined}
              className="input-field min-h-12 pl-11 aria-[invalid=true]:border-brick"
            />
          </div>
          {errors.email && (
            <p id="register-email-error" role="alert" className="mt-1.5 text-sm text-brick">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordField
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint="Use eight or more characters."
        />

        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errors.confirmPassword}
        />

        <div>
          <div className="flex items-start gap-3 text-sm leading-relaxed text-warm-gray">
            <input
              id="register-terms"
              name="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              aria-invalid={errors.terms ? "true" : undefined}
              aria-describedby={errors.terms ? "register-terms-error" : undefined}
              className="mt-1 h-4 w-4 rounded border-parchment accent-walnut"
            />
            <div>
              <label htmlFor="register-terms" className="cursor-pointer">
                I agree to these policies.
              </label>
              <p className="mt-0.5">
                <Link href="/policies/terms" className="font-medium text-gold underline-offset-4 hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/policies/privacy" className="font-medium text-gold underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </div>
          {errors.terms && (
            <p id="register-terms-error" role="alert" className="mt-1.5 text-sm text-brick">
              {errors.terms}
            </p>
          )}
        </div>

        {errors.submit && (
          <p role="alert" aria-live="polite" className="text-sm text-brick">
            {errors.submit}
          </p>
        )}

        {pending && (
          <p role="status" aria-live="polite" className="sr-only">
            Creating your account.
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary min-h-12 w-full justify-center disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Creating account..." : "Create account"}
        </button>

        <p className="text-center text-sm text-warm-gray">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-semibold text-gold underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
