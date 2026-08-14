import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
};

type CustomerSubmissionOptions = {
  commit(): void;
  rollback(): void;
  signal: AbortSignal;
};

function waitForBrowserPaint(signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(false);
      return;
    }

    const frame = requestAnimationFrame(() => {
      signal.removeEventListener("abort", handleAbort);
      resolve(!signal.aborted);
    });
    const handleAbort = () => {
      cancelAnimationFrame(frame);
      resolve(false);
    };

    signal.addEventListener("abort", handleAbort, { once: true });
  });
}

export async function runCustomerSubmission({
  commit,
  rollback,
  signal,
}: CustomerSubmissionOptions): Promise<boolean> {
  const canCommit = await waitForBrowserPaint(signal);
  if (!canCommit) return false;

  try {
    commit();
    if (signal.aborted) {
      try {
        rollback();
      } catch {
        // The store mutates memory before persistence, so rollback can still succeed when storage throws.
      }
      return false;
    }
    return true;
  } catch (error) {
    try {
      rollback();
    } catch {
      // Preserve the original persistence error while the store rolls memory back to signed out.
    }
    throw error;
  }
}

export function focusFirstField(form: HTMLFormElement, names: string[]): void {
  for (const name of names) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLElement) {
      field.focus();
      return;
    }
  }
}

function normalizePathname(pathname: string): string {
  let decoded = pathname;

  for (let pass = 0; pass < 2; pass += 1) {
    const next = decodeURIComponent(decoded);
    if (next === decoded) break;
    decoded = next;
  }

  const normalized = decoded.replace(/\\/g, "/").replace(/\/+/g, "/").replace(/\/+$/, "");
  return normalized || "/";
}

export function getSafeReturnTo(search: string, currentPathname: string): string {
  const target = new URLSearchParams(search).get("returnTo");

  if (
    !target ||
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.includes("\\")
  ) {
    return "/";
  }

  try {
    const targetPathname = normalizePathname(
      new URL(target, "https://heritagekeep.local").pathname,
    );
    const blockedPathnames = new Set([
      normalizePathname(currentPathname),
      "/auth/login",
      "/auth/register",
    ]);

    if (blockedPathnames.has(targetPathname)) return "/";
  } catch {
    return "/";
  }

  return target;
}

export default function AuthShell({ children, title, subtitle }: AuthShellProps) {
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] bg-paper lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(28rem,0.95fr)]">
      <section className="relative min-h-64 overflow-hidden lg:min-h-full" aria-label="Heritage conservation">
        <Image
          src="/images/heritagekeep-brand-story-conservation.png"
          alt="An archivist carefully conserving a family photograph"
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-mahogany/90 via-mahogany/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 max-w-2xl p-6 text-paper sm:p-10 lg:p-14">
          <p className="font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl lg:text-5xl">
            Every object holds a chapter.
          </p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-paper/80 sm:text-base">
            Keep your collection, orders, and preservation plans together in one thoughtful place.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div className="w-full max-w-md">
          <div className="mb-8 border-b border-parchment pb-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              HeritageKeep account
            </p>
            <h1 className="font-display text-4xl font-semibold leading-tight text-walnut sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
