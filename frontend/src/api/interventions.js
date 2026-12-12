import api from "./client.js";

const config = { skipGlobalError: true };

export async function listerInterventions(params = {}) {
  const { data } = await api.get("/interventions", { ...config, params });
  return data;
}

export async function creerIntervention(payload) {
  const { data } = await api.post("/interventions", payload, config);
  return data;
}

export async function getIntervention(id) {
  const { data } = await api.get(`/interventions/${id}`, config);
  return data;
}

export async function ajouterNote(id, contenu) {
  const { data } = await api.post(`/interventions/${id}/notes`, { contenu }, config);
  return data;
}

export async function listerInterventionsProches(params = {}) {
  const { data } = await api.get("/interventions/proches", {
    ...config,
    params,
  });
  return data;
}

export async function prendreEnCharge(id, rayon) {
  const payload = rayon === undefined || rayon === null ? {} : { rayon };
  const { data } = await api.patch(
    `/interventions/${id}/prise-en-charge`,
    payload,
    config
  );
  return data;
}

export async function changerStatut(id, statut) {
  const { data } = await api.patch(
    `/interventions/${id}/statut`,
    { statut },
    config
  );
  return data;
}
