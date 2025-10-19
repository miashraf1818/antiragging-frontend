import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import SearchFilter from '../common/SearchFilter';
import StudentNavbar from '../common/StudentNavbar';


export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('complaints');
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // --- MODIFIED useEffect hook with auto-refresh ---
  useEffect(() => {
    // ✅ REMOVED AUTH CHECK - ProtectedRoute already handles it!
    
    console.log('✅ Loading dashboard');
    
    // Fetch data on initial load
    fetchData();
  
    // ✅ Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing student data...');
      fetchData();
    }, 30000);
  
    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []); // ✅ Removed navigate dependency
  

  const fetchData = async () => {
    try {
      const [complaintsRes, newsRes, feedbackRes] = await Promise.all([
        axiosInstance.get('complaints/'),
        axiosInstance.get('news/'),
        axiosInstance.get('feedback/')
      ]);
      setComplaints(complaintsRes.data);
      setNews(newsRes.data);
      setFeedbacks(feedbackRes.data);
    } catch (error) {
      // Don't show toast on auto-refresh, only on initial load
      if (loading) {
        toast.error('Failed to load dashboard data');
      }
      console.error("Failed to fetch data:", error);
    } finally {
      // Only set loading to false on the first load
      if (loading) {
        setLoading(false);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'solved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canSubmitFeedback = (complaint) => {
    return (complaint.status === 'resolved' || complaint.status === 'solved') &&
           !feedbacks.some(f => f.complaint === complaint.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch = complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          complaint.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || complaint.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Use Shared Navbar */}
      <StudentNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white"
          >
            <h3 className="text-lg font-semibold mb-2">Total Complaints</h3>
            <p className="text-4xl font-bold">{complaints.length}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white"
          >
            <h3 className="text-lg font-semibold mb-2">Pending</h3>
            <p className="text-4xl font-bold">
              {complaints.filter(c => c.status === 'pending').length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card bg-gradient-to-br from-green-500 to-green-600 text-white"
          >
            <h3 className="text-lg font-semibold mb-2">Resolved</h3>
            <p className="text-4xl font-bold">
              {complaints.filter(c => c.status === 'resolved' || c.status === 'solved').length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white"
          >
            <h3 className="text-lg font-semibold mb-2">My Feedback</h3>
            <p className="text-4xl font-bold">{feedbacks.length}</p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Section */}
          <div className="lg:col-span-2">
            {/* Submit Button */}
            <Link to="/student/submit-complaint">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mb-6 bg-gradient-to-r from-primary to-secondary text-white py-6 rounded-xl font-bold text-xl shadow-lg hover:shadow-2xl transition-all"
              >
                📝 Submit New Complaint
              </motion.button>
            </Link>

            {/* Tabs */}
            <div className="mb-6 flex gap-2 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('complaints')}
                className={`px-6 py-3 font-semibold transition ${
                  activeTab === 'complaints'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                My Complaints ({complaints.length})
              </button>
              <button
                onClick={() => setActiveTab('feedback')}
                className={`px-6 py-3 font-semibold transition ${
                  activeTab === 'feedback'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                My Feedback ({feedbacks.length})
              </button>
            </div>

            {/* Complaints Tab */}
            {activeTab === 'complaints' && (
              <>
                <SearchFilter
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  className="mb-6"
                />

                <div className="card">
                  <h2 className="text-2xl font-bold mb-4 text-gray-900">My Complaints</h2>
                  {filteredComplaints.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      {searchTerm || statusFilter !== 'all'
                        ? 'No complaints match your filters'
                        : 'No complaints yet. Submit one to get started.'}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {filteredComplaints.map((complaint) => (
                        <motion.div
                          key={complaint.id}
                          whileHover={{ scale: 1.02 }}
                          className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all"
                        >
                          <div 
                            className="cursor-pointer"
                            onClick={() => navigate(`/student/complaint/${complaint.id}`)}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-semibold text-gray-900">{complaint.title}</h3>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                                {complaint.status.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                            <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                              {complaint.description}
                            </p>
                          </div>
                         
                          <div className="flex justify-between items-center">
                            <p className="text-xs text-gray-400">
                              {new Date(complaint.created_at).toLocaleDateString()}
                            </p>
                            {canSubmitFeedback(complaint) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/student/feedback/${complaint.id}`);
                                }}
                                className="text-green-600 hover:text-green-700 font-semibold text-sm flex items-center gap-1 hover:underline"
                              >
                                📝 Submit Feedback
                              </button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Feedback Tab */}
            {activeTab === 'feedback' && (
              <div className="card">
                <h2 className="text-2xl font-bold mb-4 text-gray-900">My Submitted Feedback</h2>
                {feedbacks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No feedback submitted yet. Submit feedback for resolved complaints!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {feedbacks.map((feedback) => {
                      const complaint = complaints.find(c => c.id === feedback.complaint);
                      return (
                        <div key={feedback.id} className="p-5 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-l-4 border-green-500">
                          <div className="mb-3">
                            <h4 className="font-bold text-gray-900 text-lg mb-1">
                              {complaint?.title || 'Complaint #' + feedback.complaint}
                            </h4>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <span>🆔 Complaint #{feedback.complaint}</span>
                              <span>📅 {new Date(feedback.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <p className="text-sm text-gray-500 mb-1">Your Feedback:</p>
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

          {/* Right Section - News */}
          <div>
            <div className="card">
              <h2 className="text-xl font-bold mb-4 text-gray-900">📢 Latest News</h2>
              {news.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No news updates</p>
              ) : (
                <div className="space-y-4">
                  {news.slice(0, 5).map((item) => (
                    <div key={item.id} className="pb-4 border-b border-gray-200 last:border-0">
                      <h4 className="font-semibold text-gray-900 mb-1">{item.title}</h4>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-3">{item.content}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.posted_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}