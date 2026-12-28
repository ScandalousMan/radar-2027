// Hôte d'une source et domaines institutionnels de `governance.yaml` (règles GLOSS et EXPL).

/** Hôte d'une adresse http(s), en minuscules ; `null` si l'adresse est invalide. */
export function hostOf(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Hôte relevant d'un domaine déclaré : hôte exact ou sous-domaine ; `*.x` : sous-domaine de `x`. */
export function matchesDomain(host: string, domain: string): boolean {
  if (domain.startsWith('*.')) return host.endsWith(domain.slice(1));
  return host === domain || host.endsWith(`.${domain}`);
}
