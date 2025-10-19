import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';
import axiosInstance from '../../api/axiosInstance';

export default function PrincipalDashboard() {
  const [principal, setPrincipal] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [squads, setSquads] = useState([]);
  const [branches, setBranches] = useState([]);
  const [activeTab, setActiveTab] = useState('complaints');
  const [loading, setLoading] = useState(true);
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [assignSquad, setAssignSquad] = useState('');
  const navigate = useNavigate();

  // --- MODIFIED useEffect to include auto-refresh ---
  useEffect(() => {
    let interval = null; // To store the interval ID
    const token = sessionStorage.getItem('token'); // ✅ Changed to sessionStorage

    if (token) {
      try {
        const decoded = jwtDecode(token);
        setPrincipal(decoded);

        // Fetch data immediately on load
        fetchData(decoded.user_id);

        // ✅ Set up interval for auto-refresh
        interval = setInterval(() => {
          console.log('🔄 Auto-refreshing principal data...');
          // Re-fetch all data
          fetchData(decoded.user_id);
        }, 30000); // Refresh every 30 seconds

      } catch (error) {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }

    // Cleanup interval on unmount
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [navigate]); // Added navigate as a dependency since it's used

  const fetchData = async (principalId) => {
    try {
      const principalRes = await axiosInstance.get(`users/${principalId}/`);
      const principalCollege = principalRes.data.college;

      console.log('🏫 Principal College ID:', principalCollege);

      if (!principalCollege) {
        toast.error('Principal is not assigned to any college');
        setLoading(false);
        return;
      }

      const [complaintsRes, usersRes, branchesRes, feedbackRes] = await Promise.all([
        axiosInstance.get('complaints/'),
        axiosInstance.get('users/'),
        axiosInstance.get(`branches/?college=${principalCollege}`),
        axiosInstance.get('feedback/')
      ]);

      console.log('📋 All Complaints:', complaintsRes.data);

      const allUsers = usersRes.data;
      const collegeStudents = allUsers.filter(
        u => u.role === 'student' && u.college === principalCollege
      );
      const studentIds = collegeStudents.map(s => s.id);

      console.log('🆔 Student IDs:', studentIds);

      const collegeComplaints = complaintsRes.data.filter(complaint => {
        const studentId = typeof complaint.student === 'object'
          ? complaint.student?.id
          : complaint.student;

        const isMatch = studentIds.includes(studentId);
        // console.log(`Complaint #${complaint.id}: studentId=${studentId}, matches=${isMatch}`); // This is very noisy for auto-refresh
        return isMatch;
      });

      console.log('✅ Filtered Complaints:', collegeComplaints);

      const collegeSquads = allUsers.filter(
        u => u.role === 'squad' && u.college === principalCollege
      );

      setComplaints(collegeComplaints);
      setStudents(collegeStudents);
      setSquads(collegeSquads);
      setBranches(branchesRes.data);
      setFeedbacks(feedbackRes.data);
      console.log('💾 State updated - Feedbacks:', feedbackRes.data);

      console.log('💾 State updated - Complaints:', collegeComplaints.length);
    } catch (error) {
      console.error('❌ Error:', error);
      toast.error('Failed to load data');
    } finally {
      // Only set loading false on initial load
      if(loading) setLoading(false);
    }
  };


  const handleAssignComplaint = async () => {
    if (!assignSquad || !selectedComplaint) return;

    try {
      await axiosInstance.patch(`complaints/${selectedComplaint.id}/`, {
        assigned_to: assignSquad,
        status: 'in_progress'
      });
      toast.success('Complaint assigned to squad!');
      setSelectedComplaint(null);
      setAssignSquad('');

      const token = sessionStorage.getItem('token'); // ✅ Changed to sessionStorage
      const decoded = jwtDecode(token);
      fetchData(decoded.user_id);
    } catch (error) {
      toast.error('Failed to assign complaint');
    }
  };

  const handleSuspendStudent = async (studentId, username, currentStatus) => {
    const action = currentStatus ? 'unsuspend' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${action} ${username}?`)) return;

    try {
      await axiosInstance.patch(`users/${studentId}/`, {
        is_suspended: !currentStatus
      });
      toast.success(`Student ${action}ed successfully!`);

      const token = sessionStorage.getItem('token'); // ✅ Changed to sessionStorage
      const decoded = jwtDecode(token);
      fetchData(decoded.user_id);
    } catch (error) {
      toast.error(`Failed to ${action} student`);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear(); // ✅ Changed to sessionStorage.clear()
    toast.success('Logged out successfully');
    navigate('/login');
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'solved').length,
    totalStudents: students.length,
    suspendedStudents: students.filter(s => s.is_suspended).length,
    totalSquads: squads.length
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
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-white">🎓 Principal Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-white font-medium">Principal</span>
              <button onClick={handleLogout} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white"
          >
            <h3 className="text-sm font-semibold mb-2 opacity-90">Total Complaints</h3>
            <p className="text-4xl font-bold">{stats.total}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white"
          >
            <h3 className="text-sm font-semibold mb-2 opacity-90">Pending</h3>
            <p className="text-4xl font-bold">{stats.pending}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card bg-gradient-to-br from-green-500 to-green-600 text-white"
          >
            <h3 className="text-sm font-semibold mb-2 opacity-90">Resolved</h3>
            <p className="text-4xl font-bold">{stats.resolved}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white"
          >
            <h3 className="text-sm font-semibold mb-2 opacity-90">Total Students</h3>
            <p className="text-4xl font-bold">{stats.totalStudents}</p>
          </motion.div>
        </div>

        {/* Debug Info
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>🐛 Debug:</strong> Students: {students.length} | Complaints: {complaints.length} | Squads: {squads.length}
          </p>
          <p className="text-xs text-yellow-700 mt-1">
            Check browser console (F12) for detailed logs
          </p>
        </div> */}

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>ℹ️ College View:</strong> Showing data only from your college.
            {stats.totalSquads > 0 ? ` ${stats.totalSquads} squad members available.` : ' No squad members assigned to your college yet.'}
          </p>
        </div>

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
            Complaints ({complaints.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'students'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Students ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('branches')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'branches'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Branches ({branches.length})
          </button>
          {/* 4. Add feedback tab */}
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

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="card">
            <h3 className="text-xl font-bold mb-4">College Complaints</h3>
            {complaints.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-2">No complaints from your college yet</p>
                <p className="text-sm text-gray-400">Check console logs to debug why complaints aren't showing</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">ID</th>
                      <th className="text-left py-3 px-4">Title</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Date</th>
                      <th className="text-left py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint) => (
                      <tr key={complaint.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">#{complaint.id}</td>
                        <td className="py-3 px-4 max-w-xs truncate">{complaint.title}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(complaint.status)}`}>
                            {complaint.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4">{new Date(complaint.created_at).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          {complaint.status === 'pending' ? (
                            squads.length > 0 ? (
                              <button
                                onClick={() => setSelectedComplaint(complaint)}
                                className="text-blue-600 hover:underline font-semibold"
                              >
                                Assign
                              </button>
                            ) : (
                              <span className="text-gray-400 text-sm">No squads</span>
                            )
                          ) : (
                            <span className="text-gray-400">Assigned</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Student Management</h3>
            {students.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No students in your college yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">ID</th>
                      <th className="text-left py-3 px-4">Username</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Roll Number</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{student.id}</td>
                        <td className="py-3 px-4">{student.username}</td>
                        <td className="py-3 px-4">{student.email}</td>
                        <td className="py-3 px-4">{student.roll_number || 'N/A'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            student.is_suspended
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {student.is_suspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleSuspendStudent(student.id, student.username, student.is_suspended)}
                            className={`font-semibold ${
                              student.is_suspended
                                ? 'text-green-600 hover:underline'
                                : 'text-red-600 hover:underline'
                            }`}
                          >
                            {student.is_suspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Branches Tab */}
        {activeTab === 'branches' && (
          <div className="card">
            <h3 className="text-xl font-bold mb-4">College Branches</h3>
            {branches.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No branches configured for your college</p>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                {branches.map((branch) => (
                  <div key={branch.id} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-bold text-gray-900 mb-2">{branch.name}</h4>
                    <p className="text-sm text-gray-600">Branch Code: {branch.code || 'N/A'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. Add feedback tab content */}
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

      {/* Assign Squad Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedComplaint(null)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl p-6 max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold mb-4">Assign Complaint to Squad</h3>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Complaint:</p>
              <p className="font-semibold text-gray-900">{selectedComplaint.title}</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Squad Member
              </label>
              <select
                value={assignSquad}
                onChange={(e) => setAssignSquad(e.target.value)}
                className="input-field"
              >
                <option value="">Choose squad member</option>
                {squads.map((squad) => (
                  <option key={squad.id} value={squad.id}>
                    {squad.username} ({squad.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleAssignComplaint}
                disabled={!assignSquad}
                className="flex-1 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition disabled:opacity-50"
              >
                Assign
              </button>
              <button
                onClick={() => {
                  setSelectedComplaint(null);
                  setAssignSquad('');
                }}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}