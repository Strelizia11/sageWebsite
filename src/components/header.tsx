"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
const links = [
  ["/about", "About"],
  ["/news", "News"],
  ["/officers", "Officers"],
  ["/members", "Members"],
  ["/examinations", "Examinations"],
  ["/results", "Results"],
  ["/activities", "Activities"],
];
// Matches the 1024 px desktop range in academic.css, where the menu button gives way to the full row.
const DESKTOP = "(min-width: 1024px)";
export function Header({ logo = "/udd-sage-logo.png" }: { logo?: string }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const path = usePathname();
  const current = (href: string) =>
    path === href || path.startsWith(`${href}/`) ? "page" : undefined;
  useEffect(() => {
    if (!open) return;
    navRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const dismiss = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      )
        setOpen(false);
    };
    const desktop = window.matchMedia(DESKTOP);
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);
  return (
    <header
      className="header"
      ref={headerRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
    >
      <Link href="/" className="brand" aria-label="UDD-SAGE home">
        <img src={logo} alt="UDD-SAGE seal" width="40" height="40" />
        <span>
          UDD<span className="brand-divider">/</span>SAGE
          <small>SCHOLARS’ ASSOCIATION</small>
        </span>
      </Link>
      <button
        className="menu-button"
        type="button"
        ref={toggleRef}
        aria-controls="main-navigation"
        aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        ref={navRef}
        id="main-navigation"
        aria-label="Main navigation"
        className={open ? "nav open" : "nav"}
      >
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={current(href)}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <Link
          className="contact-link"
          href="/contact"
          aria-current={current("/contact")}
          onClick={() => setOpen(false)}
        >
          Contact Us <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
