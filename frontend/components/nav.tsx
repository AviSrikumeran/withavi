import Link from "next/link";

const links = [
  ["Collect", "/#collect"],
  ["Analyze", "/#analyze"],
  ["Trade", "/#trade"],
  ["Watch", "/#watch"],
  ["Evolution", "/evolution"],
  ["Lab", "/lab"],
] as const;

export function Nav() {
  return (
    <header className="nav">
      <Link className="wordmark" href="/">WithAvi</Link>
      <nav className="nav-links" aria-label="On this page">
        {links.map(([label, href]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
