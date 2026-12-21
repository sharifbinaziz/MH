import { Link } from "react-router-dom";
import { branches, nav, site, telHref, toBn } from "../../data/siteContent";

// Four columns, like the Foy's Lake footer: logo, about, links, contact.
export default function SiteFooter() {
  return (
    <footer id="contact" className="scroll-mt-20 border-t border-white/10 bg-black">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src="/logo-full.png" alt="Mentors Hub - Come to learn" className="w-44" />
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-white">About</h3>
          <p className="leading-relaxed text-zinc-400">{site.aboutTextBn}</p>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-white">Links</h3>
          <ul className="space-y-3 text-zinc-400">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition hover:text-white">{n.label}</a>
              </li>
            ))}
            <li>
              <Link to="/login" className="transition hover:text-white">Login</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-white">Contact</h3>
          <ul className="space-y-3">
            {branches.map((b) => (
              <li key={b.phone}>
                <span className="block text-sm text-zinc-500">{b.title}</span>
                <a href={telHref(b.phone)} className="text-lg font-bold text-white transition hover:text-sky-400">{toBn(b.phone)}</a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-zinc-400">{site.area}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-sm text-zinc-500">&copy; {site.copyright}</div>
    </footer>
  );
}
