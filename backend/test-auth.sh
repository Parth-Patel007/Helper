#!/bin/bash
# Quick test script for authentication endpoints

BASE_URL="http://localhost:3000"

echo "=================================="
echo "  AUTH ENDPOINTS TEST SCRIPT"
echo "=================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo "Make sure the server is running (npm start)"
echo ""
read -p "Press Enter to start testing..."

echo ""
echo "1. Testing Health Check..."
curl -s "${BASE_URL}/health" | jq . || echo "Health check failed"

echo ""
echo ""
echo "2. Testing Signup..."
SIGNUP_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1234567890",
    "password": "password123",
    "role": "both"
  }')

echo "$SIGNUP_RESPONSE" | jq .

# Extract token from signup
TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.data.token // empty')
REFRESH_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.data.refreshToken // empty')

if [ -n "$TOKEN" ]; then
  echo -e "${GREEN}✅ Signup successful${NC}"
  echo "Token: $TOKEN"
else
  echo -e "${RED}❌ Signup failed${NC}"
fi

echo ""
echo ""
echo "3. Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

echo "$LOGIN_RESPONSE" | jq .

# Extract token from login
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -n "$TOKEN" ]; then
  echo -e "${GREEN}✅ Login successful${NC}"
else
  echo -e "${RED}❌ Login failed${NC}"
fi

echo ""
echo ""
echo "4. Testing Refresh Token..."
if [ -n "$REFRESH_TOKEN" ]; then
  REFRESH_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/refresh" \
    -H "Content-Type: application/json" \
    -d "{
      \"refreshToken\": \"$REFRESH_TOKEN\"
    }")
  
  echo "$REFRESH_RESPONSE" | jq .
  
  NEW_TOKEN=$(echo "$REFRESH_RESPONSE" | jq -r '.data.token // empty')
  if [ -n "$NEW_TOKEN" ]; then
    echo -e "${GREEN}✅ Token refresh successful${NC}"
  else
    echo -e "${RED}❌ Token refresh failed${NC}"
  fi
else
  echo "No refresh token available"
fi

echo ""
echo ""
echo "5. Testing Protected Endpoint (requires auth)..."
# This will test the authenticate middleware
echo "Testing without token (should fail):"
curl -s "${BASE_URL}/api/incidents" | jq .

echo ""
echo "Testing with token (should succeed):"
if [ -n "$TOKEN" ]; then
  curl -s -H "Authorization: Bearer $TOKEN" "${BASE_URL}/api/incidents" | jq .
fi

echo ""
echo ""
echo "6. Testing Logout..."
if [ -n "$REFRESH_TOKEN" ]; then
  LOGOUT_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/logout" \
    -H "Content-Type: application/json" \
    -d "{
      \"refreshToken\": \"$REFRESH_TOKEN\"
    }")
  
  echo "$LOGOUT_RESPONSE" | jq .
  
  SUCCESS=$(echo "$LOGOUT_RESPONSE" | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    echo -e "${GREEN}✅ Logout successful${NC}"
  else
    echo -e "${RED}❌ Logout failed${NC}"
  fi
fi

echo ""
echo "=================================="
echo "  TESTING COMPLETE"
echo "=================================="
