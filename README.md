# Mobile-SOS-Application

Real-time emergency SOS application with location tracking, helper matching using H3 hexagonal grid, and automatic escalation to authorities.

## 📁 Project Structure

```
Mobile-SOS-Application/
├── backend/                    # Express.js + Socket.IO server
│   ├── src/
│   │   ├── api/               # Layer 1: HTTP REST API
│   │   │   ├── routes/        # Defines endpoints (POST /api/sos)
│   │   │   ├── controllers/   # Handles Requests/Responses
│   │   │   └── middlewares/   # JWT Auth, Error handling
│   │   ├── sockets/           # Layer 2: Real-Time Engine
│   │   │   ├── events/        # Individual event listeners
│   │   │   └── socketManager.js
│   │   ├── services/          # Layer 3: Business Logic
│   │   │   ├── proximityService.js  # H3 k-ring expansion
│   │   │   ├── escalationService.js # 15-min timeout logic
│   │   │   └── firebaseService.js   # Push notifications
│   │   ├── dal/               # Layer 4: Data Access Layer
│   │   │   ├── mongoDb.js     # Permanent storage
│   │   │   └── redisDb.js     # Fast GPS coordinates
│   │   ├── models/            # Mongoose schemas
│   │   │   ├── User.js
│   │   │   └── Incident.js
│   │   ├── config/            # Configuration files
│   │   ├── utils/             # Haversine, logger
│   │   ├── app.js             # Express setup
│   │   └── server.js          # Main entry point
│   ├── package.json
│   ├── .env
│   └── .gitignore
│
└── mobile-app/                # Expo + React Native app
    ├── app/                   # Expo Router screens
    │   ├── (tabs)/
    │   ├── index.tsx
    │   └── track.tsx          # Real-time tracking screen
    ├── src/
    │   ├── screens/
    │   │   └── HelperMapScreen.tsx
    │   └── services/
    │       └── socket.ts      # Socket.IO client
    ├── components/
    ├── assets/
    └── package.json
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

Configure `.env` file with your database connections:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/mobile-sos
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Prerequisites:**
- MongoDB running on port 27017
- Redis running on port 6379

Start the backend:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 2. Mobile App Setup

```bash
cd mobile-app
npm install
```

Start Expo:
```bash
npm start
```

Run on platform:
```bash
# iOS
npm run ios

# Android  
npm run android

# Web (limited functionality)
npm run web
```

## 🔑 Key Technologies

### Backend
- **Express.js** - HTTP REST API framework
- **Socket.IO** - Real-time bidirectional communication
- **MongoDB** - Permanent data storage (Users, Incidents)
- **Redis** - Fast volatile GPS coordinate storage
- **H3** - Uber's hexagonal spatial indexing
- **Winston** - Logging

### Mobile App
- **Expo** - React Native framework
- **React Native Maps** - Native map components
- **Socket.IO Client** - Real-time connection
- **Expo Router** - File-based routing

## 📡 API Endpoints

### Health Check
```
GET /health
```

### Create SOS Incident
```
POST /api/sos
Body: {
  userId: string,
  latitude: number,
  longitude: number,
  medicalInfo?: object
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

## 🔌 Socket.IO Events

### Client → Server
- `send_sos_location` - Victim sends location update
- `join_incident` - Helper joins incident room
- `resolve_incident` - Mark incident as resolved

### Server → Client
- `receive_sos_location` - Broadcast location to helpers
- `incident_resolved` - Notify incident resolution
- `location_ack` - Acknowledge location receipt

## ✨ Features

✅ Real-time location streaming with Socket.IO  
✅ H3 hexagonal grid proximity search  
✅ Automatic k-ring expansion (1 → 5)  
✅ Redis for fast GPS coordinate storage  
✅ MongoDB for permanent user/incident data  
✅15-minute escalation to authorities  
✅ Push notification support (Firebase ready)  
✅ Haversine distance calculation  
✅ Cross-platform mobile app (iOS, Android)  
✅ Real-time map tracking  

## 🏗️ Architecture

### 4-Layer Backend Architecture

**Layer 1: HTTP REST API**
- Routes, Controllers, Middlewares
- Handles HTTP requests/responses

**Layer 2: Real-Time Engine**
- Socket.IO event listeners
- Manages real-time rooms and broadcasts

**Layer 3: Business Logic**
- Proximity matching with H3
- Escalation timeout management
- Push notification dispatch

**Layer 4: Data Access Layer**
- MongoDB for permanent storage
- Redis for volatile GPS data

## 📝 Development Notes

- H3 Resolution 9 used (~174m hexagons)
- K-ring expansion from 1 to 5
- 15-minute escalation timeout
- Location updates stored with 1-hour TTL in Redis
- Geospatial 2dsphere indexes on collections

## 🔧 Configuration

### Backend Environment Variables

See [backend/.env](backend/.env) for configuration options:
- Database connections (MongoDB, Redis)
- Server port and environment
- JWT secrets
- H3 settings
- Timeout configurations

### Mobile App Environment Variables

Configure socket URL in mobile app:
```bash
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.50:3000
```

## 📚 Additional Documentation

- [Backend README](backend/README.md) - Detailed backend documentation
- [Mobile App README](mobile-app/README.md) - Mobile app setup guide

## 🤝 Contributing

1. Ensure MongoDB and Redis are running
2. Follow the existing code structure
3. Test both backend and mobile app thoroughly
4. Check syntax with `node -c filename.js`

## 📄 License

ISC