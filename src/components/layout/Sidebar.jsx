import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Sidebar({ userRole }) {
  const location = useLocation();

  const getMenuItems = () => {
    switch (userRole) {
      case 'student':
        return [
          { path: '/student/dashboard', icon: '📊', label: 'Dashboard' },
          { path: '/student/submit-complaint', icon: '📝', label: 'Submit Complaint' }
        ];
      case 'principal':
        return [
          { path: '/principal/dashboard', icon: '📊', label: 'Dashboard' }
        ];
      case 'squad':
        return [
          { path: '/squad/dashboard', icon: '📊', label: 'Dashboard' }
        ];
      case 'admin':
        return [
          { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' }
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside className="w-64 bg-white shadow-lg h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Menu</h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`flex items-center gap-3 p-3 rounded-lg transition ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
