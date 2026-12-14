import { MdxContent } from "@/src/components/MdxContent";
import { ArticleToc } from "@/src/components/editorial/ArticleToc";
import { getHeadings, getWriting, getWritings } from "@/src/lib/content";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const writings = await getWritings();
  return writings.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getWriting(slug);
  if (!entry) return { title: "Writing" };
  return {
    title: entry.title,
    description: entry.description,
    alternates: {
      canonical: `https://arthurdias.dev/writing/${slug}`,
      ...(entry.translation && {
        languages: {
          [entry.lang]: `https://arthurdias.dev/writing/${slug}`,
          [entry.lang === "en" ? "pt-BR" : "en"]:
            `https://arthurdias.dev/writing/${entry.translation}`,
        },
      }),
    },
  };
}

export default async function WritingArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const entry = await getWriting(slug);
  if (!entry) notFound();

  const isPt = entry.lang === "pt-BR";
  const headings = getHeadings(entry.body);
  const date = new Intl.DateTimeFormat(isPt ? "pt-BR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(entry.date));

  return (
    <article lang={entry.lang} className="py-16 md:py-24">
      <Link
        href="/writing"
        className="link-underline text-[0.7rem] uppercase tracking-label text-muted"
      >
        ← {isPt ? "Artigos" : "Writing"}
      </Link>
      <header className="mt-10 border-b border-rule pb-10">
        <p className="text-[0.7rem] uppercase tracking-label text-muted">
          <time dateTime={entry.date}>{date}</time>
          <span aria-hidden> · </span>
          {entry.readingTime}
          {entry.translation ? (
            <>
              <span aria-hidden> · </span>
              <Link
                href={`/writing/${entry.translation}`}
                hrefLang={isPt ? "en" : "pt-BR"}
                lang={isPt ? "en" : "pt-BR"}
                className="link-underline text-copper"
              >
                {isPt ? "Read in English" : "Leia em português"}
              </Link>
            </>
          ) : null}
        </p>
        <h1 className="mt-5 max-w-4xl text-balance font-display text-4xl leading-[1.08] tracking-tight text-ink md:text-5xl lg:text-6xl">
          {entry.title}
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
          {entry.description}
        </p>
      </header>
      <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] lg:gap-16">
        <div className="prose-editorial text-[1.0625rem] leading-[1.75] text-ink [&_a]:text-copper [&_h2]:font-display [&_h2]:text-3xl [&_h2]:tracking-tight [&_li]:text-muted [&_p]:text-muted [&_strong]:text-ink">
          <MdxContent source={entry.body} />
        </div>
        {headings.length > 2 ? (
          <aside className="hidden w-60 justify-self-end lg:block">
            <ArticleToc
              headings={headings}
              label={isPt ? "Nesta página" : "On this page"}
            />
          </aside>
        ) : null}
      </div>
    </article>
  );
}
