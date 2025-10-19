import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import StudentNavbar from '../common/StudentNavbar';

export default function ComplaintForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_anonymous: false
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axiosInstance.post('complaints/', {
        title: formData.title,
        description: formData.description,
        is_anonymous: formData.is_anonymous
      });
      
      toast.success('Complaint submitted successfully!');
      navigate('/student/dashboard');
    } catch (error) {
      toast.error('Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Use StudentNavbar Component */}
      <StudentNavbar />

      {/* Form Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h2 className="text-3xl font-bold mb-6 text-gray-900">
            Submit New Complaint
          </h2>

          {/* Info Box */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>🔒 Your Safety Matters:</strong> All complaints are handled confidentially. 
              You can choose to remain anonymous if you wish.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Complaint Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input-field"
                placeholder="Brief description of the incident"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Detailed Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input-field min-h-[200px]"
                placeholder="Please provide as much detail as possible about the incident (date, time, location, people involved, etc.)"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                The more details you provide, the better we can help.
              </p>
            </div>

            {/* Anonymous Option */}
            <div className="flex items-center p-4 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                name="is_anonymous"
                id="is_anonymous"
                checked={formData.is_anonymous}
                onChange={handleChange}
                className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
              />
              <label htmlFor="is_anonymous" className="ml-3 text-sm text-gray-700">
                <strong>Submit Anonymously</strong>
                <span className="block text-xs text-gray-500 mt-1">
                  Your identity will be completely hidden from everyone
                </span>
              </label>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/student/dashboard')}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </form>

          {/* Guidelines */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">📋 Guidelines:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Be as specific as possible about the incident</li>
              <li>• Include date, time, and location if known</li>
              <li>• Describe what happened objectively</li>
              <li>• Your complaint will be reviewed within 24 hours</li>
              <li>• You can track the status in your dashboard</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
