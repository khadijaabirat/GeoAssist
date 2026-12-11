export function messageErreurApi(error, fallback = "Une erreur est survenue.") {
  const donnees = error?.response?.data;
  return donnees?.error?.message || donnees?.message || fallback;
}
