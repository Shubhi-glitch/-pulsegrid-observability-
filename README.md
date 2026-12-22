<div align="center">

# PulseGrid

**Real-time distributed system monitoring & incident response dashboard**

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-black?style=flat&logo=socket.io&badgeColor=010101)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![tests](https://github.com/Shubhi-glitch/-pulsegrid-observability-/actions/workflows/tests.yml/badge.svg)](https://github.com/Shubhi-glitch/-pulsegrid-observability-/actions/workflows/tests.yml)

PulseGrid streams CPU metrics from three simulated services over WebSockets, shows them on live charts and an interactive 3D graph, and opens or resolves incidents as they cross an alert threshold.

[Features](#-features) · [Tech Stack](#-tech-stack) · [Architecture](#-architecture) · [Getting Started](#-getting-started) · [Roadmap](#-roadmap)

</div>

---

## 📸 Screenshots

<div align="center">

| Live Dashboard | 3D Network Graph |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![3D Graph](docs/screenshots/network-graph.png) |

| CPU History | Incident Alerts |
|---|---|
| ![CPU History](docs/screenshots/cpu-history.png) | ![Incidents](docs/screenshots/incidents.png) |

</div>

---

## 📖 Overview

Modern engineering teams manage hundreds of interdependent microservices — when one degrades, engineers need to know **immediately**, and **exactly where**. PulseGrid is a self-built exploration of that problem: a lightweight observability platform simulating a distributed system, complete with live telemetry, threshold-based alerting, and automated incident lifecycle management.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Live Dashboard** | Real-time service health overview, streamed via WebSockets |
| **CPU History Charts** | Historical CPU trend lines per service with the alert threshold marked |
| **3D Network Graph** | Interactive, draggable / rotatable / zoomable visualization — node color reflects live health status |
| **Automated Incident Detection** | Alerts auto-generate when a service crosses a defined threshold, and auto-resolve on recovery |
| **Incident Timeline** | Full chronological history of alerts and resolutions |
| **Adjustable Rules** | Alert threshold (50–95%) and sampling interval (1–10 s), applied live to every connected dashboard |
| **Authentication** | JWT login, bcrypt password hashing, protected routes and sockets |
| **Connection Resilience** | Live WebSocket connection indicator with automatic reconnection handling |

---

## 🛠 Tech Stack

**Frontend**
`React (Vite)` · `Tailwind CSS` · `Framer Motion` · `Three.js` · `Recharts` · `Socket.io-client`

**Backend**
`Node.js` · `Express` · `MongoDB` + `Mongoose` · `Socket.io` · `JWT`

---

## 🏗 Architecture

```
┌─────────────┐      WebSocket / REST      ┌──────────────┐
│   Frontend   │ ◄─────────────────────────► │   Backend    │
│  React + Vite│                             │ Node + Express│
└─────────────┘                             └──────┬───────┘
                                                     │
                                              ┌──────▼───────┐
                                              │   MongoDB    │
                                              │  metrics /   │
                                              │  incidents / │
                                              │  users       │
                                              └──────────────┘
```

Simulated microservices continuously emit health metrics → the backend evaluates them against alert thresholds → incidents are created or resolved automatically → the frontend receives live updates over WebSockets and re-renders the dashboard and 3D graph in real time.

---

## 📁 Project Structure

```
pulsegrid/
├── backend/
│   ├── middleware/     # auth middleware
│   ├── models/         # Incident, Metric, User schemas
│   ├── routes/         # auth, metrics endpoints
│   ├── test/           # monitor and API tests
│   ├── monitor.js      # sampling and alert rules, no database code
│   ├── store.js        # MongoDB storage for the monitor
│   ├── app.js          # HTTP API
│   └── server.js       # startup and sockets
├── frontend/
│   └── src/
│       ├── components/ # CPUChart, ServiceGraph3D, ParticleBackground, ThemeToggle, UptimeBar
│       ├── context/    # ThemeContext
│       ├── hooks/      # useSocket, useServiceStats
│       ├── pages/      # Landing, Login, Dashboard, Incidents, Settings, ServiceDetail
│       └── utils/      # api.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20.19 or newer
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repository
```bash
git clone https://github.com/Shubhi-glitch/-pulsegrid-observability-.git ./pulsegrid
cd pulsegrid
```

### 2. Backend setup
```bash
cd backend
npm install
```
```bash
cp .env.example .env     # then set JWT_SECRET and ADMIN_PASSWORD
npm start
```
The admin account is created on first start. For a quick local try without a `.env`, sign in with `admin@pulsegrid.io` / `admin123`. In production the server refuses to start until the secrets are set.

### 3. Frontend setup
```bash
cd ../frontend
npm install
```
```bash
npm run dev
```

The app runs at `http://localhost:5173`.

---

### Tests
```bash
cd backend && npm test
```
They cover alert opening and resolving, the adjustable rules, password hashing and access control.

---

## 🗺 Roadmap

- [ ] Collect metrics from real services in place of the simulator
- [ ] Deploy backend (Railway) + frontend (Vercel)
- [ ] Historical analytics / uptime % view
- [ ] Multi-user team support with role-based access
- [ ] Slack / email alert notifications

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

## 👩‍💻 Author

**Shubhi Tiwari**
B.Tech Computer Science, KIIT (2026)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/shubhi-tiwari-a12028254)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white)](https://github.com/Shubhi-glitch)

</div>
