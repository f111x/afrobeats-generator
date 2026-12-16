"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import { SiteEvents } from "@/components/SiteEvents";

/**
 * The current page comes from the router itself: each page still passes its
 * own path so the active link is correct in the pre-rendered HTML, and
 * usePathname() keeps aria-current right on a client-side navigation where no
 * page passes one.
 */
export function SiteHeader({
  config,
  strings,
  currentPath,
  path,
}: {
  config: SiteConfig;
  strings: UiStrings;
  currentPath?: string;
  path?: string;
}) {
  const pathname = usePathname() ?? "/";
  const active = currentPath ?? path ?? pathname;
  const nav = config.nav ?? [];
  const brandName = config.brandName ?? "";
  const brandLogo = config.brandLogo ?? null;

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a className="site-brand" href="/">
          {brandLogo ? (
            <img className="brand-logo" src={brandLogo} alt="" width={30} height={30} />
          ) : null}
          <span>{brandName}</span>
        </a>
        <nav className="site-nav" aria-label={strings.menuLabel}>
          {nav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={samePath(link.href, active) ? "page" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ config, strings }: { config: SiteConfig; strings: UiStrings }) {
  const groups = config.footerGroups ?? [];
  const note = config.footerNote ?? null;

  return (
    <footer className="site-footer">
      <div className="container">
        <nav className="site-footer-groups" aria-label={strings.footerNavLabel}>
          {groups.map((group) => (
            <div className="site-footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {note ? <p className="site-footer-note">{note}</p> : null}
      </div>
      <SiteEvents />
    </footer>
  );
}

function samePath(a: string, b: string): boolean {
  const norm = (value: string) => (value.length > 1 && value.endsWith("/") ? value.slice(0, -1) : value);
  return norm(a) === norm(b);
}