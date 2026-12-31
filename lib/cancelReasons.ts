/** The reasons offered on the cancel page. Keep the keys stable: they are stored. */
export const CANCEL_REASONS: { key: string; label: string }[] = [
  { key: 'no_work', label: 'It has not brought me any work or enquiries' },
  { key: 'too_expensive', label: 'It costs too much for what I get' },
  { key: 'too_busy', label: 'I am too busy to use it' },
  { key: 'found_other', label: 'I found work or customers another way' },
  { key: 'no_tenders', label: 'Not enough tenders or leads in my area or trade' },
  { key: 'hard_to_use', label: 'It was hard to use, or something did not work' },
  { key: 'closing', label: 'I am closing, retiring or changing trade' },
  { key: 'just_trying', label: 'I only wanted to try it' },
  { key: 'other', label: 'Something else' },
];

export const RETURN_OPTIONS: { key: string; label: string }[] = [
  { key: 'yes', label: 'Yes' },
  { key: 'maybe', label: 'Maybe' },
  { key: 'no', label: 'No' },
];

export const reasonLabel = (k: string) =>
  k === 'not_given' ? 'No reason given' : CANCEL_REASONS.find((r) => r.key === k)?.label ?? k;
