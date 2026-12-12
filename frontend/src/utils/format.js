const formateurDate = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const formateurDateHeure = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
});

function versDate(valeur) {
  if (!valeur) return null;

  const date = valeur instanceof Date ? valeur : new Date(valeur);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(valeur) {
  const date = versDate(valeur);
  return date ? formateurDate.format(date) : "—";
}

export function formatDateHeure(valeur) {
  const date = versDate(valeur);
  return date ? formateurDateHeure.format(date) : "—";
}

export function formatDuree(minutes) {
  if (minutes === null || minutes === undefined || minutes === "") return "—";

  const total = Math.round(Number(minutes));
  if (!Number.isFinite(total)) return "—";

  if (total < 60) return `${total} min`;

  const heures = Math.floor(total / 60);
  const reste = total % 60;

  return reste
    ? `${heures} h ${String(reste).padStart(2, "0")}`
    : `${heures} h`;
}

export function dateInputValue(date = new Date()) {
  const valeur = date instanceof Date ? date : new Date(date);
  const annee = valeur.getFullYear();
  const mois = String(valeur.getMonth() + 1).padStart(2, "0");
  const jour = String(valeur.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

export function dateIlYA(jours) {
  const date = new Date();
  date.setDate(date.getDate() - jours);
  return dateInputValue(date);
}

export function latLngDepuisLocation(location) {
  const coordonnees = location?.coordinates;

  if (!Array.isArray(coordonnees) || coordonnees.length !== 2) return null;

  const [longitude, latitude] = coordonnees.map(Number);

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;
  if (longitude < -180 || longitude > 180) return null;
  if (latitude < -90 || latitude > 90) return null;

  return [latitude, longitude];
}

export function texteCoordonnees(location) {
  const coordonnees = location?.coordinates;

  if (!Array.isArray(coordonnees) || coordonnees.length !== 2) return "—";

  const [longitude, latitude] = coordonnees.map(Number);

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return "—";

  return `${longitude.toFixed(5)}, ${latitude.toFixed(5)}`;
}
