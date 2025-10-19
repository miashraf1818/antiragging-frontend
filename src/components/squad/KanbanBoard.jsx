import React from 'react';
import { motion } from 'framer-motion';

export default function KanbanBoard({ complaints, onUpdateStatus, onViewDetails }) {
  const stats = {
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length
  };

  const columns = [
    {
      status: 'pending',
      title: '⏳ Pending',
      color: 'yellow',
      bgClass: 'bg-yellow-50 border-yellow-200',
      borderClass: 'border-yellow-500',
      buttonClass: 'bg-blue-500 hover:bg-blue-600',
      buttonText: 'Start Working',
      nextStatus: 'in_progress'
    },
    {
      status: 'in_progress',
      title: '🔄 In Progress',
      color: 'blue',
      bgClass: 'bg-blue-50 border-blue-200',
      borderClass: 'border-blue-500',
      buttonClass: 'bg-green-500 hover:bg-green-600',
      buttonText: 'Mark Resolved',
      nextStatus: 'resolved'
    },
    {
      status: 'resolved',
      title: '✅ Resolved',
      color: 'green',
      bgClass: 'bg-green-50 border-green-200',
      borderClass: 'border-green-500',
      buttonClass: '',
      buttonText: '',
      nextStatus: null
    }
  ];

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {columns.map((column) => (
        <div
          key={column.status}
          className={`card ${column.bgClass} border-2`}
        >
          {/* Column Header */}
          <h3 className={`text-lg font-bold text-${column.color}-800 mb-4 flex items-center justify-between`}>
            <span>{column.title}</span>
            <span className="text-2xl font-bold">({stats[column.status]})</span>
          </h3>

          {/* Complaints List */}
          <div className="space-y-3">
            {complaints
              .filter(c => c.status === column.status)
              .map((complaint) => (
                <motion.div
                  key={complaint.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  className={`p-4 bg-white rounded-lg shadow-sm border-l-4 ${column.borderClass} cursor-pointer transition-all`}
                  onClick={() => onViewDetails(complaint)}
                >
                  {/* Complaint Title */}
                  <h4 className="font-semibold text-gray-900 mb-2 line-clamp-1">
                    {complaint.title}
                  </h4>

                  {/* Complaint Description */}
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {complaint.description}
                  </p>

                  {/* Complaint ID */}
                  <p className="text-xs text-gray-400 mb-3">
                    ID: #{complaint.id} • {new Date(complaint.created_at).toLocaleDateString()}
                  </p>

                  {/* Action Button */}
                  {column.nextStatus && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateStatus(complaint.id, column.nextStatus);
                      }}
                      className={`w-full ${column.buttonClass} text-white py-2 rounded-lg text-sm font-semibold transition-all`}
                    >
                      {column.buttonText}
                    </button>
                  )}

                  {/* Completed Badge */}
                  {column.status === 'resolved' && (
                    <div className="text-center text-green-600 font-semibold text-sm">
                      ✓ Completed
                    </div>
                  )}
                </motion.div>
              ))}

            {/* Empty State */}
            {stats[column.status] === 0 && (
              <div className="text-center text-gray-400 py-8 text-sm">
                {column.status === 'pending' && 'No pending cases'}
                {column.status === 'in_progress' && 'No active cases'}
                {column.status === 'resolved' && 'No resolved cases yet'}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
