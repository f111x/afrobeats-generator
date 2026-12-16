import type { SiteConfig } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import { SiteEvents } from "@/components/SiteEvents";

type NavLink = { label: string; href: string };
type FooterGroup = { title: string; links: NavLink[] };

function read<T>(config: SiteConfig, key: string): T | undefined {
  return (config as unknown as Record<string, unknown>)[key] as T | undefined;
}

function samePath(a: string, b: string): boolean {
  const norm = (value: string) => (value.length > 1 && value.endsWith("/") ? value.slice(0, -1) : value);
  return norm(a) === norm(b);
}

export function SiteHeader({
  config,
  strings,
  path = "/",
}: {
  config: SiteConfig;
  strings: UiStrings;
  path?: string;
}) {
  const nav = read<NavLink[]>(config, "nav") ?? [];
  const brandName = read<string>(config, "brandName") ?? "";
  const brandLogo = read<string>(config, "brandLogo");

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a className="site-brand" href="/">
          {brandLogo ? <img src={brandLogo} alt="" width={30} height={30} /> : null}
          <span>{brandName}</span>
        </a>
        <nav className="site-nav" aria-label={strings.menuLabel}>
          {nav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={samePath(link.href, path) ? "page" : undefined}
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
  const groups = read<FooterGroup[]>(config, "footerGroups") ?? [];
  const note = read<string>(config, "footerNote");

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
