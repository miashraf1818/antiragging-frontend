import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4">Guardian Portal</h3>
            <p className="text-gray-400 text-sm">
              A safe and anonymous platform to report ragging incidents and create a better campus environment.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-white transition">Home</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-white transition">Login</Link></li>
              <li><Link to="/register" className="text-gray-400 hover:text-white transition">Register</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold mb-4">Support</h3>
            <p className="text-gray-400 text-sm mb-2">
              24/7 Anonymous Helpline
            </p>
            <p className="text-white font-semibold">1800-XXX-XXXX</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Guardian Portal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
