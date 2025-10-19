import React from 'react';
import { motion } from 'framer-motion';

export default function ComplaintTable({ complaints, onAssign }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="text-left py-4 px-6 font-semibold text-gray-700">ID</th>
            <th className="text-left py-4 px-6 font-semibold text-gray-700">Title</th>
            <th className="text-left py-4 px-6 font-semibold text-gray-700">Status</th>
            <th className="text-left py-4 px-6 font-semibold text-gray-700">Submitted</th>
            <th className="text-left py-4 px-6 font-semibold text-gray-700">Action</th>
          </tr>
        </thead>
        <tbody>
          {complaints.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center py-8 text-gray-500">
                No complaints found
              </td>
            </tr>
          ) : (
            complaints.map((complaint, index) => (
              <motion.tr
                key={complaint.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border-b hover:bg-gray-50 transition-colors"
              >
                <td className="py-4 px-6 font-medium text-gray-900">
                  #{complaint.id}
                </td>
                <td className="py-4 px-6 max-w-xs">
                  <p className="font-semibold text-gray-900 truncate">
                    {complaint.title}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {complaint.description}
                  </p>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                    {complaint.status.replace('_', ' ').toUpperCase()}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-gray-600">
                  {new Date(complaint.created_at).toLocaleString()}
                </td>
                <td className="py-4 px-6">
                  {complaint.status === 'pending' ? (
                    <button
                      onClick={() => onAssign(complaint)}
                      className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition"
                    >
                      Assign to Squad
                    </button>
                  ) : complaint.assigned_to ? (
                    <span className="text-green-600 font-semibold text-sm flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Assigned
                    </span>
                  ) : (
                    <span className="text-gray-400 text-sm">N/A</span>
                  )}
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
