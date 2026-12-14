"use client";

import { useTheme } from "next-themes";
import { useEffect, useId, useState } from "react";

/** Renders a Mermaid diagram themed from the site's CSS variables; re-renders on light/dark switch. */
export function Mermaid({ chart }: { chart: string }) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { default: mermaid } = await import("mermaid");
      const css = getComputedStyle(document.documentElement);
      const v = (name: string) => css.getPropertyValue(name).trim();
      mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        fontFamily: getComputedStyle(document.body).fontFamily,
        flowchart: { wrappingWidth: 280, padding: 14 },
        themeVariables: {
          fontSize: "14px",
          background: v("--paper"),
          primaryColor: v("--surface"),
          primaryTextColor: v("--ink"),
          primaryBorderColor: v("--rule"),
          lineColor: v("--muted"),
          textColor: v("--muted"),
          edgeLabelBackground: v("--paper"),
        },
        // `class X human` in a diagram marks the steps a person decides.
        themeCSS: `.node rect, .node polygon { filter: none !important; } .human rect, .human polygon { stroke: ${v("--copper")} !important; stroke-width: 1.5px !important; }`,
      });
      const { svg } = await mermaid.render(id, chart);
      if (!cancelled) setSvg(svg);
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  return (
    <figure
      className="my-8 flex min-h-48 justify-center overflow-x-auto border border-rule p-6 [&_svg]:h-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
