import { infoStatut } from "../utils/statuts.js";

export default function StatutBadge({ statut }) {
  const info = infoStatut(statut);

  return (
    <span className={`statut-badge ${info.classe}`}>{info.libelle}</span>
  );
}
