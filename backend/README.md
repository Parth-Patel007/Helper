# Mobile SOS Backend

Real-time emergency SOS backend with Socket.IO, MongoDB, Redis, and H3 geospatial indexing.

## Architecture

### Layer 1: HTTP REST API
- **Routes** (`src/api/routes/`) - Defines endpoints (e.g., POST /api/sos)
- **Controllers** (`src/api/controllers/`) - Handles Requests/Responses
- **Middlewares** (`src/api/middlewares/`) - JWT Auth, Error handling

### Layer 2: Real-Time Engine (Socket.IO)
- **Events** (`src/sockets/events/`) - Individual event listeners (locationUpdate)
- **Socket Manager** (`src/sockets/socketManager.js`) - Initializes Socket.IO instance

### Layer 3: Business Logic
- **Proximity Service** (`src/services/proximityService.js`) - H3 k-ring expansion logic
- **Escalation Service** (`src/services/escalationService.js`) - 15-min / 0-helper timeout
- **Firebase Service** (`src/services/firebaseService.js`) - Push notifications

### Layer 4: Data Access Layer
- **MongoDB** (`src/dal/mongoDb.js`) - Permanent User/Incident data
- **Redis** (`src/dal/redisDb.js`) - Fast volatile GPS coordinates

### Supporting Components
- **Models** (`src/models/`) - Mongoose schema definitions
- **Config** (`src/config/`) - Database connections, environment variables
- **Utils** (`src/utils/`) - Haversine distance calculation, logger

## Installation

```bash
cd backend
npm install express mongoose ioredis socket.io h3-js dotenv cors winston
```

## Configuration

1. Copy `.env` file and configure your settings:
   - MongoDB URI
   - Redis connection
   - JWT secret
   - Port settings

2. Ensure MongoDB and Redis are running:

```bash
# MongoDB (default port 27017)
mongod

# Redis (default port 6379)
redis-server
```

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## API Endpoints

### Health Check
```
GET /health
```

### Create SOS
```
POST /api/sos
Body: {
  userId: string,
  latitude: number,
  longitude: number,
  medicalInfo: object
}
```

### Get SOS by ID
```
GET /api/sos/:id
```

### Get All Active SOS
```
GET /api/sos
```

## Socket.IO Events

### Client → Server
- `send_sos_location` - Victim sends location update
- `join_incident` - Helper joins incident room
- `resolve_incident` - Mark incident as resolved

### Server → Client
- `receive_sos_location` - Broadcast location to helpers
- `incident_resolved` - Notify incident resolution
- `location_ack` - Acknowledge location receipt

## Features

✅ Real-time location streaming with Socket.IO  
✅ H3 hexagonal grid for proximity search  
✅ Automatic k-ring expansion (1 → 5)  
✅ Redis for fast GPS coordinate storage  
✅ MongoDB for permanent user/incident data  
✅ Escalation to authorities after 15 min timeout  
✅ Push notification support (Firebase)  
✅ Haversine distance calculation  
✅ Graceful shutdown handling  

## Project Structure

```
backend/
├── src/
│   ├── api/
│   │   ├── routes/
│   │   ├── controllers/
│   │   └── middlewares/
│   ├── sockets/
│   │   ├── events/
│   │   └── socketManager.js
│   ├── services/
│   │   ├── proximityService.js
│   │   ├── escalationService.js
│   │   └── firebaseService.js
│   ├── dal/
│   │   ├── mongoDb.js
│   │   └── redisDb.js
│   ├── models/
│   │   ├── User.js
│   │   └── Incident.js
│   ├── config/
│   │   ├── database.js
│   │   ├── redisClient.js
│   │   └── env.js
│   ├── utils/
│   │   ├── haversine.js
│   │   └── logger.js
│   ├── app.js
│   └── server.js
├── package.json
├── .env
└── .gitignore
```

## Technologies

- **Express.js** - HTTP REST API framework
- **Socket.IO** - Real-time bidirectional communication
- **MongoDB** - Document database for permanent storage
- **Redis** - In-memory store for fast GPS coordinates
- **H3** - Uber's hexagonal hierarchical spatial index
- **Winston** - Logging
- **Mongoose** - MongoDB ODM

## Development Notes

- H3 Resolution 9 used (~174m hexagons)
- K-ring expansion from 1 to 5
- 15-minute escalation timeout
- Location updates stored with 1-hour TTL in Redis
- Geospatial 2dsphere indexes on User and Incident collections
