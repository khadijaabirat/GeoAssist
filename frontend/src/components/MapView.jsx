import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";

const DEFAULT_CENTER = [33.5731, -7.5898]; // Casablanca
const DEFAULT_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/**
 * Carte Leaflet réutilisable.
 *
 * @param {object} props
 * @param {[number, number]} [props.center] Centre [latitude, longitude]
 * @param {number} [props.zoom]
 * @param {number} [props.height] Hauteur CSS en pixels
 * @param {Array<{id: string|number, position: [number, number], label: string, description?: string}>} [props.points]
 */
export default function MapView({
  center = DEFAULT_CENTER,
  zoom = 12,
  height = 420,
  points = [],
}) {
  return (
    <div className="map-wrapper" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer attribution={DEFAULT_ATTRIBUTION} url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {points.map((point) => (
          <CircleMarker
            key={point.id}
            center={point.position}
            radius={9}
            pathOptions={{
              color: "#1d4ed8",
              fillColor: "#3b82f6",
              fillOpacity: 0.82,
              weight: 2,
            }}
          >
            <Popup>
              <strong>{point.label}</strong>
              {point.description ? (
                <>
                  <br />
                  {point.description}
                </>
              ) : null}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
