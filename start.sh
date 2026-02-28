#!/bin/bash
echo "🐾 Starting PawSign - Sign Language Pet Healthcare System"
echo "========================================================="

# Start Backend
echo "📦 Starting Backend (Node.js)..."
cd backend && npm install --silent && node server.js &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

# Start AI Service
echo "🤖 Starting AI Service (Python Flask)..."
cd ../ai-service && python app.py &
AI_PID=$!
echo "✅ AI Service started (PID: $AI_PID)"

# Start Frontend
echo "⚛️  Starting Frontend (React)..."
cd ../frontend && npm install --silent && npm start &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

echo ""
echo "🚀 All services running!"
echo "   Frontend:   http://localhost:3000"
echo "   Backend:    http://localhost:5000"
echo "   AI Service: http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop all services"
wait
