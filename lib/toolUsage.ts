/** Pages worth counting, in order. First match wins. Account pages may carry /account/<listing id>. */
const RULES: [RegExp, string][] = [
  [/^\/account(\/[0-9a-f-]{36})?\/compliance/, 'Compliance pack'],
  [/^\/account(\/[0-9a-f-]{36})?\/pqq/, 'PQQ answer bank'],
  [/^\/account(\/[0-9a-f-]{36})?\/team/, 'Team and training'],
  [/^\/account(\/[0-9a-f-]{36})?\/website/, 'Free website'],
  [/^\/account(\/[0-9a-f-]{36})?\/quotes/, 'Estimates'],
  [/^\/account(\/[0-9a-f-]{36})?\/payments/, 'Payment tracker'],
  [/^\/account(\/[0-9a-f-]{36})?\/rams/, 'RAMS'],
  [/^\/account\/[0-9a-f-]{36}\/tenders/, 'My tenders'],
  [/^\/account\/[0-9a-f-]{36}\/vacancies/, 'My vacancies'],
  [/^\/account\/[0-9a-f-]{36}\/badge/, 'Badge'],
  [/^\/account\/[0-9a-f-]{36}\/details/, 'Edit details'],
  [/^\/account\/[0-9a-f-]{36}\/plan/, 'Plan and billing'],
  [/^\/account\/[0-9a-f-]{36}\/?$/, 'My listing'],
  [/^\/sign/, 'Sign documents'],
  [/^\/leads/, 'Public tenders'],
  [/^\/jobs/, 'TLGB tenders'],
  [/^\/tenders/, 'Tenders hub'],
  [/^\/supply-chains/, 'Supply chain finder'],
  [/^\/help-hub/, 'Help Hub'],
  [/^\/recruitment/, 'Recruitment'],
  [/^\/tools\/payment-dates/, 'Payment dates calculator'],
  [/^\/toolkit/, 'Toolkit'],
  [/^\/guides/, 'Guides'],
  [/^\/suppliers/, 'Suppliers directory'],
  [/^\/find|^\/search/, 'Find a trade'],
  [/^\/accreditation-help/, 'Accreditation help'],
];

export const toolFor = (path: string): string | null => {
  for (const [re, name] of RULES) if (re.test(path)) return name;
  return null;
};
