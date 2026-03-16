# Mobile SOS App - Frontend UI

## Implemented Screens

### 1. **SOS Dashboard** (`app/(tabs)/index.tsx`)
- **Purpose**: Main screen for victims to trigger emergency SOS
- **Features**:
  - Large red emergency button (280x280px)
  - Location permission status indicator
  - GPS tracking status display
  - Medical info summary card
  - One-tap SOS activation

### 2. **Active SOS Screen** (`app/sos/active.tsx`)
- **Purpose**: Real-time status tracking after SOS is triggered
- **Features**:
  - Elapsed time counter
  - Search status indicator ("Searching for helpers...")
  - Socket.IO integration for real-time updates
  - Assigned helpers list with distance/ETA
  - Helper status tracking (assigned → en_route → arrived)
  - Cancel SOS button
  - Call 911 button (placeholder)

### 3. **Helper Dashboard** (`app/helper/dashboard.tsx`)
- **Purpose**: Main interface for helpers to go on/off duty
- **Features**:
  - ON/OFF duty toggle switch
  - Statistics cards (helped today, total helped, avg response time)
  - Real-time connection status indicator
  - Nearby incidents feed with live updates
  - Incident cards showing:
    - Distance and direction
    - Blood type and medical allergies
    - Severity badge (high/medium/low)
    - Time since SOS triggered
  - Accept/Decline incident buttons
  - Location tracking when on duty

### 4. **Helper Navigation Map** (`app/helper/navigate.tsx`)
- **Purpose**: Guide helper to victim's location
- **Features**:
  - Real-time map with Google Maps integration
  - Victim location marker (red pin)
  - Helper's current location (blue dot)
  - Distance and ETA display
  - Auto-detect arrival (within 50m)
  - "I've Arrived" confirmation button
  - Cancel Help button
  - Socket.IO for victim location updates

### 5. **Welcome Screen** (`app/welcome.tsx`)
- **Purpose**: Landing page for new users
- **Features**:
  - App branding and logo
  - Feature highlights
  - "Get Help" button (victim signup)
  - "Be a Helper" button (helper signup)
  - Sign in link

## Technical Stack

- **Framework**: Expo ~54.0.33 with expo-router
- **Language**: TypeScript 5.9.2
- **Maps**: react-native-maps 1.20.1
- **Location**: expo-location (just installed)
- **Real-time**: socket.io-client 4.8.3

## Socket.IO Events

### Victim Events (SOS Dashboard & Active SOS)
- `join_sos` - Join incident room with location
- `cancel_sos` - Cancel active SOS request
- **Listeners**:
  - `helper_assigned` - Notified when helper accepts
  - `helper_update` - Receive helper location/status updates

### Helper Events (Helper Dashboard & Navigate)
- `helper_available` - Set helper as available with location
- `helper_unavailable` - Go off duty
- `helper_location_update` - Send real-time location
- `accept_sos` - Accept and respond to incident
- `helper_joined` - Join incident room
- `helper_arrived` - Confirm arrival at victim location
- `helper_cancelled` - Cancel helping
- **Listeners**:
  - `nearby_sos` - Receive new SOS alerts
  - `victim_location_update` - Track victim's moving location

## Installation & Setup

1. **Install dependencies**:
   ```bash
   cd mobile-app
   npm install
   ```

2. **Run on iOS**:
   ```bash
   npx expo start --ios
   ```

3. **Run on Android**:
   ```bash
   npx expo start --android
   ```

## Next Steps (Not Implemented Yet)

- [ ] Auth screens (Signup, Login)
- [ ] Settings and Profile screens
- [ ] State management (Context API or Zustand)
- [ ] Tab navigator updates for dual Helper/Victim modes
- [ ] Backend API integration
- [ ] Push notifications
- [ ] Twilio 911 integration
- [ ] PIN security system
- [ ] Buffer period countdown
- [ ] Emergency contacts management

## File Structure

```
mobile-app/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # SOS Dashboard (victim)
│   │   ├── explore.tsx         # (Default Expo screen)
│   │   └── _layout.tsx         # Tab navigator
│   ├── sos/
│   │   └── active.tsx          # Active SOS status
│   ├── helper/
│   │   ├── dashboard.tsx       # Helper on-duty interface
│   │   └── navigate.tsx        # Helper navigation map
│   ├── welcome.tsx             # Welcome/landing screen
│   ├── track.tsx               # Real-time tracking (existing)
│   └── _layout.tsx             # Root layout
├── src/
│   ├── services/
│   │   └── socket.ts           # Socket.IO client
│   └── screens/
│       └── HelperMapScreen.tsx # Helper map (existing)
└── package.json
```

## Known Issues

- Auth routes not yet created (placeholder navigation in welcome.tsx)
- Backend Socket.IO events need to be implemented on server side
- Maps require Google Maps API key configuration
- No error boundaries implemented yet
- No offline mode handling
