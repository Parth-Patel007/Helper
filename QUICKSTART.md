# Quick Start Guide

## Prerequisites

Before running the Mobile SOS Application, ensure you have:

### Backend Requirements
1. **Node.js** (v16 or higher)
2. **MongoDB** (v5 or higher)
   - Download: https://www.mongodb.com/try/download/community
   - macOS: `brew install mongodb-community`
3. **Redis** (v6 or higher)
   - Download: https://redis.io/download
   - macOS: `brew install redis`

### Mobile App Requirements
1. **Node.js** (v16 or higher)
2. **Expo CLI**
   ```bash
   npm install -g expo-cli
   ```
3. **Expo Go** app on your phone (iOS/Android)
4. For iOS simulator: Xcode
5. For Android emulator: Android Studio

## Step-by-Step Setup

### 1️⃣ Start Database Services

**Start MongoDB:**
```bash
# macOS/Linux
mongod --dbpath ~/data/db

# Or with Homebrew (macOS)
brew services start mongodb-community
```

**Start Redis:**
```bash
# macOS/Linux
redis-server

# Or with Homebrew (macOS)
brew services start redis
```

**Verify databases are running:**
```bash
# MongoDB (should connect successfully)
mongosh

# Redis (should return PONG)
redis-cli ping
```

### 2️⃣ Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Verify .env configuration
cat .env

# Start backend server
npm run dev
```

**Expected output:**
```
🚀 Server running on port 3000
Environment: development
MongoDB: mongodb://localhost:27017/mobile-sos
Redis: localhost:6379
```

**Test backend:**
```bash
# Health check (should return status: ok)
curl http://localhost:3000/health
```

### 3️⃣ Setup Mobile App

```bash
cd mobile-app

# Install dependencies
npm install

# Start Expo dev server
npm start
```

**Expected output:**
```
Metro waiting on exp://192.168.x.x:8081
```

### 4️⃣ Run Mobile App

**Option A: Physical Device**
1. Install **Expo Go** app from App Store/Play Store
2. Scan QR code shown in terminal/browser
3. App will load on your device

**Option B: iOS Simulator**
```bash
npm run ios
```

**Option C: Android Emulator**
```bash
npm run android
```

## 🧪 Testing the Application

### Test Real-Time Location Tracking

1. **Start the backend** (must be running!)
   ```bash
   cd backend && npm run dev
   ```

2. **Open the mobile app** on your device

3. **Navigate to Track screen** (`/track`)

4. **Test Socket.IO connection:**
   - Look for "Connected" status in the app
   - Check backend logs for "Client connected"

5. **Simulate location updates:**
   You can test by sending location updates via Socket.IO client or REST API

### Test Socket.IO Events (Optional)

Using a tool like [Socket.IO Client Tool](https://amritb.github.io/socketio-client-tool/):

1. Connect to: `http://localhost:3000`
2. Emit `send_sos_location`:
   ```json
   {
     "incidentId": "test123",
     "latitude": 37.7749,
     "longitude": -122.4194,
     "userId": "user1"
   }
   ```
3. Listen for `receive_sos_location` event

## 🔧 Troubleshooting

### Backend won't start

**Problem:** "Failed to connect to MongoDB"
```bash
# Solution: Start MongoDB
brew services start mongodb-community
# Or
mongod --dbpath ~/data/db
```

**Problem:** "Redis connection error"
```bash
# Solution: Start Redis
brew services start redis
# Or
redis-server
```

### Mobile App issues

**Problem:** "Unable to resolve module socket.io-client"
```bash
# Solution: Reinstall dependencies
cd mobile-app
rm -rf node_modules package-lock.json
npm install
```

**Problem:** "Network request failed" when connecting to backend
```bash
# Solution: Update socket URL in mobile-app/src/services/socket.ts
# For Android emulator: http://10.0.2.2:3000
# For iOS simulator: http://localhost:3000
# For physical device: http://YOUR_COMPUTER_IP:3000
```

**Finding your computer's IP:**
```bash
# macOS/Linux
ifconfig | grep "inet "
# Look for something like: 192.168.1.x
```

### Socket.IO not connecting

**Check:**
1. Backend is running on port 3000
2. Socket URL is correct in `mobile-app/src/services/socket.ts`
3. Firewall allows connections on port 3000
4. For physical device: Computer and phone on same WiFi network

## 📊 Verify Everything Works

### Backend Checklist
- [ ] MongoDB running (port 27017)
- [ ] Redis running (port 6379)
- [ ] Backend server running (port 3000)
- [ ] Health check returns `{"status": "ok"}`
- [ ] No errors in server logs

### Mobile App Checklist
- [ ] Expo dev server running
- [ ] App loads without errors
- [ ] Can navigate to Track screen
- [ ] Socket status shows "Connected"
- [ ] Map renders correctly

## 🎯 Next Steps

Once everything is running:

1. **Create a test user** (via API or database)
2. **Create a test incident** (POST /api/sos)
3. **Join incident room** (via Socket.IO `join_incident` event)
4. **Send location updates** (via `send_sos_location` event)
5. **Watch real-time updates** on the mobile app map

## 📚 Additional Resources

- [Backend Documentation](backend/README.md)
- [Mobile App Documentation](mobile-app/README.md)
- [Socket.IO Documentation](https://socket.io/docs/)
- [Expo Documentation](https://docs.expo.dev/)
- [H3 Documentation](https://h3geo.org/)

## 🆘 Getting Help

If you encounter issues:

1. Check backend logs for errors
2. Check mobile app console for errors
3. Verify all prerequisites are installed
4. Ensure databases are running
5. Check network connectivity
6. Verify socket URL configuration

## 🚀 Production Deployment

For production deployment:

1. Update `.env` with production values
2. Set `NODE_ENV=production`
3. Configure proper CORS origins
4. Set strong JWT secrets
5. Use managed MongoDB (Atlas) and Redis
6. Enable SSL/TLS
7. Set up Firebase for push notifications
8. Build mobile app for production
   ```bash
   eas build --platform ios
   eas build --platform android
   ```
