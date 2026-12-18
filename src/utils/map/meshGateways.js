/**
 * Receiving stations of the Meshtastic LoRa mesh (config mesh_gateways.js): a marker per station and a
 * dashed line to every sensor it forwards. The card shows, per sensor, the distance, how long its data
 * has been reaching the map (RoSeMAN directory first_seen) and the share of LoRa packets delivered in
 * the last 24 h (records / (86400 / interval_s)). A station without coordinates is not drawn.
 */
import L from "leaflet";
import { mesh_gateways, settings } from "@config";
import { sensorName } from "@/utils/addressNames";

const ICON = "/sensors/meshtastic-gateway.png";
const DAY = 86400;

let layer = null;

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

function km(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function getJSON(path) {
  const res = await fetch(`${settings.REMOTE_PROVIDER}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data?.result ?? data;
}

/** What the card says about one sensor heard by the station. */
async function sensorStats(gw, sensorId) {
  const to = Math.floor(Date.now() / 1000);
  const [rows, directory] = await Promise.all([
    getJSON(`api/v2/sensor/${sensorId}/${to - DAY}/${to}`).catch(() => []),
    getJSON(`api/v2/sensor/directory/${to - DAY}/${to}`).catch(() => []),
  ]);
  const list = Array.isArray(rows) ? rows : [];
  const last = list[list.length - 1];
  const geo =
    last?.geo && Number.isFinite(+last.geo.lat) ? { lat: +last.geo.lat, lng: +last.geo.lng } : null;
  const entry = (Array.isArray(directory) ? directory : []).find((d) => d.sensor_id === sensorId);
  const expected = DAY / (gw.interval_s || 180);
  return {
    id: sensorId,
    geo,
    distanceKm: geo ? km(gw, geo) : null,
    hours: entry?.first_seen ? Math.floor((to - entry.first_seen) / 3600) : null,
    delivered: list.length ? Math.min(1, list.length / expected) : 0,
  };
}

function cardHTML(gw, stats) {
  const rows = stats
    .map((s) => {
      const parts = [];
      if (s.distanceKm !== null) parts.push(`${s.distanceKm.toFixed(1)} km`);
      if (s.hours !== null) parts.push(`data for ${s.hours} h`);
      parts.push(`${Math.round(s.delivered * 100)}% of packets in 24 h`);
      return `<li><b>${esc(sensorName(s.id))}</b>: ${esc(parts.join(" · "))}</li>`;
    })
    .join("");
  return `<div class="mesh-gw">
    <b>${esc(gw.name)}</b>
    <p>Hears sensors over the Meshtastic® LoRa radio network and puts their readings on the map.</p>
    <ul>${rows || "<li>No sensors heard yet.</li>"}</ul>
    <small>Meshtastic® is a registered trademark of Meshtastic LLC. <a href="https://meshtastic.org/" target="_blank" rel="noopener">meshtastic.org</a></small>
  </div>`;
}

export async function initMeshGateways(map) {
  if (!map || layer) return;
  const stations = (mesh_gateways || []).filter(
    (g) => Number.isFinite(g.lat) && Number.isFinite(g.lng)
  );
  if (!stations.length) return;
  layer = L.layerGroup().addTo(map);
  const icon = L.icon({
    iconUrl: ICON,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    className: "mesh-gw-icon",
  });
  for (const gw of stations) {
    const marker = L.marker([gw.lat, gw.lng], { icon, title: gw.name, zIndexOffset: -100 }).addTo(
      layer
    );
    marker.bindPopup(cardHTML(gw, []));
    const stats = await Promise.all((gw.sensors || []).map((id) => sensorStats(gw, id)));
    for (const s of stats) {
      if (s.geo)
        L.polyline(
          [
            [gw.lat, gw.lng],
            [s.geo.lat, s.geo.lng],
          ],
          { className: "mesh-gw-link", interactive: false }
        ).addTo(layer);
    }
    marker.setPopupContent(cardHTML(gw, stats));
  }
}
