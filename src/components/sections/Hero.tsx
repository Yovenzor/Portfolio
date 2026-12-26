import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import heroBg from "@/assets/hero-bg.webp";
import { useT } from "@/i18n";

/**
 * Hero: a full-bleed photograph of an electrician at work, with the name as a
 * large wordmark, the intro and facts at the bottom-left and a light action
 * card at the bottom-right. Fills the first screen.
 */
export function Hero() {
  const t = useT();
  const reduce = useReducedMotion();

  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 20, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.5, delay, ease: [0.22, 0.61, 0.36, 1] as const },
  });

  return (
    <section
      id="inicio"
      className="relative flex min-h-svh scroll-mt-20 flex-col overflow-hidden md:scroll-mt-24"
      aria-label={t.nav.home}
    >
      {/* backdrop photo */}
      <div className="absolute inset-0" aria-hidden="true">
        <img
          src={heroBg}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-[62%_45%]"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/5 to-black/80" />
        <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/15 to-transparent" />
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-24 pb-8 sm:px-6 md:pt-28 md:pb-12 lg:px-10">
        {/* giant wordmark */}
        <motion.h1
          {...rise(0)}
          aria-label="Yovenzor Singh"
          className="flex flex-1 items-center justify-center py-8 md:py-10"
        >
          <span
            aria-hidden="true"
            className="font-display text-[clamp(3.6rem,17vw,14.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] text-white drop-shadow-[0_18px_50px_rgba(0,0,0,0.5)] select-none"
          >
            Yovenzor
          </span>
        </motion.h1>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-12">
          {/* copy + factual meta row */}
          <div className="max-w-2xl">
            <motion.p
              {...rise(0.08)}
              className="font-display max-w-2xl text-balance text-xl leading-snug font-medium tracking-tight text-white sm:text-2xl md:text-[1.75rem] md:leading-[1.25]"
            >
              {t.hero.headlineA}{" "}
              <span className="text-brand">{t.hero.headlineB}</span>
            </motion.p>

            <motion.p
              {...rise(0.14)}
              className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/80 md:text-base"
            >
              {t.hero.intro}
            </motion.p>

            <motion.dl
              {...rise(0.2)}
              className="mt-7 grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-5"
            >
              {[
                { dt: t.education.statusLabel, dd: t.education.status.split(",")[0] },
                { dt: t.education.qualificationLabel, dd: "CFGM IEA" },
                { dt: t.education.institutionLabel, dd: t.education.institution.split(",")[0] },
              ].map((item) => (
                <div key={item.dt}>
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    {item.dt}
                  </dt>
                  <dd className="mt-1 truncate text-sm text-white/95">{item.dd}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* light action card */}
          <motion.div
            {...rise(0.26)}
            className="w-full rounded-2xl border border-white/50 bg-[oklch(0.985_0.008_85)] p-5 text-[oklch(0.29_0.02_55)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] sm:p-6"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />
              <p className="font-display text-base leading-snug font-semibold tracking-tight">
                {t.hero.availability}
              </p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[oklch(0.48_0.024_55)]">
              {t.hero.role}
            </p>

            <div className="mt-5 grid gap-2.5">
              <a
                href="#contacto"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/25 outline-none transition-all hover:brightness-105 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[oklch(0.985_0.008_85)]"
              >
                {t.hero.ctaContact}
                <ArrowDownRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#proyectos"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/12 bg-black/[0.03] px-6 text-sm font-medium text-[oklch(0.29_0.02_55)] outline-none transition-colors hover:border-black/25 hover:bg-black/[0.06] focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                {t.hero.ctaProjects}
                <ArrowUpRight
                  className="size-4 text-[oklch(0.48_0.024_55)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
