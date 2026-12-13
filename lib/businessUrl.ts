/** Readable profile addresses: /b/twinroots-landscapes-ltd-34471e52. The last part is the start of the
 *  business's id, so two businesses with one name never clash and an old name still finds the profile. */
export const nameSlug = (name: string) =>
  name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60).replace(/^-+|-+$/g, '') || 'business';

export const businessPath = (id: string, name: string) => `/b/${nameSlug(name)}-${id.slice(0, 8)}`;

/** The id range a profile address points at: a full id (the old addresses) or the 8 characters on the end. */
export function idRange(param: string): [string, string] | null {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(param)) return [param, param];
  const short = param.match(/(?:^|-)([0-9a-f]{8})$/i)?.[1];
  return short ? [`${short}-0000-0000-0000-000000000000`, `${short}-ffff-ffff-ffff-ffffffffffff`] : null;
}
