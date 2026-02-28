import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import GestureCamera from '../components/GestureCamera';

const BookAppointment = () => {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [form, setForm] = useState({ petId: '', date: '', time: '10:00 AM', priority: 'NORMAL', reason: 'General Checkup' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [gestureLog, setGestureLog] = useState([]);
  const [bookingStep, setBookingStep] = useState('pet'); // pet → date → priority → confirm

  useEffect(() => {
    axios.get('/api/pets').then(res => setPets(res.data)).catch(console.error);
  }, []);

  const handleGestureDetected = (gesture, confidence, fingers) => {
    const log = { gesture, confidence, time: new Date().toLocaleTimeString() };
    setGestureLog(prev => [log, ...prev.slice(0, 4)]);

    if (bookingStep === 'pet') {
      if (gesture === 'CAT') {
        const catPet = pets.find(p => p.type === 'CAT');
        if (catPet) { setForm(f => ({ ...f, petId: catPet._id })); setBookingStep('date'); }
      } else if (gesture === 'DOG') {
        const dogPet = pets.find(p => p.type === 'DOG');
        if (dogPet) { setForm(f => ({ ...f, petId: dogPet._id })); setBookingStep('date'); }
      }
    } else if (bookingStep === 'date') {
      if (gesture === 'TOMORROW') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setForm(f => ({ ...f, date: tomorrow.toISOString().split('T')[0] }));
        setBookingStep('priority');
      } else if (gesture === 'BOOK') {
        const today = new Date();
        setForm(f => ({ ...f, date: today.toISOString().split('T')[0] }));
        setBookingStep('priority');
      }
    } else if (bookingStep === 'priority') {
      if (gesture === 'EMERGENCY') {
        setForm(f => ({ ...f, priority: 'EMERGENCY' }));
        setBookingStep('confirm');
      } else if (gesture === 'TOMORROW') {
        setForm(f => ({ ...f, priority: 'NORMAL' }));
        setBookingStep('confirm');
      }
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post('/api/appointments', form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const STEP_INSTRUCTIONS = {
    pet: 'Show ✌️ (2 fingers) for CAT or 🤟 (3 fingers) for DOG',
    date: 'Show 🖐️ Open Palm for TOMORROW or ☝️ 1 finger for TODAY',
    priority: 'Show ✊ Fist for EMERGENCY or 🖐️ Open Palm for NORMAL',
    confirm: 'Review and confirm your booking below',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📅 Book Appointment</h1>
        <p className="text-gray-500 mt-1">Use gestures or fill form manually</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">📝 Appointment Details</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Pet *</label>
              {pets.length === 0 ? (
                <div className="text-sm text-red-500 p-3 bg-red-50 rounded-xl">No pets found. Please add a pet first.</div>
              ) : (
                <select className="w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-green-400"
                  value={form.petId} onChange={e => setForm({ ...form, petId: e.target.value })} required>
                  <option value="">-- Choose pet --</option>
                  {pets.map(pet => (
                    <option key={pet._id} value={pet._id}>
                      {pet.type === 'CAT' ? '🐱' : '🐶'} {pet.name} ({pet.type}, Age {pet.age})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input type="date" required className="w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-green-400"
                value={form.date} min={new Date().toISOString().split('T')[0]}
                onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Time</label>
              <select className="w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-green-400"
                value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}>
                {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <div className="flex gap-3">
                {['NORMAL', 'EMERGENCY'].map(p => (
                  <button type="button" key={p} onClick={() => setForm({ ...form, priority: p })}
                    className={`flex-1 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                      form.priority === p
                        ? p === 'EMERGENCY' ? 'border-red-500 bg-red-50 text-red-700' : 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 text-gray-600'
                    }`}>
                    {p === 'EMERGENCY' ? '🚨 Emergency' : '✅ Normal'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Visit</label>
              <select className="w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-green-400"
                value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
                {['General Checkup', 'Vaccination', 'Surgery', 'Dental Care', 'Grooming', 'Emergency', 'Follow-up'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {error && <div className="bg-red-50 text-red-600 rounded-xl p-3 text-sm">{error}</div>}

            {form.priority === 'EMERGENCY' && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                🚨 Emergency booking will be prioritized. A doctor will review ASAP.
              </div>
            )}

            <button type="submit" disabled={loading || !form.petId || !form.date}
              className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                form.priority === 'EMERGENCY'
                  ? 'bg-red-600 hover:bg-red-700 text-white disabled:opacity-50'
                  : 'bg-green-600 hover:bg-green-700 text-white disabled:opacity-50'
              }`}>
              {loading ? 'Booking...' : form.priority === 'EMERGENCY' ? '🚨 Book Emergency' : '📅 Book Appointment'}
            </button>
          </form>
        </div>

        {/* Gesture Camera */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800">🤚 Gesture Booking</h2>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">AI Powered</span>
          </div>

          {/* Step indicator */}
          <div className="flex gap-1 mb-4">
            {['pet', 'date', 'priority', 'confirm'].map((s, i) => (
              <div key={s} className={`flex-1 h-1.5 rounded-full ${
                s === bookingStep ? 'bg-green-500' : i < ['pet', 'date', 'priority', 'confirm'].indexOf(bookingStep) ? 'bg-green-300' : 'bg-gray-200'
              }`}></div>
            ))}
          </div>

          <div className="bg-blue-50 rounded-xl p-3 mb-4">
            <p className="text-sm font-medium text-blue-700 capitalize">Step: {bookingStep}</p>
            <p className="text-sm text-blue-600 mt-1">{STEP_INSTRUCTIONS[bookingStep]}</p>
          </div>

          <GestureCamera
            onGestureDetected={handleGestureDetected}
            activeGestures={['BOOK', 'CAT', 'DOG', 'TOMORROW', 'EMERGENCY']}
            mode="booking"
          />

          {/* Gesture log */}
          {gestureLog.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Recent Gestures:</p>
              <div className="space-y-1">
                {gestureLog.map((log, i) => (
                  <div key={i} className="flex justify-between text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg">
                    <span className="font-medium">{log.gesture}</span>
                    <span>{Math.round(log.confidence * 100)}%</span>
                    <span className="text-gray-400">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
