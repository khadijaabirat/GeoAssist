import api from "./client.js";

const config = { skipGlobalError: true };

export async function enregistrerPosition(location) {
  const { data } = await api.patch(
    "/techniciens/me/position",
    { location },
    config
  );
  return data;
}

export async function declarerDisponibilite(disponible) {
  const { data } = await api.patch(
    "/techniciens/me/disponibilite",
    { disponible },
    config
  );
  return data;
}
