import api from "./client.js";

export async function statsParSecteur({ dateDebut, dateFin }) {
  const { data } = await api.get("/statistiques/secteurs", {
    skipGlobalError: true,
    params: { dateDebut, dateFin },
  });
  return data;
}
