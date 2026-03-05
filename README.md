# ✈️ FlightFootprint

> Real-time aviation environmental impact tracker — see live flights over Europe with estimated fuel burn and CO₂ emissions.

![FlightFootprint Preview](https://via.placeholder.com/900x500/040d14/00e8a2?text=FlightFootprint+%E2%9C%88%EF%B8%8F)

---

## 🌍 What it does

FlightFootprint is a portfolio web application that combines **real-time flight tracking** with **environmental impact estimation**. It fetches live aircraft positions from the [OpenSky Network](https://opensky-network.org/) and overlays simplified CO₂ emission estimates on each flight.

> **Goal**: Not to criticize aviation, but to provide educational, data-driven insights about aviation's environmental footprint.

---

## ✨ Features (V1 MVP)

| Feature | Description |
|---|---|
| 🗺️ Live Map | Interactive dark map with 400–800 live aircraft markers over Europe |
| ✈️ Aircraft Markers | Rotated airplane icons pointing in their real heading direction |
| 📍 Flight Panel | Click any aircraft to see callsign, country, altitude, speed, position |
| 🌍 CO₂ Estimation | Estimated fuel burn (kg) and CO₂ emissions (kg) per flight |
| 🔄 Auto-refresh | Data refreshes every 15 seconds automatically |
| ⚡ Backend Cache | Server-side caching to respect OpenSky rate limits |

---

## 🧪 Environmental Estimation Methodology

These are **simplified estimates for educational purposes**:

```
Average fuel burn:  2,500 kg/hour (typical short/medium-haul)
Flight duration:    Estimated from current altitude (proxy heuristic)
CO₂ factor:        1 kg fuel → 3.16 kg CO₂
```

Real emissions depend on: aircraft type, load factor, weather, route efficiency, and more.

---

## 🏗️ Project Structure

```
flightfootprint/
├── backend/
│   ├── server.js          # Express server + OpenSky fetcher + CO₂ logic
│   ├── package.json
│   └── .env.example       # Environment variables template
│
├── frontend/
│   ├── public/
│   │   └── index.html     # HTML shell (imports Leaflet CSS + Google Fonts)
│   └── src/
│       ├── index.js        # React entry point
│       ├── index.css       # Global styles (dark ATC aesthetic)
│       ├── App.jsx         # Root component — state management, polling
│       └── components/
│           ├── Header.jsx      # Top nav bar with live stats
│           ├── MapView.jsx     # Leaflet map + aircraft markers
│           └── FlightPanel.jsx # Right side panel with flight details
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v16+ ([download](https://nodejs.org/))
- **npm** v8+

### 1. Clone or download this project

```bash
git clone <your-repo-url>
cd flightfootprint
```

### 2. Start the Backend

```bash
cd backend

# Install dependencies
npm install

# (Optional) Set up credentials for higher rate limits
cp .env.example .env
# Edit .env with your OpenSky username/password if you have one

# Start the server
npm start
```

The backend will start at **http://localhost:3001**

You can verify it's working:
```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/flights
```

### 3. Start the Frontend

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start the React app
npm start
```

The app will open at **http://localhost:3000** 🎉

---

## 🔧 Configuration

### Backend `.env` options

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Backend server port |
| `OPENSKY_USER` | _(empty)_ | OpenSky username (optional, for higher rate limits) |
| `OPENSKY_PASS` | _(empty)_ | OpenSky password (optional) |

### Rate Limits

| Mode | Rate Limit |
|---|---|
| Anonymous | 1 request / 10 seconds |
| Authenticated | 1 request / 5 seconds |

The backend caches responses for 15 seconds, so the frontend can refresh more aggressively without hitting limits.

---

## 🗺️ Data Source

Flight data is sourced from the **[OpenSky Network](https://opensky-network.org/)** — a free, community-driven ADS-B flight tracking network.

- **API Endpoint used**: `GET /api/states/all` with a European bounding box
- **Data fields**: ICAO24 address, callsign, country, lat/lon, altitude, velocity, heading

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Map | Leaflet.js + React-Leaflet |
| Map Tiles | CartoDB Dark (free, no API key) |
| HTTP Client | Axios |
| Backend | Node.js + Express |
| Flight Data | OpenSky Network REST API |
| Fonts | Oxanium + Space Mono (Google Fonts) |

---

## 📡 API Endpoints (Backend)

### `GET /api/flights`
Returns all airborne aircraft over Europe with position + emissions data.

```json
{
  "success": true,
  "count": 423,
  "timestamp": "2024-01-15T14:30:00Z",
  "flights": [
    {
      "icao24": "3c6444",
      "callsign": "DLH123",
      "originCountry": "Germany",
      "latitude": 50.123,
      "longitude": 10.456,
      "baroAltitude": 10668,
      "velocity": 245.3,
      "trueTrack": 270.5,
      "verticalRate": 0.1,
      "onGround": false,
      "emissions": {
        "fuelBurnKg": 3821,
        "co2Kg": 12074,
        "estimatedFlightHours": 1.5
      }
    }
  ]
}
```

### `GET /api/health`
Simple health check.

---

## 🔮 Possible V2 Features

- [ ] Aircraft type lookup (ICAO database) for better emission estimates
- [ ] Route tracing (draw the flight path on the map)
- [ ] Search/filter by callsign or country
- [ ] Historical data comparison
- [ ] Per-passenger emissions (if load factor data available)
- [ ] Heatmap overlay of total emissions by region
- [ ] Mobile-responsive layout

---

## 📄 License

MIT — free to use, fork, and modify for personal and portfolio purposes.

---

## 🙏 Credits

- **[OpenSky Network](https://opensky-network.org/)** — free real-time flight data
- **[Leaflet.js](https://leafletjs.com/)** — open-source mapping
- **[CartoDB](https://carto.com/)** — dark map tiles
- CO₂ estimation based on [ICAO Carbon Emissions Calculator Methodology](https://www.icao.int/environmental-protection/CarbonOffset/Pages/default.aspx)
