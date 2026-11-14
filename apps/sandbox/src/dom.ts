/**
 * Finding the page's own elements, which `index.html` declares.
 */

/**
 * The element of `index.html` with the id `id`, which must be of `type`.
 *
 * @throws Error when the page has no such element, which means `index.html` and the code disagree.
 */
export function findElement<T extends HTMLElement>(
  id: string,
  type: new () => T,
): T {
  const found = document.getElementById(id);
  if (!(found instanceof type)) {
    throw new Error(
      `The sandbox page has no ${type.name} with the id "${id}".`,
    );
  }
  return found;
}
