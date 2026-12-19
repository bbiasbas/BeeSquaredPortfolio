"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  const pathname = usePathname();
  // The menu remembers the page it was opened on, so any route change (nav, wordmark, in-page link) closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header
      className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-6 px-6 py-4"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpenOn(null);
        menuButton.current?.focus();
      }}
    >
      <Link href="/" onClick={() => setOpenOn(null)} className="mr-auto py-2 font-medium tracking-tight [font-stretch:112%] hover:text-accent">
        {siteConfig.name}
      </Link>
      {/* Below md the list drops to its own row behind the Menu button. */}
      <nav id="site-nav" aria-label="Main" className={`${open ? "block" : "hidden"} order-last w-full md:order-none md:block md:w-auto`}>
        <ul className="flex flex-col py-2 md:flex-row md:gap-6 md:py-0">
          {siteConfig.nav.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent(href) ? "page" : undefined}
                onClick={() => setOpenOn(null)}
                className="block py-3 hover:text-accent aria-[current=page]:text-accent md:py-2 md:text-sm"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
      <button
        ref={menuButton}
        type="button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="py-2 text-sm hover:text-accent md:hidden"
      >
        Menu
      </button>
    </header>
  );
}
