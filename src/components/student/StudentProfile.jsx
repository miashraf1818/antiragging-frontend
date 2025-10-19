import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';
import axiosInstance from '../../api/axiosInstance';
import StudentNavbar from '../common/StudentNavbar';

export default function StudentProfile() {
  const [user, setUser] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    college: '',
    branch: '',
    roll_number: ''
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
    fetchColleges();
  }, []);

  useEffect(() => {
    if (formData.college) {
      fetchBranches(formData.college);
    }
  }, [formData.college]);

  const fetchUserData = async () => {
    try {
      // ✅ Changed from localStorage to sessionStorage
      const token = sessionStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const decoded = jwtDecode(token);
      const response = await axiosInstance.get(`users/${decoded.user_id}/`);
      const userData = response.data;
      
      setUser(userData);
      setFormData({
        email: userData.email || '',
        phone: userData.phone || '',
        college: userData.college || '',
        branch: userData.branch || '',
        roll_number: userData.roll_number || ''
      });
    } catch (error) {
      console.error('Profile fetch error:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        // ✅ Changed to sessionStorage
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('refresh_token');
        sessionStorage.clear();
        navigate('/login');
      } else if (error.response?.status === 403) {
        toast.error('Permission denied. Please contact administrator.');
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchColleges = async () => {
    try {
      const response = await axiosInstance.get('colleges/');
      setColleges(response.data);
    } catch (error) {
      console.error('Failed to load colleges');
    }
  };

  const fetchBranches = async (collegeId) => {
    try {
      const response = await axiosInstance.get(`branches/?college=${collegeId}`);
      setBranches(response.data);
    } catch (error) {
      console.error('Failed to load branches');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // ✅ Changed to sessionStorage
      const token = sessionStorage.getItem('token');
      const decoded = jwtDecode(token);
      
      await axiosInstance.patch(`users/${decoded.user_id}/`, formData);
      toast.success('Profile updated successfully!');
      setEditMode(false);
      fetchUserData();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load profile</p>
          <Link to="/student/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Use StudentNavbar Component */}
      <StudentNavbar />

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">My Profile</h2>
              <p className="text-gray-600">Manage your account information</p>
            </div>
            {!editMode && (
              <button onClick={() => setEditMode(true)} className="btn-primary">
                Edit Profile
              </button>
            )}
          </div>

          {/* Account Status Warning */}
          {!user.is_active && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-semibold">⚠️ Account Inactive</p>
              <p className="text-red-700 text-sm">Please contact administrator to activate your account.</p>
            </div>
          )}

          {/* Profile Info */}
          {!editMode ? (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Username</p>
                  <p className="font-semibold text-gray-900">{user.username}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Email</p>
                  <p className="font-semibold text-gray-900">{user.email || 'Not set'}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Phone</p>
                  <p className="font-semibold text-gray-900">{user.phone || 'Not set'}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Roll Number</p>
                  <p className="font-semibold text-gray-900">{user.roll_number || 'Not set'}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">College</p>
                  <p className="font-semibold text-gray-900">
                    {colleges.find(c => c.id === user.college)?.name || 'Not set'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Branch</p>
                  <p className="font-semibold text-gray-900">
                    {branches.find(b => b.id === user.branch)?.name || 'Not set'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Role</p>
                  <p className="font-semibold text-gray-900 capitalize">{user.role}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Account Status</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            // Edit Form
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College
                  </label>
                  <select
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">Select College</option>
                    {colleges.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Branch
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="input-field"
                    disabled={!formData.college}
                  >
                    <option value="">Select Branch</option>
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    name="roll_number"
                    value={formData.roll_number}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">
                  Save Changes
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditMode(false)} 
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
