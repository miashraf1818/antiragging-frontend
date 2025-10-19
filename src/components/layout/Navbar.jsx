import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      sessionStorage.clear();
      toast.success('Logged out successfully');
      navigate('/');
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'student': return '/student/dashboard';
      case 'principal': return '/principal/dashboard';
      case 'squad': return '/squad/dashboard';
      case 'admin': return '/admin/dashboard';
      default: return '/';
    }
  };

  const getRoleBadge = () => {
    if (!user) return null;
    const colors = {
      student: 'bg-blue-100 text-blue-800',
      principal: 'bg-purple-100 text-purple-800',
      squad: 'bg-indigo-100 text-indigo-800',
      admin: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[user.role] || 'bg-gray-100 text-gray-800'}`}>
        {user.role.toUpperCase()}
      </span>
    );
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to={getDashboardLink()}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2"
            >
              <span className="text-2xl">🛡️</span>
              <span className="text-xl font-bold text-primary">Guardian Portal</span>
            </motion.div>
          </Link>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {getRoleBadge()}
                <span className="text-gray-700 font-medium hidden sm:block">{user.username}</span>
                <button
                  onClick={handleLogout}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    className="text-gray-700 font-medium hover:text-primary transition"
                  >
                    Login
                  </motion.button>
                </Link>
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    className="bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition"
                  >
                    Register
                  </motion.button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
