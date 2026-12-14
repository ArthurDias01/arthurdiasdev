"use client";

import { useEffect, useState } from "react";

export interface TocHeading {
  id: string;
  text: string;
  depth: 2 | 3;
}

/** Sticky "on this page" list; marks the section the reader is in. */
export function ArticleToc({
  headings,
  label,
}: {
  headings: TocHeading[];
  label: string;
}) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    // The active section is the last heading that has crossed the top quarter of the viewport.
    const update = () => {
      const line = window.innerHeight * 0.25;
      let current = els[0]?.id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "0px 0px -75% 0px",
    });
    els.forEach((el) => observer.observe(el));
    update();
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label={label} className="sticky top-28">
      <p className="text-[0.7rem] uppercase tracking-label text-muted">
        {label}
      </p>
      <ol className="mt-5 space-y-1 border-l border-rule">
        {headings.map((h) => {
          const isActive = h.id === active;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block border-l py-1 text-[0.8rem] leading-snug transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-copper ${
                  h.depth === 3 ? "pl-7" : "pl-4"
                } ${
                  isActive
                    ? "border-copper text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
