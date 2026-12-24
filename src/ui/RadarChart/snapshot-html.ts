/** HTML comparable d'un rendu à l'autre : identifiants de `useId` fixes, une balise par ligne. Tests seulement. */
export function stableHtml(html: string): string {
  const ids = new Map<string, string>();
  return html
    .replace(/_r_[0-9a-z]+_/g, (id) => {
      if (!ids.has(id)) ids.set(id, `id-${ids.size + 1}`);
      return ids.get(id)!;
    })
    .replace(/></g, '>\n<')
    .concat('\n');
}
