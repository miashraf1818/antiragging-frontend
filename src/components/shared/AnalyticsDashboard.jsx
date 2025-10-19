import React from 'react';
import { motion } from 'framer-motion';

export default function AnalyticsDashboard({ complaints, title = "Analytics Overview" }) {
  // Calculate statistics
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    closed: complaints.filter(c => c.status === 'closed').length
  };

  const resolvedPercentage = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const pendingPercentage = stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0;
  const inProgressPercentage = stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0;

  // Recent activity (last 7 days)
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recentComplaints = complaints.filter(c => new Date(c.created_at) > weekAgo);

  // Monthly data (last 6 months)
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    const monthComplaints = complaints.filter(c => {
      const complaintDate = new Date(c.created_at);
      return complaintDate >= monthStart && complaintDate <= monthEnd;
    });

    monthlyData.push({
      month: date.toLocaleString('default', { month: 'short' }),
      count: monthComplaints.length,
      resolved: monthComplaints.filter(c => c.status === 'resolved').length
    });
  }

  const maxCount = Math.max(...monthlyData.map(d => d.count), 1);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white"
        >
          <h3 className="text-sm font-semibold mb-3 opacity-90">Total Cases</h3>
          <p className="text-5xl font-bold mb-2">{stats.total}</p>
          <p className="text-sm opacity-75">All time</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white"
        >
          <h3 className="text-sm font-semibold mb-3 opacity-90">Pending</h3>
          <p className="text-5xl font-bold mb-2">{stats.pending}</p>
          <p className="text-sm opacity-75">{pendingPercentage}% of total</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card bg-gradient-to-br from-green-500 to-green-600 text-white"
        >
          <h3 className="text-sm font-semibold mb-3 opacity-90">Resolved</h3>
          <p className="text-5xl font-bold mb-2">{stats.resolved}</p>
          <p className="text-sm opacity-75">{resolvedPercentage}% success rate</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white"
        >
          <h3 className="text-sm font-semibold mb-3 opacity-90">This Week</h3>
          <p className="text-5xl font-bold mb-2">{recentComplaints.length}</p>
          <p className="text-sm opacity-75">Last 7 days</p>
        </motion.div>
      </div>

      {/* Status Distribution */}
      <div className="card">
        <h3 className="text-xl font-bold mb-6">Status Distribution</h3>
        <div className="space-y-4">
          {/* Pending */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Pending</span>
              <span className="text-sm font-bold text-yellow-600">
                {stats.pending} ({pendingPercentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pendingPercentage}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="bg-yellow-500 h-3 rounded-full"
              />
            </div>
          </div>

          {/* In Progress */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">In Progress</span>
              <span className="text-sm font-bold text-blue-600">
                {stats.inProgress} ({inProgressPercentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${inProgressPercentage}%` }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="bg-blue-500 h-3 rounded-full"
              />
            </div>
          </div>

          {/* Resolved */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Resolved</span>
              <span className="text-sm font-bold text-green-600">
                {stats.resolved} ({resolvedPercentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${resolvedPercentage}%` }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="bg-green-500 h-3 rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trend (Simple Bar Chart) */}
      <div className="card">
        <h3 className="text-xl font-bold mb-6">Monthly Trend (Last 6 Months)</h3>
        <div className="space-y-4">
          {monthlyData.map((data, index) => (
            <div key={index}>
              <div className="flex justify-between mb-2 text-sm">
                <span className="font-semibold text-gray-700">{data.month}</span>
                <span className="text-gray-600">
                  {data.count} total | {data.resolved} resolved
                </span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(data.count / maxCount) * 100}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-2"
                  >
                    <span className="text-white text-xs font-semibold">{data.count}</span>
                  </motion.div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="card bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
        <h3 className="text-xl font-bold mb-4 text-indigo-900">📊 Key Insights</h3>
        <div className="space-y-2 text-sm">
          {stats.pending > 0 && (
            <p className="text-gray-700">
              • <strong>{stats.pending}</strong> complaints are waiting for action
            </p>
          )}
          {stats.inProgress > 0 && (
            <p className="text-gray-700">
              • <strong>{stats.inProgress}</strong> cases are currently under investigation
            </p>
          )}
          {resolvedPercentage >= 80 && (
            <p className="text-green-700">
              • 🎉 Excellent! <strong>{resolvedPercentage}%</strong> resolution rate
            </p>
          )}
          {recentComplaints.length > 0 && (
            <p className="text-gray-700">
              • <strong>{recentComplaints.length}</strong> new complaints this week
            </p>
          )}
          {stats.total === 0 && (
            <p className="text-gray-500">• No complaints recorded yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
