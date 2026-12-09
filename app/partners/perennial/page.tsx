import Link from 'next/link';
import '../../plans.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  alternates: { canonical: '/partners/perennial' },
  title: 'For Perennial supporters | The Little Green Book',
  description: 'A charity we admire, and a way for people in horticulture and landscaping to list their business on The Little Green Book.',
};

// Ed's partner link for Perennial (set up on the admin Partners page), so visits and sign-ups are counted for them
const JOIN = '/p/PERENNIAL10';

export default function PerennialPage() {
  return (
    <article className="guide partner-page">
      <h1>For Perennial supporters</h1>
      <p className="lead">
        Perennial is a UK charity that has supported people in horticulture, and those who have retired from it, since 1839.
        We think it does something worthwhile, and we wanted to say so.
      </p>

      <h2>About Perennial</h2>
      <p>
        Perennial, also known as the Gardeners&apos; Royal Benevolent Society, offers a helpline, casework and specialist services,
        money and debt advice, health and wellbeing support, and a Career Hub with horticultural training.
        If you work in the industry and are facing a hard time, or know someone who is, you can reach them on their helpline
        <strong> 0800 0938543</strong> or through their website.
      </p>
      <p>
        <a href="https://perennial.org.uk/" target="_blank" rel="noopener" className="plan-btn" style={{ display: 'inline-flex', width: 'auto' }}>Visit Perennial</a>
      </p>

      <h2>The Little Green Book</h2>
      <p>
        The Little Green Book is a directory that connects landscaping and external works trades with main contractors and suppliers.
        Every business is checked by hand before it goes live, so contractors know who they are dealing with.
        It is free to list, and verified members get found first, see every lead and contractor job, and get tools for compliance and estimates.
      </p>
      <p>
        <Link href={JOIN} className="plan-btn plan-go plan-go-big" style={{ display: 'inline-flex', width: 'auto', padding: '0 28px' }}>List your business</Link>
      </p>
      <p className="muted small">
        The Little Green Book is an independent business. It is not run by, or part of, Perennial, and this page does not speak for the charity.
      </p>
    </article>
  );
}
