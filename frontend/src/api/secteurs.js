import api from "./client.js";

const config = { skipGlobalError: true };

export async function listerSecteurs({ actif } = {}) {
  const params = {};

  if (actif !== undefined) {
    params.actif = actif === true ? "true" : actif === false ? "false" : actif;
  }

  const { data } = await api.get("/secteurs", { ...config, params });
  return data;
}
