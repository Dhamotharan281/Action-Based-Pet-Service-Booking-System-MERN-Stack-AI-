import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctorStats, setDoctorStats] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    axios.get('/api/admin/stats', authHeaders).then(r => setStats(r.data));
    axios.get('/api/admin/users', authHeaders).then(r => setUsers(r.data));
    axios.get('/api/admin/appointments', authHeaders).then(r => setAppointments(r.data));
    axios.get('/api/admin/doctor-stats', authHeaders).then(r => setDoctorStats(r.data));
  }, []);

  const statCard = (label, value, color, emoji) => (
    <div className={`${color} rounded-2xl p-5`}>
      <div className="text-3xl mb-2">{emoji}</div>
      <div className="text-3xl font-bold text-gray-800">{value ?? '—'}</div>
      <div className="text-sm text-gray-600 mt-1">{label}</div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard 👨‍💼</h1>
        <p className="text-purple-100">PawSign System Overview</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['overview', 'users', 'appointments', 'doctors'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition
              ${activeTab === tab ? 'bg-purple-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {tab === 'overview' ? '📊 Overview' : tab === 'users' ? '👥 Users' :
             tab === 'appointments' ? '📋 Appointments' : '🩺 Doctors'}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stats && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {statCard('Total Users', stats.totalUsers, 'bg-blue-50', '👥')}
            {statCard('Total Pets', stats.totalPets, 'bg-green-50', '🐾')}
            {statCard('Total Bookings', stats.totalBookings, 'bg-purple-50', '📋')}
            {statCard('Emergency Cases', stats.emergencyCases, 'bg-red-50', '🚨')}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statCard('Pending', stats.pendingCases, 'bg-yellow-50', '⏳')}
            {statCard('Approved', stats.approvedCases, 'bg-green-50', '✅')}
            {statCard('Rejected', stats.rejectedCases, 'bg-red-50', '❌')}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Name', 'Email', 'Role', 'Joined'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        u.role === 'doctor' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Pet', 'Owner', 'Date', 'Priority', 'Status', 'Doctor'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.map(a => (
                <tr key={a._id} className={`hover:bg-gray-50 ${a.priority === 'EMERGENCY' ? 'bg-red-50/40' : ''}`}>
                  <td className="px-4 py-3">{a.petId?.type === 'CAT' ? '🐱' : '🐶'} {a.petId?.name}</td>
                  <td className="px-4 py-3 text-gray-500">{a.userId?.name}</td>
                  <td className="px-4 py-3">{a.date}</td>
                  <td className="px-4 py-3">
                    {a.priority === 'EMERGENCY' && <span className="text-red-500 font-medium">🚨 Emergency</span>}
                    {a.priority !== 'EMERGENCY' && <span className="text-gray-500">Normal</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs
                      ${a.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        a.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{a.doctorId?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'doctors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctorStats.map((d, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-lg">🩺</div>
                <div>
                  <p className="font-semibold">{d.doctor}</p>
                  <p className="text-xs text-gray-500">{d.specialization || 'General'}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-gray-50 rounded-xl p-2">
                  <div className="font-bold text-gray-700">{d.total}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
                <div className="bg-green-50 rounded-xl p-2">
                  <div className="font-bold text-green-600">{d.approved}</div>
                  <div className="text-xs text-gray-500">Approved</div>
                </div>
                <div className="bg-red-50 rounded-xl p-2">
                  <div className="font-bold text-red-500">{d.rejected}</div>
                  <div className="text-xs text-gray-500">Rejected</div>
                </div>
              </div>
            </div>
          ))}
          {doctorStats.length === 0 && (
            <div className="col-span-3 bg-white rounded-2xl p-12 text-center text-gray-400">
              <p>No doctor activity yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
