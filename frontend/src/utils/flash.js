 
const CLE_FLASH = "geoassist:flash";

export function definirFlash(message, type = "success") {
  try {
    sessionStorage.setItem(CLE_FLASH, JSON.stringify({ message, type }));
  } catch {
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
   }
}
