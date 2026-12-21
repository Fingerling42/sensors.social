/**
 * The sensors.social app opens the map in a browser tab with ?app=1. The tab cannot hand a sensor
 * back on its own, so the sensor card offers a sensorssocial://add?sensor=<id> link, which the app
 * catches. The flag is kept for the tab's session: the map rewrites its query as the visitor moves.
 */
const KEY = "ss.fromApp";

function readFlag() {
  try {
    if (new URLSearchParams(window.location.search).get("app") === "1")
      sessionStorage.setItem(KEY, "1");
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export const openedFromApp = readFlag();

export const addToAppLink = (sensorId) =>
  sensorId ? `sensorssocial://add?sensor=${encodeURIComponent(sensorId)}` : "";
