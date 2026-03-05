/**
 * FlightFootprint Backend
 * ========================
 * Express server that:
 * 1. Fetches live aircraft data from the OpenSky Network API
 * 2. Enriches each flight with environmental estimations (fuel burn + CO₂)
 * 3. Exposes a single clean REST endpoint for the frontend
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors()); // Allow the React frontend (localhost:3000) to call this API
app.use(express.json());

// ─── OpenSky Network Configuration ────────────────────────────────────────────
// Free tier: max 1 request per 10 seconds (anonymous), 1 per 5 sec (authenticated)
// Docs: https://openskynetwork.github.io/opensky-api/rest.html
const OPENSKY_BASE_URL = "https://opensky-network.org/api";

// Optional: set OPENSKY_USER and OPENSKY_PASS in .env for authenticated access
// (higher rate limits and access to more data)
const OPENSKY_AUTH =
  process.env.OPENSKY_USER && process.env.OPENSKY_PASS
    ? {
        username: process.env.OPENSKY_USER,
        password: process.env.OPENSKY_PASS,
      }
    : null;

// ─── CO₂ Estimation Logic ──────────────────────────────────────────────────────
/**
 * Estimate fuel consumption and CO₂ emissions for a given flight duration.
 *
 * Assumptions (V1 simplified model):
 *   - Average short/medium-haul aircraft burns ~2.5 tons of fuel per hour
 *   - 1 kg of jet fuel produces ~3.16 kg of CO₂ when combusted
 *   - We estimate flight duration based on altitude (higher = longer flight)
 *
 * These are rough approximations for educational purposes only.
 * Real values depend on aircraft type, load, route, weather, etc.
 *
 * @param {number} altitudeMeters - Current altitude in meters
 * @param {number} velocityMs - Current velocity in m/s
 * @returns {object} { fuelBurnKg, co2Kg, estimatedFlightHours }
 */
function estimateEmissions(altitudeMeters, velocityMs) {
  const FUEL_BURN_KG_PER_HOUR = 2500; // 2.5 tons/hour → 2500 kg/hour
  const CO2_PER_KG_FUEL = 3.16; // kg CO₂ per kg of fuel burned

  // Rough heuristic: estimate how long the aircraft has been flying
  // based on altitude. Cruise altitude ~10,000m ≈ ~1.5h into flight
  // This is a very rough proxy — real elapsed time isn't in OpenSky's state vector
  const altKm = (altitudeMeters || 0) / 1000;
  const estimatedFlightHours = Math.min(Math.max(altKm / 7, 0.1), 12); // clamp 6min–12h

  const fuelBurnKg = Math.round(FUEL_BURN_KG_PER_HOUR * estimatedFlightHours);
  const co2Kg = Math.round(fuelBurnKg * CO2_PER_KG_FUEL);

  return {
    fuelBurnKg,
    co2Kg,
    estimatedFlightHours: Math.round(estimatedFlightHours * 10) / 10,
  };
}

// ─── OpenSky State Vector Field Mapping ───────────────────────────────────────
// OpenSky returns arrays (state vectors), not objects. Each index maps to:
// [0]  icao24        - Unique ICAO 24-bit address (transponder code)
// [1]  callsign      - Flight callsign (e.g., "BAW123")
// [2]  origin_country
// [3]  time_position - Unix timestamp of last position update
// [4]  last_contact  - Unix timestamp of last contact
// [5]  longitude
// [6]  latitude
// [7]  baro_altitude - Barometric altitude in meters
// [8]  on_ground     - Boolean
// [9]  velocity      - Ground speed in m/s
// [10] true_track    - True track angle (0 = North, clockwise)
// [11] vertical_rate - Vertical rate in m/s
// [12] sensors       - IDs of sensors that contributed
// [13] geo_altitude  - Geometric altitude in meters
// [14] squawk        - Transponder code
// [15] spi           - Special purpose indicator
// [16] position_source - 0=ADS-B, 1=ASTERIX, 2=MLAT
function parseStateVector(state) {
  return {
    icao24: state[0],
    callsign: (state[1] || "").trim() || "N/A",
    originCountry: state[2] || "Unknown",
    longitude: state[5],
    latitude: state[6],
    baroAltitude: state[7], // meters
    onGround: state[8],
    velocity: state[9], // m/s
    trueTrack: state[10] || 0, // degrees, clockwise from North
    verticalRate: state[11], // m/s (positive = climbing)
    geoAltitude: state[13], // meters
    squawk: state[14],
  };
}

// ─── In-memory cache ──────────────────────────────────────────────────────────
// Cache the last successful API response to avoid hammering OpenSky
// and to serve fast responses to the frontend.
let cache = {
  data: null,
  timestamp: 0,
  TTL_MS: 15000, // Refresh every 15 seconds (OpenSky anonymous limit = 10s)
};

async function fetchFlights() {
  const now = Date.now();

  // Return cached data if still fresh
  if (cache.data && now - cache.timestamp < cache.TTL_MS) {
    console.log("📦 Serving from cache");
    return cache.data;
  }

  console.log("🌐 Fetching fresh data from OpenSky...");

  // Bounding box: Europe + North Africa + parts of Asia
  // lamin, lomin, lamax, lomax
  const params = {
    lamin: 30.0,
    lomin: -15.0,
    lamax: 70.0,
    lomax: 40.0,
  };

  const response = await axios.get(`${OPENSKY_BASE_URL}/states/all`, {
    params,
    auth: OPENSKY_AUTH || undefined,
    timeout: 10000,
  });

  const states = response.data?.states || [];

  // Parse, filter, and enrich each state vector
  const flights = states
    .map(parseStateVector)
    .filter(
      (f) =>
        f.latitude !== null &&
        f.longitude !== null &&
        !f.onGround && // Only show airborne aircraft
        f.baroAltitude > 500 // Filter out very low/parked aircraft
    )
    .map((f) => {
      // Add environmental estimation to each flight
      const emissions = estimateEmissions(f.baroAltitude, f.velocity);
      return { ...f, emissions };
    })
    .slice(0, 800); // Limit to 800 aircraft to keep frontend snappy

  // Update cache
  cache.data = flights;
  cache.timestamp = now;

  console.log(`✅ Fetched ${flights.length} airborne aircraft`);
  return flights;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/flights
 * Returns a list of airborne aircraft over Europe with position + emissions data.
 */
app.get("/api/flights", async (req, res) => {
  try {
    const flights = await fetchFlights();
    res.json({
      success: true,
      count: flights.length,
      timestamp: new Date().toISOString(),
      flights,
    });
  } catch (error) {
    console.error("❌ Error fetching flights:", error.message);

    // OpenSky may rate-limit anonymous users. Return cached data if available.
    if (cache.data) {
      console.log("⚠️  Returning stale cache due to API error");
      return res.json({
        success: true,
        stale: true,
        count: cache.data.length,
        timestamp: new Date().toISOString(),
        flights: cache.data,
      });
    }

    res.status(503).json({
      success: false,
      error: "Unable to fetch flight data. OpenSky API may be rate-limiting.",
      details: error.message,
    });
  }
});

/**
 * GET /api/health
 * Simple health check endpoint.
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ✈️  FlightFootprint Backend running
  ────────────────────────────────────
  Port    : http://localhost:${PORT}
  Flights : http://localhost:${PORT}/api/flights
  Health  : http://localhost:${PORT}/api/health
  Auth    : ${OPENSKY_AUTH ? "✅ Authenticated" : "⚠️  Anonymous (rate limited)"}
  `);
});
