/**
 * App.jsx — Root component
 * Manages global state: selected flight, flight list, loading/error status.
 * Renders the two-column layout: Map (left) + FlightPanel (right).
 */

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./index.css";
import MapView from "./components/MapView";
import FlightPanel from "./components/FlightPanel";
import Header from "./components/Header";

// How often to refresh flight data (milliseconds)
// 15s matches our backend cache TTL — no point refreshing faster
const REFRESH_INTERVAL_MS = 15000;

function App() {
  // ── State ────────────────────────────────────────────────────────────────────
  const [flights, setFlights] = useState([]);          // All fetched flights
  const [selectedFlight, setSelectedFlight] = useState(null); // Clicked aircraft
  const [loading, setLoading] = useState(true);        // Initial load spinner
  const [error, setError] = useState(null);            // API error message
  const [lastUpdated, setLastUpdated] = useState(null);// Timestamp of last fetch
  const [flightCount, setFlightCount] = useState(0);   // Total aircraft shown

  // ── Fetch flights from backend ────────────────────────────────────────────────
  const fetchFlights = useCallback(async () => {
    try {
      const response = await axios.get("/api/flights");
      setFlights(response.data.flights);
      setFlightCount(response.data.count);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error("Failed to fetch flights:", err);
      setError(
        err.response?.data?.error ||
        "Cannot connect to backend. Make sure the server is running on port 3001."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Initial fetch + polling ───────────────────────────────────────────────────
  useEffect(() => {
    fetchFlights();
    const interval = setInterval(fetchFlights, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval); // Cleanup on unmount
  }, [fetchFlights]);

  // ── Handle aircraft selection ────────────────────────────────────────────────
  const handleSelectFlight = (flight) => {
    setSelectedFlight(flight);
  };

  const handleClosePanel = () => {
    setSelectedFlight(null);
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div style={styles.app}>
      {/* Top navigation bar */}
      <Header
        flightCount={flightCount}
        lastUpdated={lastUpdated}
        loading={loading}
      />

      {/* Main content: Map + Side Panel */}
      <div style={styles.main}>
        {/* Left: Interactive map */}
        <div style={styles.mapContainer}>
          {loading && flights.length === 0 ? (
            <LoadingScreen />
          ) : error && flights.length === 0 ? (
            <ErrorScreen message={error} onRetry={fetchFlights} />
          ) : (
            <MapView
              flights={flights}
              selectedFlight={selectedFlight}
              onSelectFlight={handleSelectFlight}
            />
          )}
        </div>

        {/* Right: Flight info panel (appears when aircraft is selected) */}
        <FlightPanel
          flight={selectedFlight}
          onClose={handleClosePanel}
        />
      </div>
    </div>
  );
}

// ── Loading screen component ──────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div style={styles.loadingScreen}>
      <div style={styles.radarIcon}>
        {/* Animated radar sweep */}
        <div style={styles.radarRing} />
        <div style={styles.radarRing2} />
        <span style={styles.radarEmoji}>✈️</span>
      </div>
      <p style={styles.loadingText}>ACQUIRING AIRCRAFT POSITIONS...</p>
      <p style={styles.loadingSubtext}>Connecting to OpenSky Network</p>
    </div>
  );
}

// ── Error screen component ─────────────────────────────────────────────────────
function ErrorScreen({ message, onRetry }) {
  return (
    <div style={styles.loadingScreen}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
      <p style={{ ...styles.loadingText, color: "#f5a623" }}>
        CONNECTION LOST
      </p>
      <p style={styles.loadingSubtext}>{message}</p>
      <button onClick={onRetry} style={styles.retryBtn}>
        RETRY
      </button>
    </div>
  );
}

// ── Inline styles ──────────────────────────────────────────────────────────────
const styles = {
  app: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "var(--bg-void)",
    overflow: "hidden",
  },
  main: {
    display: "flex",
    flex: 1,
    overflow: "hidden",
  },
  mapContainer: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  loadingScreen: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 12,
  },
  radarIcon: {
    position: "relative",
    width: 80,
    height: 80,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  radarRing: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: "50%",
    border: "2px solid var(--green)",
    animation: "radarSweep 2s linear infinite",
    borderTopColor: "transparent",
    borderRightColor: "transparent",
  },
  radarRing2: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: "50%",
    border: "1px solid var(--green-dim)",
    opacity: 0.5,
  },
  radarEmoji: {
    fontSize: 28,
    zIndex: 1,
  },
  loadingText: {
    fontFamily: "var(--font-mono)",
    color: "var(--green)",
    fontSize: 14,
    letterSpacing: "0.15em",
    animation: "blink 1.5s ease-in-out infinite",
  },
  loadingSubtext: {
    fontFamily: "var(--font-mono)",
    color: "var(--text-muted)",
    fontSize: 11,
    letterSpacing: "0.1em",
  },
  retryBtn: {
    marginTop: 16,
    padding: "10px 28px",
    background: "transparent",
    border: "1px solid var(--amber)",
    color: "var(--amber)",
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    letterSpacing: "0.15em",
    cursor: "pointer",
    transition: "all 0.2s",
  },
};

export default App;
