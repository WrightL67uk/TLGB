import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articlesNewestFirst, prettyDate } from '@/lib/articles';
import GroupInvite from '../GroupInvite';
import '../resources.css';

export const metadata = {
  alternates: { canonical: '/articles' },
  title: 'Articles | The Little Green Book',
  description: 'Straight talk on the landscaping and external works industry, written by a working contractor: payment, procurement, accreditation and the law.',
};

export default function ArticlesPage() {
  const list = articlesNewestFirst();
  if (list.length === 0) notFound();
  return (
    <div>
      <h1>Articles</h1>
      <p className="lead">Straight talk on the landscaping and external works industry from people who work in it. Practical how-tos are in the <Link href="/guides">Guides</Link>.</p>
      <div className="guide-index">
        {list.map((a) => (
          <Link key={a.slug} href={`/articles/${a.slug}`}>
            <p className="small muted" style={{ margin: 0 }}>{prettyDate(a.published)}</p>
            <h2>{a.title}</h2>
            <p>{a.summary}</p>
          </Link>
        ))}
      </div>
      <GroupInvite lead="Want to talk it through with other trades?" />
    </div>
  );
}
