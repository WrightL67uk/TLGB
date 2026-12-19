import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageTitle, pageDescription } from '@/lib/seoText';
import { ARTICLES, article, articlesNewestFirst, prettyDate } from '@/lib/articles';
import ArticleLd from '@/app/ArticleLd';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = article((await params).slug);
  if (!a) return {};
  return {
    title: pageTitle(a.title),
    description: pageDescription(a.summary),
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: { type: 'article', title: a.title, description: a.summary, publishedTime: a.published, modifiedTime: a.updated ?? a.published, authors: [a.author] },
  };
}

/** Turns [words](/path) into links; everything else stays plain text. */
function Text({ s }: { s: string }) {
  const parts = s.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = article((await params).slug);
  if (!a) notFound();
  const more = articlesNewestFirst().filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <article className="guide">
      <ArticleLd a={a} />
      <p className="small muted"><Link href="/articles">Articles</Link></p>
      <h1>{a.title}</h1>
      <p className="small muted">
        By {a.author}, {a.authorRole} · <time dateTime={a.published}>{prettyDate(a.published)}</time>
        {a.updated && a.updated !== a.published ? <> · Updated <time dateTime={a.updated}>{prettyDate(a.updated)}</time></> : null}
      </p>
      <p className="lead">{a.intro}</p>
      {a.body.map((s, n) => (
        <section key={n}>
          {s.h && <h2>{s.h}</h2>}
          {s.p?.map((t, i) => <p key={i}><Text s={t} /></p>)}
          {s.list && <ul>{s.list.map((t, i) => <li key={i}><Text s={t} /></li>)}</ul>}
          {s.quote && <div className="callout"><p><Text s={s.quote} /></p></div>}
        </section>
      ))}
      {a.related && a.related.length > 0 && (
        <>
          <h2>Related</h2>
          <ul>{a.related.map((r) => <li key={r.href}><Link href={r.href}>{r.label}</Link></li>)}</ul>
        </>
      )}
      {more.length > 0 && (
        <>
          <h2>More articles</h2>
          <ul>{more.map((m) => <li key={m.slug}><Link href={`/articles/${m.slug}`}>{m.title}</Link></li>)}</ul>
        </>
      )}
      <p style={{ marginTop: 32 }}><Link href="/articles">All articles</Link></p>
      <GroupInvite />
    </article>
  );
}
