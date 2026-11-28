import type { Metadata } from 'next';
import CoverageMap from './CoverageMap';

export const metadata: Metadata = {
  title: 'Member coverage map',
  description: 'Where The Little Green Book\'s checked landscaping and external works trades are based and how far they travel.',
};

export default function CoveragePage() {
  return (
    <div>
      <h1>Where our members cover</h1>
      <p>Every dot is an approved member's base. The shaded circle is how far they have told us they travel. Click a dot to see who it is and what they do. The map updates itself as members join.</p>
      <CoverageMap />
    </div>
  );
}
