
// import { Link, useLocation, useNavigate } from 'react-router-dom';
// import { useContext } from 'react';
// import { AuthContext } from '../context/AuthContext';
// import {
//   FaHome, FaUsers, FaUserTie, FaDumbbell,
//   FaClipboardList, FaMoneyBillWave, FaChartLine,
//   FaCogs, FaCalendarCheck, FaSignOutAlt, FaUserClock, FaTimes
// } from 'react-icons/fa';

// const Sidebar = ({ isOpen, closeSidebar }) => {
//   const { user, logout } = useContext(AuthContext);
//   const location = useLocation();
//   const navigate = useNavigate();

//   const menuItems = [
//     { name: 'Dashboard', path: '/dashboard', icon: <FaHome />, roles: ['admin', 'trainer', 'member'] },
//     { name: 'Leads', path: '/leads', icon: <FaUserClock />, roles: ['admin'] },
//     { name: 'Members', path: '/members', icon: <FaUsers />, roles: ['admin'] },
//     { name: 'Trainers', path: '/trainers', icon: <FaUserTie />, roles: ['admin'] },
//     { name: 'Classes', path: '/classes', icon: <FaCalendarCheck />, roles: ['admin', 'trainer', 'member'] },
//     { name: 'Attendance', path: '/attendance', icon: <FaClipboardList />, roles: ['admin', 'trainer', 'member'] },
//     { name: 'Plans', path: '/plans', icon: <FaDumbbell />, roles: ['admin', 'member'] },
//     { name: 'Payments', path: '/payments', icon: <FaMoneyBillWave />, roles: ['admin', 'member'] },
//     { name: 'Reports & Analytics', path: '/admin/reports', icon: <FaChartLine />, roles: ['admin'] },
//     { name: 'Settings', path: '/settings', icon: <FaCogs />, roles: ['admin','trainer','member'] },
//   ];

//   const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

//   return (
//     // FIXED POSITION DRAWER (Z-50 to sit on top of everything)
//     <aside 
//       className={`fixed top-0 left-0 h-full w-80 bg-[#0a0a0a] border-r border-[#222] z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${
//         isOpen ? 'translate-x-0' : '-translate-x-full'
//       }`}
//     >

//       {/* Header with Close Button */}
//       <div className="h-24 flex items-center justify-between px-8 border-b border-[#222]">
//         <h1 className="text-3xl font-extrabold text-white tracking-tighter">
//           GYM<span className="text-[#E50914]">PRO</span>
//         </h1>
//         {/* Close Button (X) */}
//         <button onClick={closeSidebar} className="text-white hover:text-[#E50914] transition p-2">
//           <FaTimes size={28} />
//         </button>
//       </div>

//       {/* Menu Items */}
//       <nav className="flex-1 py-8 px-6 space-y-3 overflow-y-auto">
//         {filteredItems.map((item) => {
//           const active = location.pathname === item.path;
//           return (
//             <Link
//               key={item.path}
//               to={item.path}
//               onClick={closeSidebar} // Close drawer when link clicked
//               className={`flex items-center gap-5 px-5 py-4 rounded-xl transition-all duration-200 group ${
//                 active 
//                   ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/50' 
//                   : 'text-white hover:bg-[#1a1a1a] hover:text-[#E50914]'
//               }`}
//             >
//               <span className={`text-2xl ${active ? 'text-white' : 'text-gray-400 group-hover:text-[#E50914]'}`}>
//                 {item.icon}
//               </span>
//               <span className="font-bold text-lg tracking-wide">
//                 {item.name}
//               </span>
//             </Link>
//           );
//         })}
//       </nav>

//       {/* Footer */}
//       <div className="p-8 border-t border-[#222] bg-[#0a0a0a]">
//          <div className="flex items-center gap-4 mb-6">
//             <img 
//               src={user?.photo || "https://via.placeholder.com/40"} 
//               alt="" 
//               className="w-12 h-12 rounded-full object-cover border-2 border-[#E50914]" 
//             />
//             <div>
//               <p className="text-lg font-bold text-white">{user?.name}</p>
//               <p className="text-sm text-[#E50914] font-bold uppercase">{user?.role}</p>
//             </div>
//          </div>
//          <button 
//            onClick={() => { logout(); navigate('/login'); }} 
//            className="w-full flex items-center justify-center gap-3 bg-[#1a1a1a] hover:bg-[#E50914] text-white py-4 rounded-xl font-bold text-base transition-all border border-[#333] hover:border-[#E50914]"
//          >
//            <FaSignOutAlt /> Sign Out
//          </button>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import {
  FaHome, FaUsers, FaUserTie, FaDumbbell,
  FaClipboardList, FaMoneyBillWave, FaChartLine,
  FaCogs, FaCalendarCheck, FaSignOutAlt, FaUserClock, FaTimes
} from 'react-icons/fa';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FaHome />, roles: ['admin', 'trainer', 'member'] },
    { name: 'Leads', path: '/leads', icon: <FaUserClock />, roles: ['admin'] },
    { name: 'Members', path: '/members', icon: <FaUsers />, roles: ['admin'] },
    { name: 'Trainers', path: '/trainers', icon: <FaUserTie />, roles: ['admin'] },
    { name: 'Classes', path: '/classes', icon: <FaCalendarCheck />, roles: ['admin', 'trainer', 'member'] },
    { name: 'Attendance', path: '/attendance', icon: <FaClipboardList />, roles: ['admin', 'trainer', 'member'] },
    { name: 'Plans', path: '/plans', icon: <FaDumbbell />, roles: ['admin', 'member'] },
    { name: 'Payments', path: '/payments', icon: <FaMoneyBillWave />, roles: ['admin', 'member'] },

    // NEW: Updated naming and icon for Analytics
    {
      name: 'Reports & Analytics',
      path: '/admin/reports',
      icon: <FaChartLine />,
      roles: ['admin']
    },

    { name: 'Settings', path: '/settings', icon: <FaCogs />, roles: ['admin', 'trainer', 'member'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside
      className={`fixed top-0 left-0 h-full w-80 bg-white dark:bg-[#0a0a0a] border-r border-gray-200 dark:border-[#222] z-50 flex flex-col transform transition-transform duration-300 shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >

      {/* FIXED HEADER: Always visible */}
      <div className="h-24 flex-shrink-0 flex items-center justify-between px-8 border-b border-gray-200 dark:border-[#222]">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tighter">
          GYM<span className="text-[#E50914]">PRO</span>
        </h1>
        <button onClick={closeSidebar} className="text-gray-500 dark:text-white hover:text-[#E50914] transition p-2">
          <FaTimes size={28} />
        </button>
      </div>

      {/* SCROLLABLE NAV: Contains the menu items */}
      <nav className="flex-1 py-8 px-6 space-y-3 overflow-y-auto custom-sidebar-scrollbar">
        {filteredItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={`flex items-center gap-5 px-5 py-4 rounded-xl transition-all duration-200 group ${active
                  ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/50'
                  : 'text-gray-600 dark:text-white hover:bg-gray-100 dark:hover:bg-[#1a1a1a] hover:text-[#E50914]'
                }`}
            >
              <span className={`text-2xl ${active ? 'text-white' : 'text-gray-400 group-hover:text-[#E50914]'}`}>
                {item.icon}
              </span>
              <span className="font-bold text-lg tracking-wide">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* FIXED FOOTER: Profile and Sign Out */}
      <div className="p-8 border-t border-gray-200 dark:border-[#222] bg-gray-50 dark:bg-[#0a0a0a] flex-shrink-0">
        <div className="flex items-center gap-4 mb-6">
          <img
            src={user?.photo || "https://via.placeholder.com/40"}
            alt=""
            className="w-12 h-12 rounded-full object-cover border-2 border-[#E50914]"
          />
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{user?.name}</p>
            <p className="text-sm text-[#E50914] font-bold uppercase tracking-widest">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#1a1a1a] hover:bg-[#E50914] text-gray-900 dark:text-white hover:text-white py-4 rounded-xl font-bold text-base transition-all border border-gray-200 dark:border-[#333] hover:border-[#E50914]"
        >
          <FaSignOutAlt /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;