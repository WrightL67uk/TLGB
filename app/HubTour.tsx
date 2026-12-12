import Link from 'next/link';

/** Short phone-style tour of every page and tool, shown on the home page. */
export default function HubTour() {
  return (
    <section className="band how-band hubtour">
      <div className="band-in hubtour-in">
        <figure className="hubtour-video">
          <video controls playsInline preload="none" poster="/video/tlgb-hub-tour.jpg" aria-label="A 30 second scroll through everything on The Little Green Book">
            <source src="/video/tlgb-hub-tour.mp4" type="video/mp4" />
            Your browser cannot play this video. <a href="/video/tlgb-hub-tour.mp4">Download it here</a>.
          </video>
        </figure>
        <div className="hubtour-text">
          <h2>Everything in one place</h2>
          <p>
            Tenders, supply chain routes, estimates, RAMS sign-off, templates, guides and more. Watch a 30 second scroll
            through every page and tool, then pick the ones you need.
          </p>
          <Link href="/menu" className="sq sq-rust">see everything</Link>
        </div>
      </div>
    </section>
  );
}
