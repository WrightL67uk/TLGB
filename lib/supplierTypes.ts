// Product pages in the supplier directory, for searches such as "turf suppliers".
import { db } from '@/lib/supabase';
import { coversCategory } from '@/lib/resources';
import { isLive, type Supplier } from '@/lib/supplierAccount';

/** A page is only shown, and listed in the sitemap, with at least this many suppliers on it. */
export const MIN_SUPPLIERS = 4;

export type SupplierType = {
  slug: string; cats: string[];
  /** Short name used in links and headings */
  name: string;
  title: string;
  about: string;
  /** What to ask a supplier before ordering */
  ask: string[];
};

export const SUPPLIER_TYPES: SupplierType[] = [
  { slug: 'topsoil-and-aggregates', cats: ['soil-aggregates'], name: 'Topsoil and aggregates', title: 'Topsoil, mulch and aggregate suppliers',
    about: 'Topsoil, subsoil, sand, gravel, mulch and bark for landscaping and groundworks.',
    ask: ['Ask for a recent test certificate for topsoil, and check it against BS 3882.', 'Say how access works on site, so the right delivery vehicle is sent.', 'Check whether the price is per tonne, per cubic metre or per bulk bag.'] },
  { slug: 'turf-and-grass-seed', cats: ['turf-seed'], name: 'Turf and grass seed', title: 'Turf and grass seed suppliers',
    about: 'Turf, grass and wildflower seed and turf care products for gardens, sites and sports surfaces.',
    ask: ['Book delivery for the day you plan to lay, as rolled turf spoils quickly.', 'Say what the area is for, so you get the right grass mixture.', 'Measure the area and allow extra for cuts.'] },
  { slug: 'trees-shrubs-and-plants', cats: ['trees-plants'], name: 'Trees, shrubs and plants', title: 'Tree, hedging and plant suppliers',
    about: 'Nurseries and growers for trees, hedging, shrubs and other planting.',
    ask: ['Give the plant schedule with sizes and root type: bare root, rootball or container.', 'Ask about availability early, as bare root stock is lifted only in the dormant season.', 'For trees, ask how they were grown and check the specification against BS 8545.'] },
  { slug: 'paving-and-stone', cats: ['paving-stone'], name: 'Paving and stone', title: 'Paving, kerb and stone suppliers',
    about: 'Paving, kerbs, setts and natural stone for hard landscaping.',
    ask: ['Ask for the slip resistance value of the finish you choose.', 'Order enough from one batch, as colour varies between batches.', 'Check the lead time on imported stone before you give a start date.'] },
  { slug: 'fencing-and-gates', cats: ['fencing-gates'], name: 'Fencing and gates', title: 'Fencing and gate suppliers',
    about: 'Fencing, gates and posts for domestic, commercial and site boundaries.',
    ask: ['Give run lengths, heights, corners and gate openings.', 'Ask which part of BS 1722 the fence is made to, if your specification needs it.', 'For timber, ask about the treatment class of posts set in the ground.'] },
  { slug: 'drainage-and-tree-pits', cats: ['landscape-products', 'drainage-products'], name: 'Drainage and tree pit products', title: 'Drainage, tree pit and landscape product suppliers',
    about: 'Tree pit systems, drainage, geotextiles and other landscape products.',
    ask: ['Send the drawing or specification, including any load rating needed.', 'Ask for data sheets for approval before ordering.', 'Check what is held in stock and what is made to order.'] },
  { slug: 'builders-and-landscape-merchants', cats: ['merchant'], name: 'Builders and landscape merchants', title: 'Builders and landscape merchants',
    about: 'Merchants for general building and landscaping materials.',
    ask: ['Ask about opening a trade account and its credit terms.', 'Check delivery charges and minimum order.', 'Ask whether off-loading is by crane, forklift or hand.'] },
  { slug: 'compost-and-growing-media', cats: ['growing-media'], name: 'Compost and growing media', title: 'Compost and growing media suppliers',
    about: 'Composts, soil improvers, growing media and fertilisers.',
    ask: ['Ask whether the product is peat free, if your client or specification requires it.', 'For green compost, ask whether it is certified to PAS 100.', 'Say what you are planting, as needs differ widely.'] },
];

export type TypeSupplier = Pick<Supplier, 'id' | 'name' | 'categories' | 'description' | 'website' | 'town' | 'slug' | 'tier' | 'subscription_status' | 'status' | 'phone' | 'delivers_nationally'>;

/** Live suppliers, paying ones first and then by name, as on the main directory. */
export async function liveSuppliers(): Promise<TypeSupplier[]> {
  const { data, error } = await db().from('suppliers')
    .select('id, name, categories, description, website, town, slug, tier, subscription_status, status, phone, delivers_nationally')
    .eq('status', 'approved').order('name').limit(2000);
  if (error) throw new Error(error.message);
  const rank = (s: TypeSupplier) => (s.tier === 'match' ? 0 : s.tier === 'appear' ? 1 : 2);
  return ((data ?? []) as TypeSupplier[]).filter(isLive).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

export const suppliersOfType = (all: TypeSupplier[], t: SupplierType) => all.filter((s) => t.cats.some((c) => coversCategory(s.categories ?? [], c)));

/** The product pages that currently have enough suppliers to be worth showing. */
export const openTypes = (all: TypeSupplier[]) => SUPPLIER_TYPES.filter((t) => suppliersOfType(all, t).length >= MIN_SUPPLIERS);
