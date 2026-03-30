// import { useContext } from 'react';
// import { Navigate, useLocation } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';

// const PrivateRoute = ({ children, roles }) => {
//   const { user, token, loading } = useContext(AuthContext);
//   const location = useLocation();

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   // If no token or user, redirect to login but save the current location
//   if (!token || !user) {
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   // If roles are specified and user role doesn't match, redirect to dashboard
//   if (roles && !roles.includes(user.role)) {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return children;
// };

// export default PrivateRoute;

import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PrivateRoute = () => {
  const { user, loading } = useContext(AuthContext);

  // 1. While checking if user is logged in, show a Loading Spinner
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#E50914]"></div>
      </div>
    );
  }

  // 2. If valid user, show the App Layout (Outlet)
  // 3. If not, redirect to Login
  return user ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;