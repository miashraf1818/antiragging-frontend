import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import StudentNavbar from '../common/StudentNavbar';

export default function SubmitFeedback() {
  const { complaintId } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const fetchComplaint = async () => {
    try {
      const response = await axiosInstance.get(`complaints/${complaintId}/`);
      setComplaint(response.data);
      
      const allowedStatuses = ['resolved', 'solved'];
      if (!allowedStatuses.includes(response.data.status)) {
        toast.error('Can only submit feedback for resolved complaints');
        navigate('/student/dashboard');
        return;
      }
    } catch (error) {
      toast.error('Failed to load complaint');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // ✅ ADD THIS useEffect:
  useEffect(() => {
    fetchComplaint();
  }, [complaintId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      toast.error('Please enter your feedback');
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post('feedback/', {
        complaint: complaintId,
        message: message.trim()
      });
      
      toast.success('Feedback submitted successfully! Thank you!');
      navigate('/student/dashboard');
    } catch (error) {
      console.error('Feedback error:', error);
      const errorMsg = error.response?.data?.message?.[0] || 
                       error.response?.data?.detail || 
                       'Failed to submit feedback';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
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
      <StudentNavbar />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h2 className="text-3xl font-bold mb-2">📝 Submit Feedback</h2>
          <p className="text-gray-600 mb-6">Help us improve by sharing your experience</p>
          
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-600 mb-1">Complaint Details:</p>
            <p className="font-semibold text-gray-900 text-lg">{complaint?.title}</p>
            <div className="flex gap-4 mt-2">
              <span className="text-sm text-gray-500">ID: #{complaint?.id}</span>
              <span className="text-sm px-2 py-1 rounded-full bg-green-100 text-green-800">
                Status: Resolved ✓
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Feedback <span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input-field min-h-[200px]"
                placeholder="Please share your experience:

• Was the issue resolved satisfactorily?
• How was the response from the squad?
• Any suggestions for improvement?
• Overall satisfaction level?"
                required
                disabled={submitting}
              />
              <p className="text-xs text-gray-500 mt-1">
                Your feedback helps us improve the anti-ragging system
              </p>
            </div>

            <div className="flex gap-3">
              <button 
                type="submit" 
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : '✓ Submit Feedback'}
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/student/dashboard')} 
                className="btn-secondary flex-1"
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> Your feedback will be reviewed by the administration to improve our services and ensure better handling of future cases.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
