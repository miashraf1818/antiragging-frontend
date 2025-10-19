import React from 'react';

export default function SearchFilter({ 
  searchTerm, 
  onSearchChange, 
  statusFilter, 
  onStatusChange,
  showDateFilter = false,
  dateFilter,
  onDateChange 
}) {
  return (
    <div className="mb-6 flex flex-wrap gap-4">
      {/* Search */}
      <div className="flex-1 min-w-[200px]">
        <input
          type="text"
          placeholder="Search by title or description..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="input-field"
        />
      </div>

      {/* Status Filter */}
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="input-field min-w-[150px]"
      >
        <option value="all">All Status</option>
        <option value="pending">Pending</option>
        <option value="in_progress">In Progress</option>
        <option value="resolved">Resolved</option>
        <option value="closed">Closed</option>
      </select>

      {/* Date Filter (Optional) */}
      {showDateFilter && (
        <select
          value={dateFilter}
          onChange={(e) => onDateChange(e.target.value)}
          className="input-field min-w-[150px]"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
      )}
    </div>
  );
}
