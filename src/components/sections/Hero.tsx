import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VortexScene } from "@/lib/vortexScene";
import { useT } from "@/i18n";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero: full-screen black opening over a live 3D particle vortex.
 *
 * The canvas is fixed behind the page. As the visitor scrolls through the
 * hero runway, GSAP ScrollTrigger drives the camera into the vortex: the
 * particles speed up and brighten, a white core grows at the centre, and a
 * white flash carries the view into the next section. With reduced motion
 * the hero is a single static screen with a still frame of the vortex.
 */
export function Hero() {
  const t = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const [reduce, setReduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  /* Follow the system motion preference, including live changes. */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const copy = copyRef.current;
    if (!canvas || !copy) return;

    let scene: VortexScene;
    try {
      scene = new VortexScene(canvas, { reduced: reduce });
    } catch (error) {
      /* No WebGL: keep the black hero and its copy. */
      console.warn("Vortex unavailable, using static hero.", error);
      return;
    }

    if (reduce) {
      return () => scene.dispose();
    }

    const flash = flashRef.current;
    if (!section || !flash) {
      return () => scene.dispose();
    }

    let inView = true;
    const syncActive = () => scene.setActive(inView);

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncActive();
      },
      { rootMargin: "10% 0px" },
    );
    observer.observe(section);

    const apply = (f: number) => {
      const range = Math.max(1, section.offsetHeight);
      const pinEnd = Math.max(0.1, 1 - window.innerHeight / range);
      const local = f / pinEnd;

      /* Camera dive finishes just before the pin releases. */
      const dive = Math.min(1, local / 0.96);
      scene.setProgress(dive);

      /* Foreground copy lifts and fades as the dive starts. */
      const lift = Math.min(1, Math.max(0, local / 0.26));
      const eased = lift * lift * (3 - 2 * lift);
      copy.style.opacity = (1 - eased).toFixed(3);
      copy.style.transform = `translate3d(0, ${(-36 * eased).toFixed(2)}px, 0) scale(${(1 + 0.05 * eased).toFixed(4)})`;
      copy.style.pointerEvents = eased > 0.4 ? "none" : "";

      /* White glare: grows from the centre, holds, then clears over About
         just as About reaches the top of the viewport. */
      let flashOpacity = 0;
      let flashScale = 0.3;
      if (local < 0.72) {
        flashOpacity = 0;
      } else if (local < 0.94) {
        const k = (local - 0.72) / 0.22;
        flashOpacity = k * k * (3 - 2 * k);
        flashScale = 0.3 + 2.15 * k;
      } else if (local < 1.41) {
        /* The white stays behind the incoming section, which slides up over
           it like a curtain; the flash only turns off once About covers the
           whole viewport. */
        flashOpacity = 1;
        flashScale = 2.45;
      } else {
        flashOpacity = 0;
        flashScale = 2.45;
      }
      flash.style.opacity = Math.min(1, Math.max(0, flashOpacity)).toFixed(3);
      flash.style.transform = `scale(${flashScale.toFixed(3)})`;
    };

    apply(0);

    const ctx = gsap.context(() => {
      const state = { f: 0 };
      gsap.to(state, {
        f: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
        onUpdate: () => apply(state.f),
      });
    }, section);

    return () => {
      observer.disconnect();
      ctx.revert();
      scene.dispose();
    };
  }, [reduce]);

  const copy = (
    <div
      ref={copyRef}
      className="relative z-10 mx-auto w-full max-w-5xl px-5 text-center sm:px-6"
      style={{ willChange: reduce ? undefined : "transform, opacity" }}
    >
      {/* soft dark scrim keeps the copy crisp over the particle core */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[130%] w-[135%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(4,4,4,0.9) 0%, rgba(4,4,4,0.66) 42%, rgba(4,4,4,0) 74%)",
        }}
      />
      <h1 className="font-display text-[clamp(2.75rem,9vw,7.5rem)] font-medium leading-[0.98] tracking-[-0.035em] text-white">
        Yovenzor Singh
      </h1>

      <p className="font-display mx-auto mt-6 max-w-3xl text-balance text-xl font-medium leading-snug tracking-tight text-white/75 sm:text-2xl md:text-[1.75rem] md:leading-[1.3]">
        {t.hero.headlineA} <span className="text-brand">{t.hero.headlineB}</span>
      </p>

      <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/55 md:text-base">
        {t.hero.intro}
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <a
          href="#proyectos"
          className="group inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/25 outline-none transition-all hover:brightness-105 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          {t.hero.ctaProjects}
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a
          href="#contacto"
          className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 text-sm font-medium text-white/90 outline-none transition-all hover:border-white/40 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {t.hero.ctaContact}
          <ArrowDownRight className="size-4 text-white/60 transition-all group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-brand" />
        </a>
      </div>

      {/* factual meta row */}
      <dl className="mx-auto mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/12 pt-6">
        {[
          { dt: t.education.statusLabel, dd: t.education.status.split(",")[0] },
          { dt: t.education.qualificationLabel, dd: "CFGM IEA" },
          { dt: t.education.institutionLabel, dd: t.education.institution.split(",")[0] },
        ].map((item) => (
          <div key={item.dt}>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
              {item.dt}
            </dt>
            <dd className="mt-1 truncate text-sm text-white/85">{item.dd}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  if (reduce) {
    return (
      <section
        id="inicio"
        className="relative isolate flex min-h-svh items-center overflow-hidden bg-[#040404] pt-24 pb-12"
        aria-label={t.nav.home}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        {copy}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative bg-[#040404]"
      aria-label={t.nav.home}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* scroll runway: the stage stays pinned while the camera dives */}
      <div className="relative h-[300vh] md:h-[340vh]">
        <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
          {copy}
        </div>
      </div>

      {/* white light that carries the view into the next section */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 opacity-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #ffffff 0%, #ffffff 55%, rgba(255,255,255,0) 100%)",
          willChange: "transform, opacity",
        }}
      />
    </section>
  );
}
