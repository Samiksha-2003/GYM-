// import { createContext, useState, useEffect, useCallback } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import api from '../services/api';
// import { toast } from 'react-toastify';

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [token, setToken] = useState(localStorage.getItem('token'));
//   const [loading, setLoading] = useState(true);
//   const navigate = useNavigate();
//   const location = useLocation();

//   // 1. Logout Action
//   const logout = useCallback(() => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user'); // Also clear user data on logout
//     setToken(null);
//     setUser(null);
//     delete api.defaults.headers.common['Authorization'];

//     if (location.pathname !== '/login') {
//       navigate('/login');
//     }
//   }, [navigate, location.pathname]);

//   // 2. Load User on Startup
//   useEffect(() => {
//     const loadUser = async () => {
//       if (token) {
//         try {
//           api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//           const res = await api.get('/auth/me');
//           setUser(res.data);

//           if (['/', '/login', '/register'].includes(location.pathname)) {
//             navigate('/dashboard');
//           }
//         } catch (error) {
//           console.error("Session expired");
//           logout();
//         }
//       } else {
//         delete api.defaults.headers.common['Authorization'];
//       }
//       setLoading(false);
//     };

//     loadUser();
//   }, [token, logout, location.pathname, navigate]);

//   // 3. Login Action
//   const login = async (email, password) => {
//     try {
//       const res = await api.post('/auth/login', { email, password });

//       localStorage.setItem('token', res.data.token);
//       localStorage.setItem('user', JSON.stringify(res.data)); // Save user info on login
//       setToken(res.data.token);
//       setUser(res.data);

//       toast.success(`Welcome back, ${res.data.name}!`);
//       navigate('/dashboard');
//       return res.data;
//     } catch (error) {
//       const msg = error.response?.data?.message || "Invalid Credentials";
//       toast.error(msg);
//       throw error;
//     }
//   };

//   // 4. Register Action
//   const register = async (name, email, password, role = 'member') => {
//     try {
//       const res = await api.post('/auth/register', { name, email, password, role });

//       localStorage.setItem('token', res.data.token);
//       localStorage.setItem('user', JSON.stringify(res.data));
//       setToken(res.data.token);
//       setUser(res.data);

//       toast.success("Registration Successful!");
//       navigate('/dashboard');
//       return res.data;
//     } catch (error) {
//       const msg = error.response?.data?.message || "Registration Failed";
//       toast.error(msg);
//       throw error;
//     }
//   };

//   // 5. Update User Profile
//   // This handles the persistent update for the UI and the LocalStorage
//   const updateUser = async (userData) => {
//     try {
//       const res = await api.put('/users/profile', userData);

//       // CRITICAL: Update the state AND local storage
//       // This ensures Name, Height, Weight, and Photo update across the app immediately
//       setUser(res.data);
//       localStorage.setItem('user', JSON.stringify(res.data));

//       toast.success("Profile Updated Successfully!");
//       return { success: true, data: res.data };
//     } catch (error) {
//       console.error("Profile Update Error:", error.response?.data);
//       const message = error.response?.data?.message || "Server Error: Update failed";
//       toast.error(message);
//       return { success: false, error: message };
//     }
//   };

//   return (
//     <AuthContext.Provider value={{ 
//       user, 
//       token, 
//       loading, 
//       login, 
//       register, 
//       logout,
//       updateUser 
//     }}>
//       {!loading && children}
//     </AuthContext.Provider>
//   );
// };

// export default AuthContext;

import { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];

    if (location.pathname !== '/login') {
      navigate('/login');
    }
  }, [navigate, location.pathname]);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await api.get('/auth/me');
          setUser(res.data);

          if (['/', '/login', '/register'].includes(location.pathname)) {
            navigate('/dashboard');
          }
        } catch (error) {
          console.error("Session expired");
          logout();
        }
      } else {
        delete api.defaults.headers.common['Authorization'];
      }
      setLoading(false);
    };

    loadUser();
  }, [token, logout, location.pathname, navigate]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      setToken(res.data.token);
      setUser(res.data);

      toast.success(`Welcome back, ${res.data.name}!`);
      navigate('/dashboard');
      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Invalid Credentials";
      toast.error(msg);
      throw error;
    }
  };

  // Added dob, age, goal, and membershipDetails to match authController requirements
  const register = async (name, email, password, role = 'member', dob, age, goal, membershipDetails) => {
    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        role,

        dob,   // Required by backend
        age,   // Required by backend
        goal,   // Required by backend
        membershipDetails // Added: Pass plan/payment info
      });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      setToken(res.data.token);
      setUser(res.data);

      toast.success("Registration Successful!");
      navigate('/dashboard');
      return res.data;
    } catch (error) {
      // Improved error logging for debugging 400 errors
      const msg = error.response?.data?.message || "Registration Failed";
      toast.error(msg);
      throw error;
    }
  };

  const updateUser = async (userData) => {
    try {
      const res = await api.put('/users/profile', userData);
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      toast.success("Profile Updated Successfully!");
      return { success: true, data: res.data };
    } catch (error) {
      const message = error.response?.data?.message || "Update failed";
      toast.error(message);
      return { success: false, error: message };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateUser
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;