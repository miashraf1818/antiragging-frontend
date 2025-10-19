import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';
import axiosInstance from '../../api/axiosInstance';

export default function SquadDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [feedbacks, setFeedbacks] = useState([]);
  const navigate = useNavigate();

  // --- MODIFIED useEffect hook with auto-refresh ---
  useEffect(() => {
    // Fetch data on initial load
    fetchComplaints();

    // ✅ Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing squad data...');
      fetchComplaints(); // This function fetches both complaints and feedback
    }, 30000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []); // Empty array ensures this runs only once on mount

  const fetchComplaints = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const decoded = jwtDecode(token);
      
      const squadUserId = Number(decoded.user_id);
      console.log('🛡️ Squad User ID (number):', squadUserId);
      
      const [complaintsRes, feedbackRes] = await Promise.all([
        axiosInstance.get('complaints/'),
        axiosInstance.get('feedback/')
      ]);
      
      console.log('📋 All Complaints:', complaintsRes.data);
      
      const assignedComplaints = complaintsRes.data.filter(c => {
        const assignedToId = typeof c.assigned_to === 'object' 
          ? Number(c.assigned_to?.id)
          : Number(c.assigned_to);
        
        const isAssigned = assignedToId === squadUserId;
        // console.log(`Complaint #${c.id}: assignedToId=${assignedToId}, matches=${isAssigned}`); // Too noisy for refresh
        return isAssigned;
      });
      
      console.log('✅ Assigned Complaints:', assignedComplaints);
      setComplaints(assignedComplaints);
      setFeedbacks(feedbackRes.data);
    } catch (error) {
      console.error('❌ Failed to load data:', error);
      // Only show toast on initial load, not on background refresh
      if (loading) {
        toast.error('Failed to load assigned data');
      }
    } finally {
      // Only set loading to false on the first load
      if (loading) {
        setLoading(false);
      }
    }
  };

  const handleMarkSolved = async (complaintId) => {
    try {
      console.log('🔄 Attempting to mark complaint as solved:', complaintId);
      
      const response = await axiosInstance.patch(`complaints/${complaintId}/`, {
        status: 'solved'
      });
      
      console.log('✅ Update response:', response.data);
      toast.success('Complaint marked as solved!');
      setSelectedComplaint(null);
      fetchComplaints(); // Manually refresh data after update
    } catch (error) {
      console.error('❌ Failed to update status:', error);
      console.error('Error response:', error.response?.data);
      
      const errorMsg = error.response?.data?.detail || 
                       error.response?.data?.status?.[0] || 
                       'Failed to update status';
      toast.error(errorMsg);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    toast.success('Logged out successfully');
    navigate('/login');
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'solved': return 'bg-green-100 text-green-800 border-green-300';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const filteredComplaints = complaints.filter(c => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return c.status === 'pending';
    if (activeTab === 'in_progress') return c.status === 'in_progress';
    if (activeTab === 'solved') return c.status === 'solved';
    return true;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    solved: complaints.filter(c => c.status === 'solved').length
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
      <nav className="bg-gradient-to-r from-indigo-600 to-blue-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-white">🛡️ Squad Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-white font-medium">Anti-Ragging Squad</span>
              <button onClick={handleLogout} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white cursor-pointer" onClick={() => setActiveTab('all')}>
            <h3 className="text-sm font-semibold mb-2 opacity-90">Assigned Cases</h3>
            <p className="text-4xl font-bold">{stats.total}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white cursor-pointer" onClick={() => setActiveTab('pending')}>
            <h3 className="text-sm font-semibold mb-2 opacity-90">Pending</h3>
            <p className="text-4xl font-bold">{stats.pending}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card bg-gradient-to-br from-purple-500 to-indigo-500 text-white cursor-pointer" onClick={() => setActiveTab('in_progress')}>
            <h3 className="text-sm font-semibold mb-2 opacity-90">In Progress</h3>
            <p className="text-4xl font-bold">{stats.inProgress}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card bg-gradient-to-br from-green-500 to-emerald-500 text-white cursor-pointer" onClick={() => setActiveTab('solved')}>
            <h3 className="text-sm font-semibold mb-2 opacity-90">Solved</h3>
            <p className="text-4xl font-bold">{stats.solved}</p>
          </motion.div>
        </div>

        <div className="mb-6 flex gap-2 border-b border-gray-200">
          {['all', 'pending', 'in_progress', 'solved'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 font-semibold transition capitalize ${activeTab === tab ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-gray-900'}`}>
              {tab.replace('_', ' ')} ({tab === 'all' ? stats.total : tab === 'pending' ? stats.pending : tab === 'in_progress' ? stats.inProgress : stats.solved})
            </button>
          ))}
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'feedback'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Feedback ({feedbacks.length})
          </button>
        </div>
        
        {/* Conditional rendering for complaints list */}
        {activeTab !== 'feedback' && (
          <>
            {filteredComplaints.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No {activeTab !== 'all' ? activeTab.replace('_', ' ') : ''} cases found</p>
                <p className="text-gray-400 text-sm mt-2">
                  {activeTab === 'pending' ? 'New cases will appear here when assigned' : activeTab === 'in_progress' ? 'Cases you\'re working on will appear here' : activeTab === 'solved' ? 'Solved cases will appear here' : 'No cases assigned to you yet'}
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredComplaints.map((complaint) => (
                  <motion.div key={complaint.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} whileHover={{ scale: 1.02 }} className="card cursor-pointer hover:shadow-xl transition-all" onClick={() => setSelectedComplaint(complaint)}>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{complaint.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(complaint.status)}`}>{complaint.status.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{complaint.description}</p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>ID: #{complaint.id}</span>
                      <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Student Feedback</h3>
            {feedbacks.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No feedback from your college students yet</p>
            ) : (
              <div className="space-y-4">
                {feedbacks.map((feedback) => {
                  const complaint = complaints.find(c => c.id === feedback.complaint);
                  return (
                    <div key={feedback.id} className="p-5 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-l-4 border-green-500">
                      <div className="mb-3">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">{complaint?.title || 'Complaint not found'}</h4>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <span>👤 <strong>{feedback.user_name}</strong></span>
                          <span>🆔 Complaint #{feedback.complaint}</span>
                          <span>📅 {new Date(feedback.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <p className="text-gray-700 whitespace-pre-wrap">{feedback.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedComplaint(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedComplaint.title}</h2>
                <button onClick={() => setSelectedComplaint(null)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 ${getStatusColor(selectedComplaint.status)}`}>{selectedComplaint.status.replace('_', ' ').toUpperCase()}</span>
              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-2">Description:</h3>
                <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{selectedComplaint.description}</p>
              </div>
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Complaint ID</p>
                  <p className="font-semibold text-gray-900">#{selectedComplaint.id}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Submitted</p>
                  <p className="font-semibold text-gray-900">{new Date(selectedComplaint.created_at).toLocaleString()}</p>
                </div>
              </div>
              {selectedComplaint.status !== 'solved' && selectedComplaint.status !== 'closed' && (
                <div className="flex gap-3">
                  <button onClick={() => handleMarkSolved(selectedComplaint.id)} className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition">
                    Mark as Solved
                  </button>
                  <button onClick={() => setSelectedComplaint(null)} className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
                    Close
                  </button>
                </div>
              )}
              {(selectedComplaint.status === 'solved' || selectedComplaint.status === 'closed') && (
                <button onClick={() => setSelectedComplaint(null)} className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
                  Close
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}