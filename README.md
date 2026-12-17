# AutoCare – Car Wash & Vehicle Service Booking

A full-stack vehicle service booking platform with Admin, Customer, Service Center Owner, and Mechanic dashboards.

## Project Structure

```text
autocare-vehicle-service-booking/
├── client/                  # React + Vite + Tailwind CSS + Lucide React
│   └── src/
│       └── dashboards/
│           ├── admin/       # Admin dashboard
│           ├── customer/    # Customer dashboard
│           ├── owner/       # Service center owner dashboard
│           └── mechanic/    # Mechanic dashboard
└── server/                  # Node.js + Express API
    └── src/
        ├── config/          # Configuration files
        ├── controllers/     # Route controllers
        ├── middleware/      # Express middleware
        ├── models/          # Data models
        ├── routes/          # API routes
        ├── app.js           # Express app setup
        └── server.js        # Server entry point
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### 1. Backend Setup (`server`)

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The API server runs on `http://localhost:5000` by default.
Health check endpoint: `GET http://localhost:5000/api/health`

### 2. Frontend Setup (`client`)

```bash
cd client
npm install
npm run dev
```

The frontend dev server runs on `http://localhost:5173` by default.
