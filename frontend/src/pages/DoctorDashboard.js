import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import io from 'socket.io-client';

const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');

export default function DoctorDashboard() {
  const { token, user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState({});
  const [notes, setNotes] = useState({});
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const fetchAppointments = async () => {
    const res = await axios.get('/api/doctor/appointments', authHeaders);
    setAppointments(res.data);
  };

  useEffect(() => {
    fetchAppointments();
    socket.on('new_appointment', fetchAppointments);
    return () => socket.off('new_appointment');
  }, []);

  const updateStatus = async (id, status) => {
    setLoading(prev => ({...prev, [id]: true}));
    try {
      await axios.put(`/api/doctor/appointments/${id}`, { status, notes: notes[id] || '' }, authHeaders);
      fetchAppointments();
    } catch (err) {
      alert('Error updating status');
    } finally {
      setLoading(prev => ({...prev, [id]: false}));
    }
  };

  const filtered = appointments.filter(a => filter === 'ALL' || a.status === filter ||
    (filter === 'EMERGENCY' && a.priority === 'EMERGENCY'));

  const statusCount = (s) => appointments.filter(a => s === 'EMERGENCY' ? a.priority === 'EMERGENCY' : a.status === s).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Doctor Dashboard 🩺</h1>
        <p className="text-blue-100">Dr. {user.name} — Manage patient appointments</p>
        <div className="flex gap-3 mt-4 text-sm flex-wrap">
          <span className="bg-white/20 px-3 py-1 rounded-full">{statusCount('PENDING')} Pending</span>
          <span className="bg-green-400/40 px-3 py-1 rounded-full">{statusCount('APPROVED')} Approved</span>
          <span className="bg-red-400/40 px-3 py-1 rounded-full">{statusCount('EMERGENCY')} Emergency</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'EMERGENCY'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition
              ${filter === f ? (f === 'EMERGENCY' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white') :
                'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {f === 'EMERGENCY' ? '🚨' : ''} {f} {f !== 'ALL' && `(${statusCount(f)})`}
          </button>
        ))}
      </div>

      {/* Appointment Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 shadow-sm">
            <div className="text-5xl mb-3">📋</div>
            <p>No appointments in this category</p>
          </div>
        ) : filtered.map(a => (
          <div key={a._id} className={`bg-white rounded-2xl shadow-sm border-2 p-5
            ${a.priority === 'EMERGENCY' ? 'border-red-300 bg-red-50/30' : 'border-gray-100'}`}>
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl
                  ${a.priority === 'EMERGENCY' ? 'bg-red-100' : 'bg-blue-50'}`}>
                  {a.petId?.type === 'CAT' ? '🐱' : '🐶'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{a.petId?.name}</p>
                    <span className="text-xs text-gray-500">({a.petId?.type}, Age: {a.petId?.age})</span>
                    {a.priority === 'EMERGENCY' && (
                      <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-medium animate-pulse">🚨 EMERGENCY</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Owner: {a.userId?.name} ({a.userId?.email})</p>
                  <p className="text-sm text-gray-500">📅 {a.date}</p>
                  <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full
                    ${a.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                      a.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {a.status}
                  </span>
                </div>
              </div>

              {a.status === 'PENDING' && (
                <div className="flex flex-col gap-2 min-w-[200px]">
                  <input
                    value={notes[a._id] || ''}
                    onChange={e => setNotes(p => ({...p, [a._id]: e.target.value}))}
                    className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs"
                    placeholder="Add notes (optional)"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => updateStatus(a._id, 'APPROVED')} disabled={loading[a._id]}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                      ✅ Approve
                    </button>
                    <button onClick={() => updateStatus(a._id, 'REJECTED')} disabled={loading[a._id]}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                      ❌ Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
