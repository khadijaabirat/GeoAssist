export const STATUTS = [
  {
    valeur: "a_prendre_en_charge",
    libelle: "À prendre en charge",
    classe: "statut-attente",
  },
  {
    valeur: "affectee",
    libelle: "Affectée",
    classe: "statut-affectee",
  },
  {
    valeur: "en_cours",
    libelle: "En cours",
    classe: "statut-en-cours",
  },
  {
    valeur: "terminee",
    libelle: "Terminée",
    classe: "statut-terminee",
  },
];

const PAR_VALEUR = new Map(STATUTS.map((statut) => [statut.valeur, statut]));

export function infoStatut(valeur) {
  return (
    PAR_VALEUR.get(valeur) || {
      valeur,
      libelle: valeur || "Statut inconnu",
      classe: "statut-inconnu",
    }
  );
}
