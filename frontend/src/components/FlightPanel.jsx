/**
 * FlightPanel.jsx
 * ================
 * Right-side panel that displays detailed information for a selected aircraft.
 *
 * Sections:
 * 1. Flight header (callsign, country, status indicator)
 * 2. Navigation data (position, altitude, speed, heading)
 * 3. Environmental estimation (fuel burn, CO₂ emissions)
 * 4. Disclaimer explaining the estimation methodology
 * 5. Empty state (when no aircraft is selected)
 */

import React from "react";

// ── Utility functions ──────────────────────────────────────────────────────────

/** Convert m/s to km/h */
const msToKmh = (ms) => ms ? Math.round(ms * 3.6) : 0;

/** Convert meters to feet */
const mToFt = (m) => m ? Math.round(m * 3.28084) : 0;

/** Convert meters to flight level (FL) format */
const toFlightLevel = (m) => m ? `FL${Math.round(m / 30.48).toString().padStart(3, "0")}` : "N/A";

/** Format heading as compass direction + degrees */
const formatHeading = (deg) => {
  if (deg === null || deg === undefined) return "N/A";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round(deg / 45) % 8;
  return `${dirs[idx]} · ${Math.round(deg)}°`;
};

/** Format vertical rate as climb/descent */
const formatVerticalRate = (vr) => {
  if (!vr) return "Level";
  if (vr > 1) return `↑ Climbing (${Math.round(vr)}m/s)`;
  if (vr < -1) return `↓ Descending (${Math.round(Math.abs(vr))}m/s)`;
  return "Level";
};

/** Format coordinates to 4 decimal places */
const formatCoord = (val) => val ? val.toFixed(4) : "N/A";

// ── Sub-component: Data Row ───────────────────────────────────────────────────
function DataRow({ label, value, accent }) {
  return (
    <div style={styles.dataRow}>
      <span style={styles.dataLabel}>{label}</span>
      <span
        style={{
          ...styles.dataValue,
          color: accent ? "var(--amber)" : "var(--text-primary)",
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ── Sub-component: Section Header ─────────────────────────────────────────────
function SectionHeader({ icon, title }) {
  return (
    <div style={styles.sectionHeader}>
      <span style={styles.sectionIcon}>{icon}</span>
      <span style={styles.sectionTitle}>{title}</span>
    </div>
  );
}

// ── Sub-component: Emissions Bar ──────────────────────────────────────────────
// Visual gauge showing CO₂ emissions relative to a reference value
function EmissionsBar({ value, max, color }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={styles.barTrack}>
      <div
        style={{
          ...styles.barFill,
          width: `${pct}%`,
          background: color,
          boxShadow: `0 0 8px ${color}`,
        }}
      />
    </div>
  );
}

// ── Main FlightPanel Component ────────────────────────────────────────────────
function FlightPanel({ flight, onClose }) {
  // ── Empty state (no aircraft selected) ──────────────────────────────────────
  if (!flight) {
    return (
      <div style={styles.panel}>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>
            <span style={styles.emptyPlane}>✈</span>
            {/* Decorative radar rings */}
            <div style={styles.ring1} />
            <div style={styles.ring2} />
            <div style={styles.ring3} />
          </div>
          <p style={styles.emptyTitle}>SELECT AN AIRCRAFT</p>
          <p style={styles.emptySubtitle}>
            Click any aircraft on the map to view flight data and environmental impact
          </p>
          {/* Quick legend */}
          <div style={styles.legend}>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, background: "var(--green)" }} />
              <span>Airborne aircraft</span>
            </div>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, background: "var(--amber)" }} />
              <span>Selected aircraft</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Destructure flight data ──────────────────────────────────────────────────
  const {
    callsign,
    originCountry,
    latitude,
    longitude,
    baroAltitude,
    geoAltitude,
    velocity,
    trueTrack,
    verticalRate,
    squawk,
    icao24,
    emissions,
  } = flight;

  const { fuelBurnKg, co2Kg, estimatedFlightHours } = emissions || {};

  // ── Render flight details ───────────────────────────────────────────────────
  return (
    <div style={styles.panel}>
      {/* ── Header ── */}
      <div style={styles.panelHeader}>
        <div style={styles.headerTop}>
          <div style={styles.callsignBlock}>
            <span style={styles.callsign}>{callsign}</span>
            <span style={styles.icao}>{icao24?.toUpperCase()}</span>
          </div>
          <button style={styles.closeBtn} onClick={onClose} title="Close">
            ✕
          </button>
        </div>
        <div style={styles.statusRow}>
          <div style={styles.statusDot} />
          <span style={styles.statusText}>AIRBORNE</span>
          <span style={styles.country}>{originCountry}</span>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div style={styles.content}>

        {/* ── Section: Navigation ── */}
        <div style={styles.section}>
          <SectionHeader icon="🧭" title="NAVIGATION DATA" />
          <div style={styles.dataGrid}>
            <DataRow
              label="ALTITUDE (BARO)"
              value={`${mToFt(baroAltitude).toLocaleString()} ft · ${toFlightLevel(baroAltitude)}`}
            />
            <DataRow
              label="ALTITUDE (GEO)"
              value={geoAltitude ? `${mToFt(geoAltitude).toLocaleString()} ft` : "N/A"}
            />
            <DataRow
              label="GROUND SPEED"
              value={`${msToKmh(velocity)} km/h · ${Math.round(velocity || 0)} m/s`}
            />
            <DataRow
              label="HEADING"
              value={formatHeading(trueTrack)}
            />
            <DataRow
              label="VERTICAL RATE"
              value={formatVerticalRate(verticalRate)}
            />
            <DataRow label="SQUAWK" value={squawk || "N/A"} />
          </div>
        </div>

        {/* ── Section: Position ── */}
        <div style={styles.section}>
          <SectionHeader icon="📍" title="POSITION" />
          <div style={styles.dataGrid}>
            <DataRow
              label="LATITUDE"
              value={`${formatCoord(latitude)}°`}
            />
            <DataRow
              label="LONGITUDE"
              value={`${formatCoord(longitude)}°`}
            />
          </div>
          {/* Mini coordinate display */}
          <div style={styles.coordBox}>
            <span style={styles.coordText}>
              {formatCoord(latitude)}, {formatCoord(longitude)}
            </span>
          </div>
        </div>

        {/* ── Section: Environmental Estimation ── */}
        <div style={styles.section}>
          <SectionHeader icon="🌍" title="ENVIRONMENTAL IMPACT" />

          {/* Warning badge */}
          <div style={styles.estimateBadge}>
            <span style={styles.estimateIcon}>⚠</span>
            <span style={styles.estimateText}>
              ESTIMATED VALUES — NOT ACTUAL MEASUREMENTS
            </span>
          </div>

          {/* Fuel burn */}
          <div style={styles.emissionsCard}>
            <div style={styles.emissionsHeader}>
              <span style={styles.emissionsLabel}>⛽ FUEL BURN</span>
              <span style={styles.emissionsValue}>
                {fuelBurnKg?.toLocaleString()} kg
              </span>
            </div>
            <EmissionsBar
              value={fuelBurnKg}
              max={30000}
              color="var(--amber)"
            />
            <span style={styles.emissionsSubtext}>
              ~{estimatedFlightHours}h estimated flight · 2,500 kg/hr avg
            </span>
          </div>

          {/* CO₂ emissions */}
          <div style={styles.emissionsCard}>
            <div style={styles.emissionsHeader}>
              <span style={styles.emissionsLabel}>💨 CO₂ EMITTED</span>
              <span style={{ ...styles.emissionsValue, color: "#ff6b6b" }}>
                {co2Kg?.toLocaleString()} kg
              </span>
            </div>
            <EmissionsBar
              value={co2Kg}
              max={100000}
              color="#ff6b6b"
            />
            <span style={styles.emissionsSubtext}>
              Using factor: 1 kg fuel → 3.16 kg CO₂
            </span>
          </div>

          {/* Comparison context */}
          <div style={styles.comparison}>
            <span style={styles.comparisonLabel}>EQUIVALENT TO</span>
            <span style={styles.comparisonValue}>
              🚗 {Math.round((co2Kg || 0) / 120)} km by car
            </span>
            <span style={styles.comparisonValue}>
              🌳 {Math.round((co2Kg || 0) / 21)} trees/year to offset
            </span>
          </div>
        </div>

        {/* ── Disclaimer ── */}
        <div style={styles.disclaimer}>
          <p style={styles.disclaimerTitle}>ABOUT THESE ESTIMATES</p>
          <p style={styles.disclaimerText}>
            Values are simplified calculations for educational purposes. Real
            emissions vary based on aircraft type, load factor, route, altitude,
            and weather. Data sourced from the OpenSky Network (ADS-B).
          </p>
          <p style={styles.disclaimerText} style={{ ...styles.disclaimerText, marginTop: 6 }}>
            Formula: avg 2,500 kg fuel/hr · duration estimate from altitude ·
            3.16 kg CO₂ per kg fuel.
          </p>
        </div>

      </div>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const styles = {
  panel: {
    width: 320,
    flexShrink: 0,
    background: "var(--bg-dark)",
    borderLeft: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    animation: "fadeSlideIn 0.3s ease-out",
  },

  // ── Empty state ──
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    padding: "32px 24px",
    gap: 12,
    textAlign: "center",
  },
  emptyIcon: {
    position: "relative",
    width: 80,
    height: 80,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyPlane: {
    fontSize: 28,
    color: "var(--text-muted)",
    zIndex: 1,
  },
  ring1: {
    position: "absolute", width: 80, height: 80, borderRadius: "50%",
    border: "1px solid rgba(0,232,162,0.15)",
  },
  ring2: {
    position: "absolute", width: 56, height: 56, borderRadius: "50%",
    border: "1px solid rgba(0,232,162,0.1)",
  },
  ring3: {
    position: "absolute", width: 36, height: 36, borderRadius: "50%",
    border: "1px solid rgba(0,232,162,0.08)",
  },
  emptyTitle: {
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--text-secondary)",
    letterSpacing: "0.2em",
    fontWeight: 700,
  },
  emptySubtitle: {
    fontFamily: "var(--font-display)",
    fontSize: 12,
    color: "var(--text-muted)",
    lineHeight: 1.5,
    maxWidth: 200,
  },
  legend: {
    marginTop: 16,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    alignItems: "flex-start",
    background: "var(--bg-card)",
    padding: "12px 16px",
    border: "1px solid var(--border)",
    width: "100%",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    color: "var(--text-secondary)",
    letterSpacing: "0.1em",
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },

  // ── Panel header ──
  panelHeader: {
    padding: "16px 16px 12px",
    borderBottom: "1px solid var(--border)",
    background: "var(--bg-card)",
    flexShrink: 0,
  },
  headerTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  callsignBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  callsign: {
    fontFamily: "var(--font-display)",
    fontSize: 26,
    fontWeight: 800,
    color: "var(--green)",
    letterSpacing: "0.05em",
    textShadow: "0 0 20px rgba(0,232,162,0.4)",
    lineHeight: 1,
  },
  icao: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-muted)",
    letterSpacing: "0.2em",
  },
  closeBtn: {
    background: "transparent",
    border: "1px solid var(--border)",
    color: "var(--text-muted)",
    width: 28,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    transition: "all 0.15s",
    flexShrink: 0,
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "var(--green)",
    boxShadow: "0 0 6px var(--green)",
    animation: "pulse 2s infinite",
  },
  statusText: {
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    color: "var(--green)",
    letterSpacing: "0.15em",
    fontWeight: 700,
  },
  country: {
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    color: "var(--text-muted)",
    letterSpacing: "0.1em",
    marginLeft: "auto",
  },

  // ── Content ──
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "0 0 16px",
  },

  // ── Section ──
  section: {
    padding: "14px 16px",
    borderBottom: "1px solid var(--border)",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  sectionIcon: {
    fontSize: 12,
  },
  sectionTitle: {
    fontFamily: "var(--font-mono)",
    fontSize: 9,
    color: "var(--text-muted)",
    letterSpacing: "0.2em",
    fontWeight: 700,
  },

  // ── Data rows ──
  dataGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  dataRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  dataLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 9,
    color: "var(--text-muted)",
    letterSpacing: "0.1em",
    flexShrink: 0,
  },
  dataValue: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-primary)",
    textAlign: "right",
    wordBreak: "break-all",
  },

  // ── Coordinate box ──
  coordBox: {
    marginTop: 8,
    background: "var(--bg-void)",
    border: "1px solid var(--border)",
    padding: "6px 10px",
    textAlign: "center",
  },
  coordText: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--green)",
    letterSpacing: "0.05em",
  },

  // ── Environmental ──
  estimateBadge: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "rgba(245,166,35,0.08)",
    border: "1px solid rgba(245,166,35,0.25)",
    padding: "5px 8px",
    marginBottom: 10,
  },
  estimateIcon: {
    fontSize: 10,
    color: "var(--amber)",
  },
  estimateText: {
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--amber)",
    letterSpacing: "0.1em",
    fontWeight: 700,
  },
  emissionsCard: {
    background: "var(--bg-void)",
    border: "1px solid var(--border)",
    padding: "10px 12px",
    marginBottom: 8,
  },
  emissionsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  emissionsLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 9,
    color: "var(--text-muted)",
    letterSpacing: "0.1em",
  },
  emissionsValue: {
    fontFamily: "var(--font-mono)",
    fontSize: 16,
    color: "var(--amber)",
    fontWeight: 700,
    letterSpacing: "0.05em",
  },
  barTrack: {
    height: 4,
    background: "var(--bg-dark)",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 6,
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
    transition: "width 0.6s ease-out",
  },
  emissionsSubtext: {
    fontFamily: "var(--font-mono)",
    fontSize: 9,
    color: "var(--text-muted)",
    letterSpacing: "0.05em",
  },

  // ── Comparison ──
  comparison: {
    background: "rgba(0, 232, 162, 0.04)",
    border: "1px solid rgba(0, 232, 162, 0.15)",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  comparisonLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--text-muted)",
    letterSpacing: "0.15em",
    marginBottom: 4,
  },
  comparisonValue: {
    fontFamily: "var(--font-display)",
    fontSize: 12,
    color: "var(--text-secondary)",
  },

  // ── Disclaimer ──
  disclaimer: {
    margin: "12px 16px 0",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    padding: "10px 12px",
  },
  disclaimerTitle: {
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--text-muted)",
    letterSpacing: "0.2em",
    marginBottom: 6,
  },
  disclaimerText: {
    fontFamily: "var(--font-display)",
    fontSize: 10,
    color: "var(--text-muted)",
    lineHeight: 1.6,
  },
};

export default FlightPanel;
