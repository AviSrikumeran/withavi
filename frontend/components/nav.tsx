import Link from "next/link";

const links = [
  ["How it works", "/#collect"],
  ["Avinash", "https://x.com/avisrikumeran"],
] as const;

export function Nav() {
  return (
    <header className="nav">
      <Link className="wordmark" href="/">WithAvi</Link>
      <nav className="nav-links" aria-label="Primary">
        {links.map(([label, href]) =>
          href.startsWith("http") ? (
            <a key={href} href={href} rel="noreferrer">
              {label}
            </a>
          ) : (
            <Link key={href} href={href}>{label}</Link>
          ),
        )}
      </nav>
    </header>
  );
}
