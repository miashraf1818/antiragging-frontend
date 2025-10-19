/**
 * API Base URL
 */
export const API_BASE_URL = 'http://localhost:8000/api/';

/**
 * Complaint Status Options
 */
export const COMPLAINT_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

/**
 * User Roles
 */
export const USER_ROLES = {
  STUDENT: 'student',
  PRINCIPAL: 'principal',
  SQUAD: 'squad',
  ADMIN: 'admin'
};

/**
 * Status Display Names
 */
export const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed'
};

/**
 * Role Display Names
 */
export const ROLE_LABELS = {
  student: 'Student',
  principal: 'Principal',
  squad: 'Squad Member',
  admin: 'Administrator'
};

/**
 * Local Storage Keys
 */
export const STORAGE_KEYS = {
  TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user'
};
