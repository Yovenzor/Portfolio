import { motion, useReducedMotion } from "framer-motion";
import heroBg from "@/assets/hero-bg.webp";
import heroPerson from "@/assets/hero-person.webp";
import { useT } from "@/i18n";

/**
 * Hero: a full-bleed photograph with the name as a large wordmark.
 * The person is a cut-out layer on top of the wordmark, so the name sits
 * behind the body. Intro and facts sit at the bottom-left over the photo.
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
      {/* backdrop: photo, wordmark, person cut-out, then legibility scrims */}
      <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
        <img
          src={heroBg}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-[62%_45%]"
        />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/60 to-transparent" />

        <div className="absolute inset-x-0 top-[17svh] flex justify-center">
          <motion.span
            {...rise(0)}
            className="font-display text-[clamp(3.6rem,17vw,14.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] text-white drop-shadow-[0_18px_50px_rgba(0,0,0,0.45)] whitespace-nowrap"
          >
            Yovenzor
          </motion.span>
        </div>

        <img
          src={heroPerson}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-[62%_45%]"
        />

        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-black/85 via-black/25 to-transparent" />
      </div>

      <h1 className="sr-only">Yovenzor Singh</h1>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-24 pb-8 sm:px-6 md:pt-28 md:pb-12 lg:px-10">
        <div className="flex-1" aria-hidden="true" />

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
            className="mt-7 grid max-w-md grid-cols-3 gap-4 border-t border-white/25 pt-5"
          >
            {[
              { dt: t.education.statusLabel, dd: t.education.status.split(",")[0] },
              { dt: t.education.qualificationLabel, dd: "CFGM IEA" },
              { dt: t.education.institutionLabel, dd: t.education.institution.split(",")[0] },
            ].map((item) => (
              <div key={item.dt}>
                <dt className="font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
                  {item.dt}
                </dt>
                <dd className="mt-1 truncate text-sm text-white/95">{item.dd}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
}
