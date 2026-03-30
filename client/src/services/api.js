// // import axios from 'axios';

// // // 1. Create an Axios instance
// // const api = axios.create({
// //   // Read backend base from Vite env (fallback to localhost:5001)
// //   baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api` : 'http://localhost:5001/api',
// //   headers: {
// //     'Content-Type': 'application/json',
// //   },
// // });

// // // 2. Request Interceptor
// // // Before every request is sent, checking if we have a token
// // api.interceptors.request.use(
// //   (config) => {
// //     const token = localStorage.getItem('token');
// //     if (token) {
// //       // Attach the token to the Authorization header
// //       // Format: "Bearer <token>"
// //       config.headers.Authorization = `Bearer ${token}`;
// //     }
// //     return config;
// //   },
// //   (error) => {
// //     return Promise.reject(error);
// //   }
// // );

// // // 3. Response Interceptor (Optional but recommended)
// // // Catches 401 (Unauthorized) errors globally
// // api.interceptors.response.use(
// //   (response) => response,
// //   (error) => {
// //     if (error.response && error.response.status === 401) {
// //       // If the server says "Unauthorized", the token is likely invalid/expired.
// //       // We clear local storage so the user is forced to log in again.
// //       localStorage.removeItem('token');
// //       // Optional: You could force a page reload or redirect here
// //       // window.location.href = '/login'; 
// //     }
// //     return Promise.reject(error);
// //   }
// // );

// // export default api;

// import axios from 'axios';

// // --- CONFIGURATION ---
// // We use 127.0.0.1 instead of localhost to avoid DNS resolution errors
// const API_URL = 'http://127.0.0.1:5001/api'; 
// // ---------------------

// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Add Token to requests if logged in
// api.interceptors.request.use(
//   (config) => {
//     const user = localStorage.getItem('user');
//     if (user) {
//       try {
//         const parsedUser = JSON.parse(user);
//         if (parsedUser.token) {
//           config.headers.Authorization = `Bearer ${parsedUser.token}`;
//         }
//       } catch (e) {
//         console.error("Error parsing user from local storage", e);
//       }
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// export default api;

// import axios from 'axios';
// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL
// });

// api.interceptors.request.use((config) => {
//   const user = JSON.parse(localStorage.getItem('user'));
//   if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
//   return config;
// });

// export default api;


import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api' // Ensure '/api' is added here
});

export default api;