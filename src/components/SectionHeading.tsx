import { Reveal } from "@/components/Reveal";
import type { ReactNode } from "react";

/**
 * Shared section heading: display title + optional intro.
 * Every band on the page uses this so hierarchy stays identical throughout.
 */
export function SectionHeading({
  title,
  intro,
  align = "start",
  children,
}: {
  title: string;
  intro?: string;
  align?: "start" | "center";
  children?: ReactNode;
}) {
  return (
    <Reveal
      as="header"
      className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}
    >
      <h2 className="font-display text-3xl font-medium tracking-tight text-foreground text-balance sm:text-4xl md:text-[2.75rem] md:leading-[1.1]">
        {title}
      </h2>
      {intro && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground text-balance md:text-lg">
          {intro}
        </p>
      )}
      {children}
    </Reveal>
  );
}
