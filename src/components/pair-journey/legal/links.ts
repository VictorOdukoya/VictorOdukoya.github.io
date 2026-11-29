/** Existing articles are also served on the developer site during the domain transition. */
export function productLink(path: string, product: boolean): string {
  if (!product) return path;
  if (path === '/delete-account/') return '/en/delete-account/';
  return path.replace(/^\/(privacy|terms)\/pair-journey(?=\/|$)/, '/$1');
}
