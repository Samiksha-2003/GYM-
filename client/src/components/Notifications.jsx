import { useContext, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { FaBars, FaBell } from 'react-icons/fa';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // --- UPDATED FETCH LOGIC (User Specific) ---
  const fetchNotifications = useCallback(async () => {
    // Only fetch if a user is logged in to avoid 401/404 errors
    if (!user?._id) return;

    try {
      // 1. Fetch notifications specifically for THIS trainer/member
      const res = await api.get(`/notifications/${user._id}`);
      
      // Support both array response or object with notifications key
      const fetchedNotifs = Array.isArray(res.data) ? res.data : (res.data.notifications || []);
      setNotifications(fetchedNotifs);
      
      // Calculate unread count locally based on the 'read' status in DB
      const unread = fetchedNotifs.filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error("Failed to fetch user-specific notifications:", err);
    }
  }, [user?._id]);

  useEffect(() => {
    if (user?._id) {
      fetchNotifications();
      // Auto-refresh every 10 seconds to catch Sanika's request instantly
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user?._id, fetchNotifications]);

  // --- UPDATED MARK AS READ LOGIC ---
  const handleNotificationClick = async () => {
    setShowNotifDropdown(!showNotifDropdown);
    
    // Only trigger mark-as-read if opening the dropdown and there are unread items
    if (!showNotifDropdown && unreadCount > 0) {
      try {
        // Pointing to user-specific read endpoint
        await api.put(`/notifications/read/${user._id}`);
        setUnreadCount(0); // Clear badge locally immediately for better UX
        fetchNotifications(); // Refresh list to update UI styles
      } catch (err) { 
        console.error("Error updating notification status:", err); 
      }
    }
  };

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="bg-gray-900 text-white shadow-md h-20 flex items-center justify-between px-6 sticky top-0 z-50">
      
      {/* Left Side */}
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="md:hidden text-gray-300 hover:text-white">
          <FaBars size={24} />
        </button>
        <h1 className="text-xl font-bold tracking-wide uppercase hidden md:block italic">
          GYMPRO <span className="text-red-600 text-sm font-black not-italic ml-2 tracking-tighter uppercase">Manager</span>
        </h1>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">
        
        {/* Notifications */}
        <div className="relative">
          <div onClick={handleNotificationClick} className="relative cursor-pointer hover:bg-gray-800 p-2 rounded-full transition">
             <FaBell size={20} className={`${unreadCount > 0 ? 'text-white' : 'text-gray-400'} hover:text-white`} />
             {unreadCount > 0 && (
               <span className="absolute top-1 right-1 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border-2 border-gray-900 animate-bounce">
                 {unreadCount}
               </span>
             )}
          </div>
          
          {/* Dropdown */}
          {showNotifDropdown && (
            <div className="absolute right-0 top-12 w-80 bg-[#121212] text-white rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden z-50 animate-in fade-in zoom-in-95">
              <div className="px-4 py-3 font-black text-[10px] uppercase tracking-widest border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
                <span>Recent Notifications</span>
                <span className="text-red-500 cursor-pointer hover:text-red-400" onClick={fetchNotifications}>Refresh</span>
              </div>
              <div className="max-h-80 overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-zinc-500 text-xs italic">No new alerts.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif._id} className={`px-4 py-4 border-b border-zinc-800 hover:bg-zinc-900 transition text-xs flex gap-3 ${!notif.read ? 'bg-red-600/5' : ''}`}>
                      {/* Unread Indicator Dot */}
                      <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${!notif.read ? 'bg-red-600 shadow-[0_0_8px_#dc2626]' : 'bg-transparent'}`}></div>
                      <div>
                        <p className={`font-bold ${!notif.read ? 'text-white' : 'text-zinc-400'}`}>{notif.message}</p>
                        <p className="text-[10px] text-zinc-600 mt-1 uppercase font-black">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setShowDropdown(!showDropdown)}>
          <div className="hidden md:block text-right">
             <p className="text-xs font-black text-white leading-tight uppercase tracking-tighter">{user?.name}</p>
             <span className="text-[9px] font-black text-red-600 uppercase tracking-widest leading-none">{user?.role}</span>
          </div>
          {user?.photo ? (
            <img src={user.photo} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 border-zinc-800 group-hover:border-red-600 transition" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-white font-black text-xs border border-zinc-700 group-hover:border-red-600 transition">
              {initials}
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;