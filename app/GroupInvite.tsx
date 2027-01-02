/** Invitation to the free TLGB trades Facebook group, shown at the foot of guides, trade pages, the subcontractor pages, the homepage, looking for work, the toolkit, the guides index, the day rate calculator, the payment dates calculator, the CIS guide, the self assessment guide, the starting out self-employed guide and the tenders page and each regional tenders page, the magazine confirmation page, the accreditation help page and the supply chain finder page. */
export default function GroupInvite({ lead }: { lead?: string }) {
  return (
    <div className="callout group-invite" style={{ marginTop: 32 }}>
      <p>
        {lead ? `${lead} ` : ''}<strong>Join the free trades group.</strong> Meet other UK landscaping, groundworks and groundcare companies, swap tips and hear about work.{' '}
        <a href="https://www.facebook.com/groups/tlgbtrades" target="_blank" rel="noopener noreferrer">Join us on Facebook</a>
      </p>
    </div>
  );
}
