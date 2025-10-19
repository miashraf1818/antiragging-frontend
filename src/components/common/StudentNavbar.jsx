import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function StudentNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.clear();
    toast.success('Logged out successfully');
    navigate('/login');
  }
  
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/student/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <span className="text-xl font-bold text-white">Guardian Portal</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link to="/student/dashboard" className="text-white hover:text-gray-200 font-medium">
              Dashboard
            </Link>
            <Link to="/student/profile" className="text-white hover:text-gray-200 font-medium">
              Profile
            </Link>
            <button 
              onClick={handleLogout} 
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
