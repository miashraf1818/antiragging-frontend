import axios from 'axios';

// Auto-detect the API URL based on environment
const getBaseURL = () => {
  // 1. First check if environment variable is set (HIGHEST PRIORITY)
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // 2. If we're accessing from the network (not localhost)
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // Use the same hostname/IP as the frontend
    return `http://${window.location.hostname}:8000/api/`;
  }
  
  // 3. Default to localhost for local development
  return 'http://localhost:8000/api/';
};

const axiosInstance = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ CONSISTENT STORAGE - Use sessionStorage for BOTH token and refresh
// This fixes the multi-tab issue!
const STORAGE = sessionStorage; // ✅ Each tab has separate session

// Request Interceptor - Add token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = STORAGE.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle token expiration
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and haven't retried yet, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = STORAGE.getItem('refresh_token'); // ✅ Fixed!
        
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(
          `${getBaseURL()}token/refresh/`,
          { refresh: refreshToken }
        );

        const { access } = response.data;
        STORAGE.setItem('token', access); // ✅ Fixed!

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        STORAGE.removeItem('token');
        STORAGE.removeItem('refresh_token');
        STORAGE.removeItem('userId');
        STORAGE.removeItem('userRole');
        STORAGE.clear(); // ✅ Clear all session data
        
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
