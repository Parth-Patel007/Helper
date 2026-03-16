# Authentication Endpoints

## Overview
Complete authentication system with JWT tokens for the Mobile SOS backend.

## Endpoints Created

### 1. **POST /api/auth/signup**
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "role": "both" // "victim" | "helper" | "both"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "role": "both",
      "isAvailable": false,
      "medicalInfo": {}
    }
  }
}
```

### 2. **POST /api/auth/login**
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as signup

### 3. **POST /api/auth/refresh**
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 4. **POST /api/auth/logout**
Logout and invalidate refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 5. **POST /api/auth/request-password-reset** (Placeholder)
Request password reset email.

### 6. **POST /api/auth/reset-password** (Placeholder)
Reset password with token.

### 7. **POST /api/auth/verify-email** (Placeholder)
Verify email address.

## Authentication Middleware

Protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

The middleware will:
- Extract and verify the JWT token
- Return 401 if token is missing, invalid, or expired
- Attach user info to `req.user` if valid

## Testing

### Quick Test with curl:

```bash
# 1. Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1234567890",
    "password": "password123",
    "role": "both"
  }'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# 3. Use token in protected route
curl http://localhost:3000/api/incidents \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using the test script:

```bash
cd backend
./test-auth.sh
```

## Environment Variables

Required in `.env`:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d
```

## Files Created

1. **src/api/controllers/authController.js** - All auth logic (signup, login, refresh, logout)
2. **src/api/routes/authRoutes.js** - Route definitions
3. **src/api/middlewares/auth.js** - Updated JWT verification middleware
4. **src/app.js** - Updated to register auth routes
5. **.env.example** - Environment variables template
6. **test-auth.sh** - Testing script

## Security Features

- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ JWT access tokens (1 hour expiry)
- ✅ Refresh tokens (7 day expiry)
- ✅ Token invalidation on logout
- ✅ Email enumeration protection (password reset)
- ✅ Input validation
- ✅ Error handling and logging

## Token Flow

1. User signs up/logs in → receives `token` and `refreshToken`
2. Frontend stores both tokens securely
3. Frontend includes `token` in Authorization header for API requests
4. When token expires (401 response with `expired: true`):
   - Frontend calls `/api/auth/refresh` with `refreshToken`
   - Receives new `token`
   - Retries original request with new token
5. On logout, frontend calls `/api/auth/logout` with `refreshToken`

## Next Steps

1. **Start MongoDB**: `mongosh` or Docker container
2. **Start Redis**: `redis-server` (optional for now)
3. **Start Backend**: `npm start` or `npm run dev`
4. **Test Endpoints**: Use curl, Postman, or test-auth.sh
5. **Test with Mobile App**: Run Expo app and try login/signup

## Production Considerations

⚠️ **Before deploying to production:**

1. Change `JWT_SECRET` to a strong random value
2. Use Redis for refresh token storage (not in-memory)
3. Implement rate limiting on auth endpoints
4. Enable email verification
5. Implement password reset email sending
6. Add HTTPS
7. Add session management
8. Consider using refresh token rotation
