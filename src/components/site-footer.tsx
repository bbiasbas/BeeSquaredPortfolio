import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const links = [{ label: siteConfig.email, href: `mailto:${siteConfig.email}` }, ...siteConfig.socials];

  return (
    <footer className="mx-auto mt-auto flex w-full max-w-[1440px] flex-col gap-4 border-t border-border px-6 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
      <p>
        © {new Date().getFullYear()} {siteConfig.name}
      </p>
      <ul className="flex flex-wrap gap-x-6">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a href={href} className="inline-block py-2 hover:text-accent">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
