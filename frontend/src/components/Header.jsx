/**
 * Header.jsx
 * Top navigation bar showing:
 * - App logo/name
 * - Live aircraft count
 * - Last update time
 * - Live/syncing indicator
 */

import React from "react";

function Header({ flightCount, lastUpdated, loading }) {
  // Format time as HH:MM:SS UTC
  const formatTime = (date) => {
    if (!date) return "--:--:--";
    return date.toUTCString().split(" ")[4] + " UTC";
  };

  return (
    <header style={styles.header}>
      {/* Logo + Brand */}
      <div style={styles.brand}>
        <span style={styles.logo}>✈</span>
        <div>
          <span style={styles.title}>Flight</span>
          <span style={styles.titleAccent}>Footprint</span>
        </div>
        <div style={styles.tagline}>ENVIRONMENTAL IMPACT TRACKER</div>
      </div>

      {/* Live stats */}
      <div style={styles.stats}>
        {/* Aircraft count */}
        <div style={styles.stat}>
          <span style={styles.statLabel}>AIRCRAFT TRACKED</span>
          <span style={styles.statValue}>{flightCount.toLocaleString()}</span>
        </div>

        <div style={styles.divider} />

        {/* Last updated */}
        <div style={styles.stat}>
          <span style={styles.statLabel}>LAST UPDATE</span>
          <span style={styles.statValue}>{formatTime(lastUpdated)}</span>
        </div>

        <div style={styles.divider} />

        {/* Live indicator */}
        <div style={styles.liveIndicator}>
          <span
            style={{
              ...styles.liveDot,
              background: loading ? "var(--amber)" : "var(--green)",
              boxShadow: loading
                ? "var(--glow-amber)"
                : "var(--glow-green)",
            }}
          />
          <span style={styles.liveText}>
            {loading ? "SYNCING" : "LIVE"}
          </span>
        </div>
      </div>

      {/* Region tag */}
      <div style={styles.region}>
        <span style={styles.regionLabel}>COVERAGE</span>
        <span style={styles.regionValue}>EUROPE / N.AFRICA</span>
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px",
    height: 56,
    background: "var(--bg-dark)",
    borderBottom: "1px solid var(--border)",
    flexShrink: 0,
    gap: 24,
    position: "relative",
    zIndex: 1000,
    // Subtle top accent line
    boxShadow: "inset 0 1px 0 rgba(0, 232, 162, 0.2)",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  logo: {
    fontSize: 22,
    color: "var(--green)",
    filter: "drop-shadow(0 0 6px var(--green))",
    lineHeight: 1,
    marginTop: -2,
  },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: 18,
    fontWeight: 700,
    color: "var(--text-primary)",
    letterSpacing: "0.05em",
  },
  titleAccent: {
    fontFamily: "var(--font-display)",
    fontSize: 18,
    fontWeight: 800,
    color: "var(--green)",
    letterSpacing: "0.05em",
  },
  tagline: {
    display: "none", // Hidden on small screens conceptually
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--text-muted)",
    letterSpacing: "0.2em",
    marginTop: 2,
    alignSelf: "flex-end",
    paddingBottom: 2,
    "@media (min-width: 600px)": { display: "block" },
  },
  stats: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    flex: 1,
    justifyContent: "center",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },
  statLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--text-muted)",
    letterSpacing: "0.15em",
  },
  statValue: {
    fontFamily: "var(--font-mono)",
    fontSize: 14,
    color: "var(--green)",
    fontWeight: 700,
    letterSpacing: "0.05em",
  },
  divider: {
    width: 1,
    height: 28,
    background: "var(--border)",
  },
  liveIndicator: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    animation: "pulse 2s infinite",
  },
  liveText: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "var(--text-secondary)",
  },
  region: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    flexShrink: 0,
    gap: 2,
  },
  regionLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    color: "var(--text-muted)",
    letterSpacing: "0.15em",
  },
  regionValue: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--amber)",
    letterSpacing: "0.1em",
    fontWeight: 700,
  },
};

export default Header;
