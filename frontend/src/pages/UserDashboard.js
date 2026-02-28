import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import GestureCamera from '../components/GestureCamera';
import io from 'socket.io-client';

const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');

export default function UserDashboard() {
  const { user, token } = useAuth();
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [petForm, setPetForm] = useState({ name: '', age: '', type: 'CAT', breed: '' });
  const [bookingForm, setBookingForm] = useState({ petId: '', date: '', priority: 'NORMAL' });
  const [gestureBuffer, setGestureBuffer] = useState([]);
  const [addPetStep, setAddPetStep] = useState(0); // 0=type, 1=name, 2=age
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const fetchPets = async () => {
    const res = await axios.get('/api/pets', authHeaders);
    setPets(res.data);
  };

  const fetchAppointments = async () => {
    const res = await axios.get('/api/appointments', authHeaders);
    setAppointments(res.data);
  };

  useEffect(() => {
    fetchPets();
    fetchAppointments();
    socket.emit('join_room', user.id);
    socket.on('appointment_updated', (appt) => {
      setAppointments(prev => prev.map(a => a._id === appt._id ? appt : a));
      setMsg(`🔔 Appointment ${appt.status} by doctor!`);
    });
    return () => socket.off('appointment_updated');
  }, []);

  const handleGestureForPet = useCallback((data) => {
    if (data.type === 'gesture') {
      const g = data.gesture;
      if (addPetStep === 0) {
        if (g === 'CAT') { setPetForm(p => ({...p, type: 'CAT'})); setMsg('✅ Pet type: CAT'); }
        if (g === 'DOG') { setPetForm(p => ({...p, type: 'DOG'})); setMsg('✅ Pet type: DOG'); }
      } else if (addPetStep === 2) {
        const fingerMap = { BOOK: 1, CAT: 2, DOG: 3, TOMORROW: 5, EMERGENCY: 0 };
        const age = fingerMap[g];
        if (age !== undefined) { setPetForm(p => ({...p, age: age.toString()})); setMsg(`✅ Pet age: ${age}`); }
      }
    } else if (data.type === 'letter' && addPetStep === 1) {
      setPetForm(p => ({...p, name: p.name + data.letter}));
    }
  }, [addPetStep]);

  const handleGestureForBooking = useCallback((data) => {
    if (data.type !== 'gesture') return;
    const g = data.gesture;
    if (g === 'EMERGENCY') { setBookingForm(p => ({...p, priority: 'EMERGENCY'})); setMsg('🚨 Priority: EMERGENCY'); }
    if (g === 'TOMORROW') {
      const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
      setBookingForm(p => ({...p, date: tomorrow.toISOString().split('T')[0]}));
      setMsg('📅 Date set to tomorrow');
    }
    if (g === 'CAT' || g === 'DOG') {
      const matchedPet = pets.find(p => p.type === g);
      if (matchedPet) { setBookingForm(p => ({...p, petId: matchedPet._id})); setMsg(`🐾 Pet selected: ${matchedPet.name}`); }
    }
  }, [pets]);

  const submitPet = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/pets', petForm, authHeaders);
      setMsg('✅ Pet added successfully!');
      setPetForm({ name: '', age: '', type: 'CAT', breed: '' });
      setAddPetStep(0);
      fetchPets();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error adding pet'));
    } finally { setLoading(false); }
  };

  const submitBooking = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/appointments', bookingForm, authHeaders);
      setMsg('✅ Appointment booked!');
      setBookingForm({ petId: '', date: '', priority: 'NORMAL' });
      fetchAppointments();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Booking failed'));
    } finally { setLoading(false); }
  };

  const statusColor = (s) => s === 'APPROVED' ? 'bg-green-100 text-green-700' :
    s === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700';

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Welcome, {user.name}! 🐾</h1>
        <p className="text-green-100 text-sm">Use hand gestures to add pets and book appointments</p>
        <div className="flex gap-4 mt-4 text-sm">
          <span className="bg-white/20 px-3 py-1 rounded-full">{pets.length} Pets</span>
          <span className="bg-white/20 px-3 py-1 rounded-full">{appointments.length} Bookings</span>
        </div>
      </div>

      {/* Notification */}
      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 p-3 rounded-xl mb-4 flex justify-between items-center text-sm">
          {msg}
          <button onClick={() => setMsg('')} className="text-blue-400 hover:text-blue-600">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {['home', 'addPet', 'booking', 'appointments'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition
              ${activeTab === tab ? 'bg-green-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
            {tab === 'home' ? '🏠 Home' : tab === 'addPet' ? '➕ Add Pet' : tab === 'booking' ? '📅 Book Appointment' : '📋 My Appointments'}
          </button>
        ))}
      </div>

      {/* HOME TAB */}
      {activeTab === 'home' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4">🐾 My Pets</h2>
            {pets.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <div className="text-4xl mb-2">🐶</div>
                <p>No pets yet. Add your first pet!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pets.map(pet => (
                  <div key={pet._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <span className="text-2xl">{pet.type === 'CAT' ? '🐱' : '🐶'}</span>
                    <div>
                      <p className="font-medium">{pet.name}</p>
                      <p className="text-xs text-gray-500">{pet.type} • Age: {pet.age}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4">📋 Recent Appointments</h2>
            {appointments.slice(0, 4).map(a => (
              <div key={a._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl mb-2">
                <div>
                  <p className="font-medium text-sm">{a.petId?.name}</p>
                  <p className="text-xs text-gray-500">{a.date}</p>
                </div>
                <div className="flex gap-2">
                  {a.priority === 'EMERGENCY' && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">🚨</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(a.status)}`}>{a.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD PET TAB */}
      {activeTab === 'addPet' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4">➕ Add Pet via Gestures</h2>

            {/* Step indicator */}
            <div className="flex gap-2 mb-6">
              {['Pet Type', 'Pet Name', 'Pet Age'].map((s, i) => (
                <div key={i} className={`flex-1 text-center py-2 rounded-xl text-xs font-medium
                  ${addPetStep === i ? 'bg-green-500 text-white' :
                    addPetStep > i ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {i + 1}. {s}
                </div>
              ))}
            </div>

            {addPetStep === 0 && <p className="text-sm text-blue-600 bg-blue-50 p-3 rounded-xl mb-4">✌️ Show 2 fingers for CAT | 🤟 3 fingers for DOG</p>}
            {addPetStep === 1 && <p className="text-sm text-blue-600 bg-blue-50 p-3 rounded-xl mb-4">✍️ Show ASL letters to spell pet name. Each detected letter is added.</p>}
            {addPetStep === 2 && <p className="text-sm text-blue-600 bg-blue-50 p-3 rounded-xl mb-4">☝️ Show finger count for age (1-5 fingers)</p>}

            <form onSubmit={submitPet} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Pet Name</label>
                <input value={petForm.name} onChange={e => setPetForm({...petForm, name: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1" placeholder="Auto-filled by gesture or type here" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Age</label>
                <input type="number" value={petForm.age} onChange={e => setPetForm({...petForm, age: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1" placeholder="In years" required min="0" max="20" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Type</label>
                <select value={petForm.type} onChange={e => setPetForm({...petForm, type: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1">
                  <option value="CAT">🐱 Cat</option>
                  <option value="DOG">🐶 Dog</option>
                  <option value="OTHER">🐾 Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Breed (optional)</label>
                <input value={petForm.breed} onChange={e => setPetForm({...petForm, breed: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1" placeholder="e.g. Golden Retriever" />
              </div>
              <div className="flex gap-2 pt-2">
                {addPetStep < 2 && (
                  <button type="button" onClick={() => setAddPetStep(s => s + 1)}
                    className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl text-sm font-medium">
                    Next Step →
                  </button>
                )}
                <button type="submit" disabled={loading}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-60">
                  {loading ? 'Adding...' : '✅ Add Pet'}
                </button>
              </div>
            </form>
          </div>
          <GestureCamera
            onGestureDetected={handleGestureForPet}
            mode={addPetStep === 1 ? 'letter' : 'gesture'}
            label={addPetStep === 0 ? 'Show 2 fingers=CAT, 3 fingers=DOG' :
                   addPetStep === 1 ? 'Show ASL letters to spell pet name' : 'Show finger count for age'}
          />
        </div>
      )}

      {/* BOOKING TAB */}
      {activeTab === 'booking' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4">📅 Book Appointment via Gestures</h2>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-700">
              <p className="font-medium mb-1">Gesture Guide:</p>
              <p>☝️ 1 finger = BOOK | ✌️ 2 = Select CAT | 🤟 3 = Select DOG</p>
              <p>🖐️ Open palm = Date: Tomorrow | ✊ Fist = EMERGENCY</p>
            </div>

            <form onSubmit={submitBooking} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Select Pet</label>
                <select value={bookingForm.petId} onChange={e => setBookingForm({...bookingForm, petId: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1" required>
                  <option value="">Choose a pet...</option>
                  {pets.map(p => (
                    <option key={p._id} value={p._id}>{p.type === 'CAT' ? '🐱' : '🐶'} {p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Appointment Date</label>
                <input type="date" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1" required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Priority</label>
                <select value={bookingForm.priority} onChange={e => setBookingForm({...bookingForm, priority: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mt-1">
                  <option value="NORMAL">Normal</option>
                  <option value="EMERGENCY">🚨 Emergency</option>
                </select>
              </div>
              {bookingForm.priority === 'EMERGENCY' && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-xs">
                  🚨 Emergency case! Doctor will be notified immediately.
                </div>
              )}
              <button type="submit" disabled={loading}
                className={`w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-60
                  ${bookingForm.priority === 'EMERGENCY' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                {loading ? 'Booking...' : '📅 Book Appointment'}
              </button>
            </form>
          </div>
          <GestureCamera onGestureDetected={handleGestureForBooking} label="Show gestures to fill booking form automatically" />
        </div>
      )}

      {/* APPOINTMENTS TAB */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="font-bold text-lg">📋 My Appointments</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {appointments.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-5xl mb-3">📋</div>
                <p>No appointments yet</p>
              </div>
            ) : appointments.map(a => (
              <div key={a._id} className="p-4 flex flex-col sm:flex-row justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{a.petId?.type === 'CAT' ? '🐱' : '🐶'}</span>
                  <div>
                    <p className="font-medium">{a.petId?.name} <span className="text-gray-400 text-xs">({a.petId?.type})</span></p>
                    <p className="text-sm text-gray-500">📅 {a.date}</p>
                    {a.doctorId && <p className="text-xs text-blue-500">Dr. {a.doctorId?.name}</p>}
                    {a.notes && <p className="text-xs text-gray-400 mt-1">Note: {a.notes}</p>}
                  </div>
                </div>
                <div className="flex gap-2 items-start">
                  {a.priority === 'EMERGENCY' && (
                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">🚨 Emergency</span>
                  )}
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColor(a.status)}`}>
                    {a.status === 'PENDING' ? '⏳' : a.status === 'APPROVED' ? '✅' : '❌'} {a.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
