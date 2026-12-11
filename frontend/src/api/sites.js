import api from "./client.js";

const config = { skipGlobalError: true };

export async function listerSites() {
  const { data } = await api.get("/sites", config);
  return data;
}

export async function creerSite(payload) {
  const { data } = await api.post("/sites", payload, config);
  return data;
}

export async function modifierSite(id, payload) {
  const { data } = await api.patch(`/sites/${id}`, payload, config);
  return data;
}
