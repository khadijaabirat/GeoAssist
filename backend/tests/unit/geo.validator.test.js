const {
  validerGeoJSONPoint,
  sontCoordonneesValides,
  champLocationGeoJSON,
} = require("../../src/validators/geo.validator");

describe("Validateur GeoJSON centralisé", () => {
  test("accepte un point GeoJSON valide", () => {
    expect(
      validerGeoJSONPoint({ type: "Point", coordinates: [-7.58, 33.57] })
    ).toBe(true);
  });

  test("rejette un type de géométrie autre que Point", () => {
    expect(() =>
      validerGeoJSONPoint({ type: "LineString", coordinates: [-7.58, 33.57] })
    ).toThrow(/Point/);
  });

  test("rejette les coordonnées manquantes, hors bornes ou NaN", () => {
    expect(sontCoordonneesValides([-7.58])).toBe(false);
    expect(sontCoordonneesValides([200, 33])).toBe(false);
    expect(sontCoordonneesValides([-7.58, 100])).toBe(false);
    expect(sontCoordonneesValides([NaN, 33])).toBe(false);
    expect(sontCoordonneesValides([-7.58, 33.57])).toBe(true);
  });

  test("le champ Mongoose réutilisable applique la même validation", () => {
    const champ = champLocationGeoJSON();

    expect(champ.type.enum).toEqual(["Point"]);
    expect(champ.coordinates.validate.validator([-7.58, 33.57])).toBe(true);
    expect(champ.coordinates.validate.validator([200, 33])).toBe(false);
  });
});
