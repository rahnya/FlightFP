/**
 * MapView.jsx
 * ============
 * Renders the interactive Leaflet map with all aircraft positions.
 *
 * Key responsibilities:
 * - Initialize the dark-themed map centered on Europe
 * - Render each aircraft as a rotated SVG airplane icon
 * - Handle click events to select an aircraft
 * - Highlight the selected aircraft with a different icon
 * - Update marker positions when new data arrives
 */

import React, { useEffect, useRef, useCallback } from "react";
import L from "leaflet";

// ── Leaflet icon factory ──────────────────────────────────────────────────────
/**
 * Creates an SVG airplane icon for Leaflet.
 * The airplane SVG is rotated to match the aircraft's true track heading.
 *
 * @param {number} heading - True track in degrees (0 = North, clockwise)
 * @param {boolean} isSelected - Whether this aircraft is currently selected
 * @returns {L.DivIcon} Leaflet icon instance
 */
function createAircraftIcon(heading, isSelected = false) {
  const color = isSelected ? "#f5a623" : "#00e8a2"; // Amber if selected, green otherwise
  const size = isSelected ? 22 : 16;
  const glow = isSelected
    ? "filter: drop-shadow(0 0 4px #f5a623);"
    : "filter: drop-shadow(0 0 3px #00e8a2);";

  // SVG airplane shape (simplified top-down silhouette)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${size}" height="${size}"
         viewBox="0 0 24 24"
         style="transform: rotate(${heading}deg); ${glow}">
      <path fill="${color}"
        d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
    </svg>`;

  return L.divIcon({
    html: svg,
    className: "", // Remove default white box
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2], // Center the icon on the coordinate
  });
}

// ── MapView Component ─────────────────────────────────────────────────────────
function MapView({ flights, selectedFlight, onSelectFlight }) {
  const mapRef = useRef(null);      // DOM node for the map container
  const mapInstanceRef = useRef(null); // Leaflet map instance
  const markersRef = useRef({});    // Dict of icao24 → Leaflet marker

  // ── Initialize map (runs once) ──────────────────────────────────────────────
  useEffect(() => {
    if (mapInstanceRef.current) return; // Already initialized

    // Create the Leaflet map
    const map = L.map(mapRef.current, {
      center: [50.0, 10.0], // Centered over central Europe
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
    });

    // Dark tile layer from CartoDB (free, no API key needed)
    // This gives us the dark radar-like look we want
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors, ' +
          '© <a href="https://carto.com/">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }
    ).addTo(map);

    mapInstanceRef.current = map;

    // Cleanup: destroy map on component unmount
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // ── Update markers when flights data changes ────────────────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !flights.length) return;

    const currentIcaos = new Set(flights.map((f) => f.icao24));
    const previousIcaos = new Set(Object.keys(markersRef.current));

    // Remove markers for aircraft no longer in data
    previousIcaos.forEach((icao) => {
      if (!currentIcaos.has(icao)) {
        markersRef.current[icao].remove();
        delete markersRef.current[icao];
      }
    });

    // Add or update markers for current aircraft
    flights.forEach((flight) => {
      const { icao24, latitude, longitude, trueTrack } = flight;
      if (!latitude || !longitude) return;

      const isSelected = selectedFlight?.icao24 === icao24;
      const icon = createAircraftIcon(trueTrack, isSelected);

      if (markersRef.current[icao24]) {
        // Update existing marker: move + refresh icon
        markersRef.current[icao24]
          .setLatLng([latitude, longitude])
          .setIcon(icon);
      } else {
        // Create new marker
        const marker = L.marker([latitude, longitude], { icon })
          .addTo(map)
          .on("click", () => onSelectFlight(flight));

        markersRef.current[icao24] = marker;
      }
    });
  }, [flights, selectedFlight, onSelectFlight]);

  // ── Pan to selected flight ──────────────────────────────────────────────────
  // When user clicks an aircraft, gently pan the map to keep it visible
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedFlight) return;

    const { latitude, longitude } = selectedFlight;
    if (latitude && longitude) {
      // Offset pan slightly left to account for the side panel
      map.panTo([latitude, longitude], { animate: true, duration: 0.8 });
    }
  }, [selectedFlight]);

  return (
    <div style={styles.wrapper}>
      {/* Map container — Leaflet will mount into this div */}
      <div ref={mapRef} style={styles.map} />

      {/* Corner overlay with aircraft count */}
      <div style={styles.overlay}>
        <span style={styles.overlayText}>
          {flights.length} AIRBORNE
        </span>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    width: "100%",
    height: "100%",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    bottom: 32,
    left: 12,
    zIndex: 1000,
    background: "rgba(4, 13, 20, 0.8)",
    border: "1px solid var(--border)",
    padding: "4px 10px",
    backdropFilter: "blur(4px)",
  },
  overlayText: {
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    color: "var(--green)",
    letterSpacing: "0.15em",
  },
};

export default MapView;
