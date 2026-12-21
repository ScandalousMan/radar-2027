// Relais de fin de parcours (012, R6) : posé au clic « Voir mes résultats », conservé par la
// navigation côté client, consommé à la première lecture. Rien dans l'URL ni dans le stockage.
let own = false;

export function setOwnCompletion(): void {
  own = true;
}

export function takeOwnCompletion(): boolean {
  const value = own;
  own = false;
  return value;
}
