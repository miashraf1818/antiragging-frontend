import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import StudentNavbar from '../common/StudentNavbar';

export default function ComplaintCard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState({
    rating: 5,
    comment: ''
  });

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await axiosInstance.get(`complaints/${id}/`);
      setComplaint(response.data);
    } catch (error) {
      toast.error('Failed to load complaint details');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('feedback/', {
        complaint: id,
        message: feedback.comment  // Changed from 'comment' to 'message'
      });
      toast.success('Thank you for your feedback!');
      setShowFeedback(false);
      fetchComplaint();
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-300';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {complaint.title}
              </h2>
              <p className="text-sm text-gray-500">
                Complaint ID: #{complaint.id} | 
                Submitted on {new Date(complaint.created_at).toLocaleDateString()}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(complaint.status)}`}>
              {complaint.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Description:</h3>
            <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
              {complaint.description}
            </p>
          </div>

          {/* Details Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Status</p>
              <p className="font-semibold text-gray-900 capitalize">
                {complaint.status.replace('_', ' ')}
              </p>
            </div>
            
            {complaint.assigned_to && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Assigned To</p>
                <p className="font-semibold text-gray-900">Squad Member</p>
              </div>
            )}

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Anonymous</p>
              <p className="font-semibold text-gray-900">
                {complaint.is_anonymous ? 'Yes' : 'No'}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="font-semibold text-gray-900">
                {new Date(complaint.updated_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="border-t pt-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">📅 Timeline:</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-gray-900">Complaint Submitted</p>
                  <p className="text-sm text-gray-500">
                    {new Date(complaint.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              
              {complaint.status !== 'pending' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-gray-900">Under Investigation</p>
                    <p className="text-sm text-gray-500">Being reviewed by squad</p>
                  </div>
                </div>
              )}
              
              {complaint.status === 'resolved' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-gray-900">Resolved</p>
                    <p className="text-sm text-gray-500">Case has been resolved</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Feedback Section - REMOVED (use separate page instead) */}
          {/* Link to feedback page is in dashboard */}
        </motion.div>
      </div>
    </div>
  );
}
