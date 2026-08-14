"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { hydrateCustomerStore, useCustomerStore } from "@/lib/customer-store";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountError, setAccountError] = useState<"hydrate" | "signOut" | null>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const signInLinkRef = useRef<HTMLAnchorElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const searchSelectRef = useRef<HTMLSelectElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const restoreSignInFocusRef = useRef(false);
  const totalItems = useCartStore((s) => s.getTotalItems());
  const openCart = useCartStore((s) => s.openCart);
  const customer = useCustomerStore((state) => state.customer);
  const hasHydrated = useCustomerStore((state) => state.hasHydrated);
  const signOut = useCustomerStore((state) => state.signOut);
  const firstName = customer
    ? customer.name.split(/\s+/).find(Boolean) ?? customer.email.split("@", 1)[0]
    : "";

  const hydrateAccount = useCallback(async () => {
    setAccountError(null);
    try {
      await hydrateCustomerStore();
    } catch {
      setAccountError("hydrate");
    }
  }, []);

  const handleSignOut = () => {
    restoreSignInFocusRef.current = true;
    setAccountOpen(false);
    try {
      signOut();
      setAccountError(null);
    } catch {
      setAccountError("signOut");
    }
  };

  useEffect(() => {
    setMounted(true);
    if (!useCustomerStore.getState().hasHydrated) {
      void hydrateAccount();
    }
  }, [hydrateAccount]);

  useEffect(() => {
    if (searchOpen) searchSelectRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (hasHydrated && !customer && restoreSignInFocusRef.current) {
      restoreSignInFocusRef.current = false;
      signInLinkRef.current?.focus();
    }
  }, [customer, hasHydrated]);

  useEffect(() => {
    if (!accountOpen) return;

    menuRef.current?.querySelector<HTMLElement>("[role='menuitem']")?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setAccountOpen(false);
        accountTriggerRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && event.shiftKey) {
        const firstMenuItem = menuRef.current?.querySelector<HTMLElement>("[role='menuitem']");
        if (document.activeElement === firstMenuItem) {
          event.preventDefault();
          setAccountOpen(false);
          accountTriggerRef.current?.focus();
        }
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !accountTriggerRef.current?.contains(target)) {
        setAccountOpen(false);
      }
    };
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !accountTriggerRef.current?.contains(target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [accountOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-paper/95 backdrop-blur-md shadow-md"
          : "bg-paper"
      )}
    >
      <div className="max-w-7xl mx-auto px-2 min-[360px]:px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-walnut"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-xl min-[360px]:text-2xl md:text-3xl group">
            <span className="font-display font-bold text-walnut group-hover:text-gold transition-colors">
              Heritage
              <span className="gradient-gold">Keep</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-espresso hover:text-gold transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              ref={searchTriggerRef}
              type="button"
              className="hidden min-[360px]:flex p-2 text-walnut hover:text-gold transition-colors"
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-controls="header-product-search"
              onClick={() => {
                setAccountOpen(false);
                setSearchOpen((current) => !current);
              }}
            >
              <Search size={22} />
            </button>
            {!hasHydrated && accountError !== "hydrate" ? (
              <span className="flex min-h-10 min-w-10 items-center justify-center text-walnut" aria-hidden="true">
                <User size={22} />
              </span>
            ) : customer ? (
              <div className="relative">
                <button
                  ref={accountTriggerRef}
                  type="button"
                  aria-label={`Account for ${customer.name}`}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((current) => !current)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setAccountOpen(true);
                    }
                  }}
                  className="flex min-h-10 max-w-40 items-center gap-1.5 rounded-md px-2 text-walnut transition-colors hover:bg-parchment/60 hover:text-gold"
                >
                  <User aria-hidden="true" size={21} />
                  <span className="hidden max-w-24 truncate text-sm font-semibold md:inline">
                    {firstName}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    size={15}
                    className={cn("hidden transition-transform md:block", accountOpen && "rotate-180")}
                  />
                </button>

                {accountOpen && (
                  <div
                    ref={menuRef}
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-parchment bg-paper p-2 shadow-xl"
                  >
                    <div className="border-b border-parchment px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-walnut">{customer.name}</p>
                      <p className="mt-0.5 truncate text-xs text-warm-gray">
                        Account: {customer.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-espresso transition-colors hover:bg-parchment/70 hover:text-walnut"
                    >
                      <LogOut aria-hidden="true" size={17} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                ref={signInLinkRef}
                href="/auth/login"
                aria-label="Sign in"
                className="flex min-h-10 min-w-10 items-center justify-center rounded-md text-walnut transition-colors hover:bg-parchment/60 hover:text-gold"
              >
                <User aria-hidden="true" size={22} />
              </Link>
            )}
            <button
              onClick={openCart}
              className="p-2 text-walnut hover:text-gold transition-colors relative"
              aria-label="Cart"
            >
              <ShoppingBag size={22} />
              {mounted && totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-gold text-paper text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {totalItems}
                </motion.span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <form
            id="header-product-search"
            role="search"
            aria-label="Product search"
            action="/shop"
            method="get"
            className="flex items-end gap-3 border-t border-parchment py-4"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setSearchOpen(false);
                searchTriggerRef.current?.focus();
              }
            }}
          >
            <label htmlFor="header-search-category" className="flex-1 text-sm font-semibold text-espresso">
              Product category
              <select
                ref={searchSelectRef}
                id="header-search-category"
                name="category"
                defaultValue="all"
                className="input-field mt-1 min-h-11 w-full text-sm"
              >
                <option value="all">All products</option>
                {siteConfig.categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-primary min-h-11 shrink-0">
              Search products
            </button>
          </form>
        )}

        {accountError && (
          <div role="alert" className="flex items-center justify-between gap-3 border-t border-brick/30 py-3 text-sm text-brick">
            <span>
              {accountError === "hydrate"
                ? "We could not restore your account. You are safely signed out."
                : "We could not finish signing you out. Your account remains hidden in this tab."}
            </span>
            <button
              type="button"
              className="shrink-0 font-semibold underline underline-offset-4"
              onClick={() => {
                if (accountError === "hydrate") {
                  void hydrateAccount();
                } else {
                  handleSignOut();
                }
              }}
              aria-label={accountError === "hydrate" ? "Retry account loading" : "Retry sign out"}
            >
              Retry
            </button>
          </div>
        )}

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-3 animate-slide-down">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-espresso hover:text-gold transition-colors py-2"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
