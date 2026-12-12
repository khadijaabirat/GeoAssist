/**
 * Petit stockage temporaire pour transmettre un message entre deux pages
 * (par exemple après une déconnexion ou une session expirée).
 *
 * On utilise `sessionStorage` plutôt que l'état de navigation pour que le
 * message ne réapparaisse pas après un rafraîchissement de la page.
 */
const CLE_FLASH = "geoassist:flash";

export function definirFlash(message, type = "success") {
  try {
    sessionStorage.setItem(CLE_FLASH, JSON.stringify({ message, type }));
  } catch {
    // Stockage indisponible (navigation privée stricte) : on ignore.
  }
}

export function lireFlash() {
  try {
    const brut = sessionStorage.getItem(CLE_FLASH);
    if (!brut) return null;

    const valeur = JSON.parse(brut);
    if (!valeur || typeof valeur.message !== "string") return null;

    return {
      message: valeur.message,
      type: valeur.type || "success",
    };
  } catch {
    return null;
  }
}

export function effacerFlash() {
  try {
    sessionStorage.removeItem(CLE_FLASH);
  } catch {
    // Rien à faire.
  }
}
