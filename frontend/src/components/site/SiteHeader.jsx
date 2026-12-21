import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { nav, site } from "../../data/siteContent";

// Transparent over the hero, turns solid black when you scroll (like the reference sites).
export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "bg-black/90 backdrop-blur border-b border-white/10" : "bg-transparent"}`}>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#home" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/logo-mark.png" alt="" className="h-9 w-auto" />
          <span className="font-display text-lg font-extrabold uppercase tracking-wide text-white">{site.name}</span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300 transition hover:text-white">
              {n.label}
            </a>
          ))}
          <Link to="/login" className="rounded-full border border-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-black">
            Login
          </Link>
        </nav>

        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white lg:hidden">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-black px-5 pb-8 pt-4 lg:hidden" aria-label="Mobile">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200">
              {n.label}
            </a>
          ))}
          <Link to="/login" className="mt-6 block rounded-full bg-white py-3 text-center text-sm font-bold uppercase tracking-[0.2em] text-black">
            Login
          </Link>
        </nav>
      )}
    </header>
  );
}
