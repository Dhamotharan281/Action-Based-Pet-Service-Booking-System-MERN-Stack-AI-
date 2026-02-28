import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🐾</span>
            <span className="text-xl font-bold text-green-600">PawSign</span>
            <span className="text-xs text-gray-400 hidden sm:block">Sign Language Pet Care</span>
          </Link>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">
                👋 {user.name}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium
                  ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                    user.role === 'doctor' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                  {user.role}
                </span>
              </span>
              <button onClick={handleLogout}
                className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
