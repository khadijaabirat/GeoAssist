import { useEffect } from "react";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

const DEFAULT_CENTER = [33.5731, -7.5898];
const DEFAULT_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      if (onMapClick) {
        onMapClick([event.latlng.lat, event.latlng.lng]);
      }
    },
  });

  return null;
}

function FocusHandler({ focus }) {
  const map = useMap();

  useEffect(() => {
    if (!focus) return;
    map.setView(focus, Math.max(map.getZoom(), 14));
  }, [focus, map]);

  return null;
}

export default function MapView({
  center = DEFAULT_CENTER,
  zoom = 12,
  height = 420,
  points = [],
  onMapClick = null,
  focus = null,
  circle = null,
}) {
  return (
    <div className="map-wrapper" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className={onMapClick ? "map-clickable" : undefined}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution={DEFAULT_ATTRIBUTION}
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {onMapClick ? <MapClickHandler onMapClick={onMapClick} /> : null}
        <FocusHandler focus={focus} />

        {circle && Array.isArray(circle.center) ? (
          <Circle
            center={circle.center}
            radius={circle.radius}
            pathOptions={{
              color: circle.color || "#a94a1b",
              fillColor: circle.fillColor || "#e06a2f",
              fillOpacity: 0.16,
              weight: 2,
              dashArray: "6 7",
            }}
          />
        ) : null}

        {points
          .filter((point) => Array.isArray(point.position))
          .map((point) => (
            <CircleMarker
              key={point.id}
              center={point.position}
              radius={point.radius || 9}
              bubblingMouseEvents={false}
              pathOptions={{
                color: point.color || "#20201a",
                fillColor: point.fillColor || "#5a5a4c",
                fillOpacity: 0.82,
                weight: 2,
              }}
            >
              {point.label ? (
                <Popup>
                  <strong>{point.label}</strong>
                  {point.description ? (
                    <>
                      <br />
                      {point.description}
                    </>
                  ) : null}
                </Popup>
              ) : null}
            </CircleMarker>
          ))}
      </MapContainer>
    </div>
  );
}
