"use client";

import * as maplibregl from "maplibre-gl";

let configured = false;

/** Point MapLibre at the same-origin worker copied into /public/maplibre. */
export function ensureMapLibreWorker() {
  if (configured || typeof window === "undefined") return;
  maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
  configured = true;
}
