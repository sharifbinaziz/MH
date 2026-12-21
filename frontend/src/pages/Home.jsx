import { Link } from "react-router-dom";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import Reveal from "../components/site/Reveal";
import Gallery from "../components/site/Gallery";
import { site, features, courses, gallery, branches, management, teachers, telHref, toBn } from "../data/siteContent";

// Small helpers ---------------------------------------------------------
const initials = (name) => name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

function SectionTitle({ eyebrow, title, text }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-3xl text-center">
      <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-sky-400">{eyebrow}</p>
      <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">{title}</h2>
      <div className="mx-auto mt-6 h-px w-16 bg-white/40" />
      {text && <p className="mt-6 text-zinc-400">{text}</p>}
    </Reveal>
  );
}

// Page ------------------------------------------------------------------
export default function Home() {
  const strip = Array.from({ length: 8 }, () => `${site.tagline} · ${site.name.toUpperCase()} · `).join("");

  return (
    <div className="min-h-screen bg-black text-white">
      <SiteHeader />

      {/* ===== HERO ===== */}
      <section id="home" className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 pb-20 pt-32 text-center">
        {site.heroImage && <img src={site.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.22),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className={`absolute inset-0 ${site.heroImage ? "bg-black/65" : "bg-gradient-to-b from-transparent via-transparent to-black"}`} />
        <img src="/logo-mark.png" alt="" aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 hidden w-[34rem] opacity-[0.06] md:block" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <Reveal>
            <img src="/logo-mark.png" alt="Mentors Hub" className="mx-auto mb-8 h-16 w-auto sm:h-20" />
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.4em] text-sky-400">Welcome to {site.name}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">{site.tagline}</h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-8 max-w-2xl text-xl font-semibold text-white sm:text-2xl">{site.heroTitleBn}</p>
            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">{site.heroTextBn}</p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/login" className="w-full rounded-full bg-white px-9 py-3.5 text-base font-bold text-black transition hover:bg-sky-400 sm:w-auto">
              যাত্রা শুরু করুন
            </Link>
            <a href="#courses" className="w-full rounded-full border border-white/60 px-9 py-3.5 text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-black sm:w-auto">
              Our Courses
            </a>
          </Reveal>
        </div>

        <a href="#about" aria-label="Scroll down" className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-white/60 transition hover:text-white">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </a>
      </section>

      {/* ===== MOVING STRIP ===== */}
      <div className="overflow-hidden border-y border-white/10 bg-white py-4 text-black" aria-hidden="true">
        <div className="flex w-max animate-marquee whitespace-nowrap font-display text-sm font-extrabold uppercase tracking-[0.3em]">
          <span>{strip}</span>
          <span>{strip}</span>
        </div>
      </div>

      {/* ===== ABOUT ===== */}
      <section id="about" className="scroll-mt-20 px-5 py-24 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <Reveal>
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-4 rounded-3xl bg-sky-400/10 blur-2xl" />
              <div className="relative rounded-3xl border border-white/15 bg-zinc-950 p-10">
                <img src="/logo-full.png" alt="Mentors Hub - Come to learn" className="mx-auto w-full" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-sky-400">About</p>
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">WELCOME TO MENTORS HUB</h2>
            <div className="my-6 h-px w-16 bg-white/40" />
            <p className="text-lg leading-relaxed text-zinc-300">{site.aboutTextBn}</p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-sky-400">Student Portal</p>
              <p className="text-zinc-300">{site.portalTextBn}</p>
              <Link to="/login" className="mt-5 inline-block text-sm font-bold uppercase tracking-[0.2em] text-white underline decoration-white/40 underline-offset-8 transition hover:decoration-sky-400">
                Login now →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== WHY US ===== */}
      <section className="border-y border-white/10 bg-zinc-950 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle eyebrow="Why us" title="কেন আমরা সেরা?" />
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08} className="group bg-black p-10 transition hover:bg-zinc-900">
                <p className="font-display text-5xl font-extrabold text-white/15 transition group-hover:text-sky-400">0{i + 1}</p>
                <h3 className="mt-6 text-xl font-bold">{f.title}</h3>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COURSES ===== */}
      <section id="courses" className="scroll-mt-20 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle eyebrow="Courses" title="আমাদের কোর্সসমূহ" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, i) => (
              <Reveal key={c.title} delay={(i % 3) * 0.08} className={`h-full ${i === courses.length - 1 && courses.length % 3 === 1 ? "lg:col-start-2" : ""}`}>
                <div className={`group relative flex h-full flex-col rounded-2xl border p-7 transition duration-300 hover:-translate-y-1 ${c.special ? "border-sky-400/70 bg-sky-400/[0.06]" : "border-white/10 bg-white/[0.03] hover:border-white/40"}`}>
                  {c.special && <span className="absolute right-5 top-5 rounded-full bg-sky-400 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-black">Special</span>}
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-400">{c.label}</p>
                  <h3 className="mt-3 min-h-14 text-xl font-bold leading-snug">{c.title}</h3>
                  <ul className="mt-5 grow space-y-3 text-zinc-300">
                    {c.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex items-end justify-between border-t border-white/10 pt-5">
                    <p className="font-display text-2xl font-extrabold">{c.price}</p>
                    <Link to="/login" className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 transition group-hover:text-white">Join →</Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GALLERY ===== */}
      <section id="gallery" className="scroll-mt-20 border-t border-white/10 bg-zinc-950 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle eyebrow="Gallery" title="আমাদের মুহূর্তগুলো" text="ক্লাসরুম, অনুষ্ঠান আর শিক্ষার্থীদের স্মৃতি" />
          <Gallery items={gallery} />
        </div>
      </section>

      {/* ===== BRANCHES ===== */}
      <section id="branches" className="scroll-mt-20 border-y border-white/10 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <SectionTitle eyebrow="Branches" title="আমাদের শাখাসমূহ" />
          <div className="grid gap-6 md:grid-cols-2">
            {branches.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.1} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-zinc-950 p-9 transition duration-300 hover:border-white/40">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-sky-400">{b.label}</p>
                  <h3 className="mt-3 font-display text-3xl font-extrabold">{b.title}</h3>
                  <p className="mt-5 grow whitespace-pre-line text-lg leading-relaxed text-zinc-300">{b.address}</p>
                  <a href={telHref(b.phone)} className="mt-8 inline-flex items-center justify-center gap-3 rounded-full border border-white/60 px-6 py-3 text-lg font-bold transition hover:bg-white hover:text-black">
                    <span aria-hidden="true">📞</span> {toBn(b.phone)}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TEAM ===== */}
      <section id="team" className="scroll-mt-20 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle eyebrow="Our team" title="আমাদের টিম" text="অভিজ্ঞ নেতৃত্ব ও দক্ষ শিক্ষকবৃন্দ" />

          <h3 className="mb-8 text-center text-xs font-bold uppercase tracking-[0.35em] text-zinc-400">Management</h3>
          <div className="mb-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {management.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.08} className="h-full">
                <div className="h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-center transition duration-300 hover:-translate-y-1 hover:border-white/40">
                  {m.photo ? (
                    <img src={m.photo} alt={m.name} width="640" height="640" loading="lazy" className="aspect-square w-full object-cover object-top" />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center bg-white font-display text-6xl font-extrabold text-black">{initials(m.name)}</div>
                  )}
                  <div className="p-6">
                    <h4 className="text-lg font-bold">{m.name}</h4>
                    <p className="mt-1 font-semibold text-sky-400">{m.role}</p>
                    <p className="mt-1 text-sm text-zinc-400">{m.exp}</p>
                    <a href={telHref(m.phone)} className="mt-4 inline-block text-sm text-zinc-300 transition hover:text-white">📞 {m.phone}</a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <h3 className="mb-8 text-center text-xs font-bold uppercase tracking-[0.35em] text-zinc-400">Teachers</h3>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {teachers.map((t, i) => (
              <Reveal key={t.name + i} delay={(i % 5) * 0.06} className="h-full">
                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-white/40">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 font-display text-xl font-extrabold">{initials(t.name)}</div>
                  <h4 className="font-bold">{t.name}</h4>
                  <p className="mt-1 text-sm font-medium text-sky-400">{t.subject}</p>
                  {t.exp && <p className="mt-1 text-xs text-zinc-500">{t.exp}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CALL TO ACTION ===== */}
      <section className="border-t border-white/10 bg-white px-5 py-20 text-center text-black">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold uppercase sm:text-5xl">{site.tagline}</h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-700">{site.heroTitleBn}</p>
          <Link to="/login" className="mt-8 inline-block rounded-full bg-black px-10 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:bg-sky-500">
            Login to portal
          </Link>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}
