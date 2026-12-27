/** Preview renders inlined into the single-file build. */
const found = import.meta.glob('../../../asset-library/environments/earth/walsenburg/previews/*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
export const PREVIEWS: Record<string, string> = Object.fromEntries(Object.entries(found).map(([k, v]) => [k.split('/').pop()!, v]));
