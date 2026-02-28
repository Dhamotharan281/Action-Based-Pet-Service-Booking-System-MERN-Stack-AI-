# 🐾 PawSign - Sign Language Pet Healthcare Booking System

A full-stack MERN + Python AI application that allows speech-impaired users to book pet healthcare appointments using hand gestures via webcam.

## 🏗️ Architecture

```
pawsign/
├── backend/          # Node.js + Express + MongoDB
├── frontend/         # React + Tailwind CSS
└── ai-service/       # Python Flask + MediaPipe + Random Forest
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (local or Atlas)

---

### 1️⃣ Start MongoDB
```bash
mongod
# OR use MongoDB Atlas (update MONGO_URI in backend/.env)
```

---

### 2️⃣ Start Backend (Node.js)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET
npm run dev
# Runs on http://localhost:5000
```

---

### 3️⃣ Start AI Service (Python)
```bash
cd ai-service
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5001
```

---

### 4️⃣ Start Frontend (React)
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## 🔑 Default Demo Accounts
Create these via /register or seed the database:
- **Admin**: admin@pawsign.com / admin123
- **Doctor**: doctor@pawsign.com / doctor123  
- **User**: user@pawsign.com / user123

---

## ✋ Gesture Guide

| Gesture | Meaning |
|---------|---------|
| ☝️ 1 finger | BOOK |
| ✌️ 2 fingers | CAT |
| 🤟 3 fingers | DOG |
| 🖐️ Open palm | TOMORROW (set date) |
| ✊ Fist | EMERGENCY priority |

---

## 🧠 AI Architecture

- **Hand Detection**: MediaPipe Hands (Google) - 21 landmark points
- **Gesture Classification**: Rule-based finger counting (no training needed)
- **Letter Recognition**: RandomForestClassifier (scikit-learn) - for pet name input
- **Frame Rate**: 1 capture per 1.5 seconds (laptop-safe, 8GB RAM)

---

## 📡 API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login

### Pets
- `GET /api/pets` - Get user's pets
- `POST /api/pets` - Add pet
- `DELETE /api/pets/:id` - Remove pet

### Appointments
- `GET /api/appointments` - User's appointments
- `POST /api/appointments` - Book appointment

### Doctor
- `GET /api/doctor/appointments` - All appointments
- `PUT /api/doctor/appointments/:id` - Update status

### Admin
- `GET /api/admin/stats` - System stats
- `GET /api/admin/users` - All users
- `GET /api/admin/appointments` - All appointments
- `GET /api/admin/doctor-stats` - Doctor performance

### AI Service
- `POST /predict-gesture` - Classify hand gesture
- `POST /predict-letter` - Predict ASL letter
- `GET /health` - Health check

---

## 🔄 Real-time Features (Socket.io)
- New appointment → notifies doctors instantly
- Doctor approves/rejects → user gets real-time notification

---

## ⚡ Performance Tips
- Python captures 1 frame per 1.5 seconds (not 30fps)
- RandomForest with only 50 trees
- MediaPipe runs on CPU (no GPU needed)
- All runs smoothly on 8GB RAM laptop

---

## 🗂️ Database Schema

**users**: _id, name, email, password, role, specialization  
**pets**: _id, userId, name, age, type, breed  
**appointments**: _id, userId, petId, doctorId, date, priority, status, notes
