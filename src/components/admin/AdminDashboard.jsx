import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import AnalyticsDashboard from '../shared/AnalyticsDashboard';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    totalUsers: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0
  });
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [news, setNews] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Create User Form State
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: '', // ✅ Corrected
    role: 'student',
    phone: '',
    college: '',
    branch: ''
  });
  const [userBranches, setUserBranches] = useState([]);

  // Edit User State
  const [editingUser, setEditingUser] = useState(null);

  // News Form State
  const [showCreateNews, setShowCreateNews] = useState(false);
  const [newNews, setNewNews] = useState({
    title: '',
    content: '',
    college: ''
  });

  // College Form State
  const [showCreateCollege, setShowCreateCollege] = useState(false);
  const [newCollege, setNewCollege] = useState({
    name: '',
    college_type: 'engineering',
    address: ''
  });

  // Branch Form State
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [newBranch, setNewBranch] = useState({
    name: '',
    code: '',
    college: ''
  });

   // --- Added Auto-refresh ---
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing admin data...');
      fetchData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);
  // -------------------------

  useEffect(() => {
    if (newUser.college) {
      fetchBranchesForCollege(newUser.college);
    }
  }, [newUser.college]);

  const fetchData = async () => {
    try {
      const [complaintsRes, usersRes, newsRes, collegesRes, branchesRes, feedbackRes] = await Promise.all([
        axiosInstance.get('complaints/'),
        axiosInstance.get('users/'),
        axiosInstance.get('news/'),
        axiosInstance.get('colleges/'),
        axiosInstance.get('branches/'),
        axiosInstance.get('feedback/')
      ]);

      const allComplaints = complaintsRes.data;
      const allUsers = usersRes.data;

      setComplaints(allComplaints);
      setUsers(allUsers);
      setNews(newsRes.data);
      setColleges(collegesRes.data);
      setBranches(branchesRes.data);
      setFeedbacks(feedbackRes.data);

      setStats({
        totalComplaints: allComplaints.length,
        totalUsers: allUsers.length,
        pendingComplaints: allComplaints.filter(c => c.status === 'pending').length,
        resolvedComplaints: allComplaints.filter(c => c.status === 'solved').length
      });
    } catch (error) {
      if (loading) { // Only show toast on initial load
          toast.error('Failed to load dashboard data');
      }
      console.error("Failed to fetch admin data:", error);
    } finally {
      if (loading) { // Only set loading false on initial load
          setLoading(false);
      }
    }
  };

  const fetchBranchesForCollege = async (collegeId) => {
    try {
      const response = await axiosInstance.get(`branches/?college=${collegeId}`);
      setUserBranches(response.data);
    } catch (error) {
      toast.error('Failed to load branches');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    // 🐛 DEBUG: Log the data being sent
    console.log('📤 Sending user data:', {
      username: newUser.username,
      email: newUser.email,
      password: newUser.password ? '***' : 'EMPTY',
      confirm_password: newUser.confirm_password ? '***' : 'EMPTY', // ✅ Corrected
      phone: newUser.phone,
      role: newUser.role,
      college: newUser.college,
      branch: newUser.branch
    });

    // ✅ CHECK PASSWORDS MATCH
    if (newUser.password !== newUser.confirm_password) { // ✅ Corrected
      toast.error('❌ Passwords do not match!');
      return;
    }

    try {
      // Don't send confirm_password to backend
      const userDataToSend = { ...newUser };
      delete userDataToSend.confirm_password; // ✅ Corrected

      const response = await axiosInstance.post('register/', userDataToSend);
      toast.success('✅ User created successfully!');
      setShowCreateUser(false);
      setNewUser({
        username: '',
        email: '',
        password: '',
        confirm_password: '', // ✅ Corrected
        role: 'student',
        phone: '',
        college: '',
        branch: ''
      });
      fetchData();
    } catch (error) {
      // Improved error logging and display
      console.error('❌ Create user error:', error.response?.data);
      const msg = error.response?.data?.username?.[0] ||
                   error.response?.data?.email?.[0] ||
                   JSON.stringify(error.response?.data) ||
                  'Failed to create user';
      toast.error(msg);
    }
  };


  // Delete User
  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"?`)) return;

    try {
      await axiosInstance.delete(`users/${userId}/`);
      toast.success('User deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  // Edit User
  const handleEditUser = (user) => {
    setEditingUser({
      ...user,
      password: ''
    });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        username: editingUser.username,
        email: editingUser.email,
        role: editingUser.role,
        college: editingUser.college,
        phone: editingUser.phone,
        roll_number: editingUser.roll_number,
        is_active: editingUser.is_active
      };

      if (editingUser.password && editingUser.password.trim() !== '') {
        updateData.password = editingUser.password;
      }

      await axiosInstance.patch(`users/${editingUser.id}/`, updateData);
      toast.success('User updated successfully!');
      setEditingUser(null);
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data?.username?.[0] ||
                       error.response?.data?.email?.[0] ||
                       'Failed to update user';
      toast.error(errorMsg);
    }
  };

  // Create News
  const handleCreateNews = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('news/', newNews);
      toast.success('News posted successfully!');
      setShowCreateNews(false);
      setNewNews({ title: '', content: '', college: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to post news');
    }
  };

  // Delete News
  const handleDeleteNews = async (newsId, title) => {
    if (!window.confirm(`Delete news: "${title}"?`)) return;

    try {
      await axiosInstance.delete(`news/${newsId}/`);
      toast.success('News deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete news');
    }
  };

  const handleCreateCollege = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('colleges/', newCollege);
      toast.success('✅ College created successfully!');
      setShowCreateCollege(false);
      setNewCollege({ name: '', college_type: 'engineering', address: '' });
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data || 'Failed to create college';
      const displayError = typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg;
      toast.error(`❌ ${displayError}`);
      console.error('College creation error:', error.response?.data);
    }
  };

  // Delete College
  const handleDeleteCollege = async (collegeId, name) => {
    if (!window.confirm(`Delete college: "${name}"? This will also delete all related branches!`)) return;

    try {
      await axiosInstance.delete(`colleges/${collegeId}/`);
      toast.success('College deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete college');
    }
  };

  // Create Branch
  const handleCreateBranch = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('branches/', newBranch);
      toast.success('Branch created successfully!');
      setShowCreateBranch(false);
      setNewBranch({ name: '', code: '', college: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create branch');
    }
  };

  // Delete Branch
  const handleDeleteBranch = async (branchId, name) => {
    if (!window.confirm(`Delete branch: "${name}"?`)) return;

    try {
      await axiosInstance.delete(`branches/${branchId}/`);
      toast.success('Branch deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete branch');
    }
  };

  // Delete Feedback
  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm('Delete this feedback?')) return;
    try {
      await axiosInstance.delete(`feedback/${feedbackId}/`);
      toast.success('Feedback deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete feedback');
    }
  };


  const handleLogout = () => {
    sessionStorage.clear();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'solved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-primary to-secondary shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-white">🛡️ Admin Portal</h1>
            <div className="flex items-center gap-4">
              <span className="text-white font-medium">Administrator</span>
              <button onClick={handleLogout} className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <h3 className="text-sm font-semibold mb-2 opacity-90">Total Complaints</h3>
            <p className="text-4xl font-bold">{stats.totalComplaints}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <h3 className="text-sm font-semibold mb-2 opacity-90">Pending</h3>
            <p className="text-4xl font-bold">{stats.pendingComplaints}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <h3 className="text-sm font-semibold mb-2 opacity-90">Solved</h3>
            <p className="text-4xl font-bold">{stats.resolvedComplaints}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <h3 className="text-sm font-semibold mb-2 opacity-90">Total Users</h3>
            <p className="text-4xl font-bold">{stats.totalUsers}</p>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200 overflow-x-auto">
          {['overview', 'complaints', 'users', 'colleges', 'branches', 'news', 'feedback', 'analytics'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold transition whitespace-nowrap ${
                activeTab === tab
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-xl font-bold mb-4">Recent Complaints</h3>
              <div className="space-y-3">
                {complaints.slice(0, 5).map((complaint) => (
                  <div key={complaint.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-gray-900">{complaint.title}</p>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(complaint.status)}`}>
                        {complaint.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-1">{complaint.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-4">System Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">Colleges</span>
                  <span className="text-2xl font-bold text-primary">{colleges.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">Branches</span>
                  <span className="text-2xl font-bold text-primary">{branches.length}</span>
                </div>
                {['student', 'principal', 'squad', 'admin'].map((role) => {
                  const count = users.filter(u => u.role === role).length;
                  return (
                    <div key={role} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-semibold capitalize">{role}s</span>
                      <span className="text-2xl font-bold text-primary">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Colleges Tab */}
        {activeTab === 'colleges' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Colleges Management</h3>
              <button onClick={() => setShowCreateCollege(!showCreateCollege)} className="btn-primary">
                + Add College
              </button>
            </div>

            {showCreateCollege && (
              <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-green-50 rounded-lg border-l-4 border-green-500 shadow-md" onSubmit={handleCreateCollege}>
                <h4 className="font-semibold mb-4 text-lg">Add New College</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="College Name"
                    value={newCollege.name}
                    onChange={(e) => setNewCollege({ ...newCollege, name: e.target.value })}
                    className="input-field"
                    required
                  />

                  <select
                    value={newCollege.college_type}
                    onChange={(e) => setNewCollege({ ...newCollege, college_type: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">-- Select College Type --</option>
                    <option value="engineering">🎓 Engineering</option>
                    <option value="puc">📚 PUC</option>
                    <option value="diploma">📜 Diploma/Polytechnic</option>
                    <option value="iti">🔧 ITI</option>
                    <option value="masters">🎯 Masters</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Address"
                    value={newCollege.address}
                    onChange={(e) => setNewCollege({ ...newCollege, address: e.target.value })}
                    className="input-field col-span-2"
                  />
                </div>
                <div className="flex gap-2 mt-4">
                  <button type="submit" className="btn-primary">Add College</button>
                  <button type="button" onClick={() => setShowCreateCollege(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {colleges.map((college) => (
                <div key={college.id} className="p-4 bg-gray-50 rounded-lg border-l-4 border-primary">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-gray-900">{college.name}</h4>
                      <p className="text-sm text-gray-600 capitalize">Type: {college.college_type}</p>
                      {college.address && <p className="text-xs text-gray-500 mt-1">{college.address}</p>}
                    </div>
                    <button onClick={() => handleDeleteCollege(college.id, college.name)} className="text-red-600 hover:underline text-sm">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Branches Tab */}
        {activeTab === 'branches' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Branches Management</h3>
              <button onClick={() => setShowCreateBranch(!showCreateBranch)} className="btn-primary">
                + Add Branch
              </button>
            </div>

            {showCreateBranch && (
              <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-blue-50 rounded-lg" onSubmit={handleCreateBranch}>
                <h4 className="font-semibold mb-4">Add New Branch</h4>
                <div className="grid md:grid-cols-3 gap-4">
                  <select value={newBranch.college} onChange={(e) => setNewBranch({ ...newBranch, college: e.target.value })} className="input-field" required>
                    <option value="">Select College</option>
                    {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input type="text" placeholder="Branch Name (e.g., Computer Science)" value={newBranch.name} onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })} className="input-field" required />
                  <input type="text" placeholder="Branch Code (e.g., CS)" value={newBranch.code} onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })} className="input-field" />
                </div>
                <div className="flex gap-2 mt-4">
                  <button type="submit" className="btn-primary">Add Branch</button>
                  <button type="button" onClick={() => setShowCreateBranch(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Branch Name</th>
                    <th className="text-left py-3 px-4">Code</th>
                    <th className="text-left py-3 px-4">College</th>
                    <th className="text-left py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((branch) => {
                    const college = colleges.find(c => c.id === branch.college);
                    return (
                      <tr key={branch.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{branch.name}</td>
                        <td className="py-3 px-4">{branch.code || 'N/A'}</td>
                        <td className="py-3 px-4">{college?.name || 'Unknown'}</td>
                        <td className="py-3 px-4">
                          <button onClick={() => handleDeleteBranch(branch.id, branch.name)} className="text-red-600 hover:underline">Delete</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">User Management</h3>
              <button onClick={() => setShowCreateUser(!showCreateUser)} className="btn-primary">
                + Create New User
              </button>
            </div>

            {/* --- Updated Create User Form with keys and names --- */}
            {showCreateUser && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500"
                onSubmit={handleCreateUser}
              >
                <h4 className="font-semibold mb-4">Create New User</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Username */}
                  <input
                    type="text"
                    placeholder="Username"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    className="input-field"
                    required
                  />

                  {/* Email */}
                  <input
                    type="email"
                    placeholder="Email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="input-field"
                    required
                  />

                  {/* Password */}
                  <div key="password-field"> {/* ✅ Added key */}
                    <label className="block text-sm text-gray-600 mb-1">Password</label>
                    <input
                      type="password"
                      name="password" 
                      placeholder="Enter password"
                      value={newUser.password || ''}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* Confirm Password */}
                  <div key="confirm-password-field"> {/* ✅ Added key */}
                    <label className="block text-sm text-gray-600 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      name="confirm_password" 
                      placeholder="Re-enter password"
                      value={newUser.confirm_password || ''} // ✅ Corrected
                      onChange={(e) => {
                          console.log('🔑 Confirm password changed:', e.target.value ? '***' : 'empty');
                          setNewUser({ ...newUser, confirm_password: e.target.value }); // ✅ Corrected
                      }}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* Phone */}
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={newUser.phone || ''}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="input-field"
                    required
                  />

                  {/* Role */}
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="input-field"
                  >
                    <option value="student">Student</option>
                    <option value="principal">Principal</option>
                    <option value="squad">Squad</option>
                    <option value="admin">Admin</option>
                  </select>

                  {/* College */}
                  <select
                    value={newUser.college || ''}
                    onChange={(e) => setNewUser({ ...newUser, college: e.target.value })}
                    className="input-field col-span-2"
                    required
                  >
                    <option value="">Select College</option>
                    {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>

                  {/* Branch (only for students) */}
                  {(newUser.role === 'student' && userBranches.length > 0) && (
                    <select
                      value={newUser.branch || ''}
                      onChange={(e) => setNewUser({ ...newUser, branch: e.target.value })}
                      className="input-field col-span-2"
                    >
                      <option value="">Select Branch (Optional)</option>
                      {userBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <button type="submit" className="btn-primary">Create User</button>
                  <button type="button" onClick={() => setShowCreateUser(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}
            {/* ----------------------------------------------------------------- */}


            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">ID</th>
                    <th className="text-left py-3 px-4">Username</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Role</th>
                    <th className="text-left py-3 px-4">College</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const college = colleges.find(c => c.id === user.college);
                    return (
                      <tr key={user.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{user.id}</td>
                        <td className="py-3 px-4">{user.username}</td>
                        <td className="py-3 px-4">{user.email}</td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold capitalize">
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">{college?.name || 'N/A'}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button onClick={() => handleEditUser(user)} className="text-blue-600 hover:underline font-semibold">
                              Edit
                            </button>
                            <button onClick={() => handleDeleteUser(user.id, user.username)} className="text-red-600 hover:underline font-semibold">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Edit User Modal */}
            {editingUser && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <motion.form
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
                  onSubmit={handleUpdateUser}
                >
                  <h3 className="text-2xl font-bold mb-6">Edit User</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                      <input
                        type="text"
                        value={editingUser.username}
                        onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={editingUser.email}
                        onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <select
                        value={editingUser.role}
                        onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                        className="input-field"
                      >
                        <option value="student">Student</option>
                        <option value="principal">Principal</option>
                        <option value="squad">Squad</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">College</label>
                      <select
                        value={editingUser.college || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, college: e.target.value })}
                        className="input-field"
                      >
                        <option value="">Select College</option>
                        {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>

                    {/* Password Reset Section */}
                    <div className="border-t pt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password (leave blank to keep current)
                      </label>
                      <input
                        type="password"
                        value={editingUser.password || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                        className="input-field"
                        placeholder="Enter new password or leave blank"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Only fill this if you want to change the user's password
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="tel"
                        value={editingUser.phone || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                        className="input-field"
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Roll Number</label>
                      <input
                        type="text"
                        value={editingUser.roll_number || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, roll_number: e.target.value })}
                        className="input-field"
                        placeholder="Roll number (for students)"
                      />
                    </div>

                    {/* Active Status */}
                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <input
                        type="checkbox"
                        id="is_active"
                        checked={editingUser.is_active}
                        onChange={(e) => setEditingUser({ ...editingUser, is_active: e.target.checked })}
                        className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                      />
                      <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                        Account Active
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button type="submit" className="flex-1 btn-primary">
                      Update User
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="flex-1 btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard complaints={complaints} title="System Analytics" />
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">News Management</h3>
              <button onClick={() => setShowCreateNews(!showCreateNews)} className="btn-primary">
                + Post News
              </button>
            </div>

            {showCreateNews && (
              <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-green-50 rounded-lg" onSubmit={handleCreateNews}>
                <h4 className="font-semibold mb-4">Post News</h4>
                <div className="space-y-4">
                  <input type="text" placeholder="News Title" value={newNews.title} onChange={(e) => setNewNews({ ...newNews, title: e.target.value })} className="input-field" required />
                  <textarea placeholder="News Content" value={newNews.content} onChange={(e) => setNewNews({ ...newNews, content: e.target.value })} className="input-field min-h-[100px]" required />
                  <select value={newNews.college} onChange={(e) => setNewNews({ ...newNews, college: e.target.value })} className="input-field" required>
                    <option value="">Select College</option>
                    {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="flex gap-2 mt-4">
                  <button type="submit" className="btn-primary">Post News</button>
                  <button type="button" onClick={() => setShowCreateNews(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}

            <div className="space-y-4">
              {news.map((item) => (
                <div key={item.id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-900">{item.title}</h4>
                    <button onClick={() => handleDeleteNews(item.id, item.title)} className="text-red-600 hover:underline text-sm">Delete</button>
                  </div>
                  <p className="text-gray-700 mb-2">{item.content}</p>
                  <p className="text-xs text-gray-500">Posted: {new Date(item.posted_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Student Feedback</h3>
              <span className="text-sm text-gray-600">Total: {feedbacks.length} feedbacks</span>
            </div>
            {feedbacks.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">📝 No feedback submitted yet</p>
                <p className="text-gray-400 text-sm mt-2">Student feedback will appear here when they submit reviews</p>
              </div>
            ) : (
              <div className="space-y-4">
                {feedbacks.map((feedback) => {
                  const complaint = complaints.find(c => c.id === feedback.complaint);
                  return (
                    <motion.div key={feedback.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-5 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-l-4 border-green-500 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 text-lg mb-1">{complaint?.title || 'Complaint not found'}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">👤 <strong>{feedback.user_name}</strong></span>
                            <span className="flex items-center gap-1">🆔 Complaint #{feedback.complaint}</span>
                            <span className="flex items-center gap-1">📅 {new Date(feedback.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteFeedback(feedback.id)} className="text-red-600 hover:text-red-700 font-semibold text-sm hover:underline">Delete</button>
                      </div>
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{feedback.message}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}


        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="card">
            <h3 className="text-xl font-bold mb-4">All Complaints</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">ID</th>
                    <th className="text-left py-3 px-4">Title</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((complaint) => (
                    <tr key={complaint.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">#{complaint.id}</td>
                      <td className="py-3 px-4">{complaint.title}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(complaint.status)}`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">{new Date(complaint.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}