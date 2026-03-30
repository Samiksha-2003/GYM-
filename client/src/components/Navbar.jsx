import { useContext, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { FaBars, FaBell, FaSearch, FaSun, FaMoon } from 'react-icons/fa';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // --- 1. FETCH  LOGIC (Filtered by User ID) ---
  const fetchNotifications = useCallback(async () => {
    if (!user?._id) return;
    try {
      // Calls the specific route for this trainer/user
      const res = await api.get(`/notifications/${user._id}`);

      const fetchedNotifs = Array.isArray(res.data) ? res.data : (res.data.notifications || []);
      setNotifications(fetchedNotifs);

      // Calculate unread count locally for accuracy
      const unread = fetchedNotifs.filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, [user?._id]);

  useEffect(() => {
    if (user?._id) {
      fetchNotifications();
      // Auto-refresh every 10s to catch new requests instantly
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user?._id, fetchNotifications]);

  // --- 2. MARK AS READ LOGIC ---
  const handleNotificationClick = async () => {
    setShowNotifDropdown(!showNotifDropdown);
    if (!showNotifDropdown && unreadCount > 0) {
      try {
        await api.put(`/notifications/read/${user._id}`);
        setUnreadCount(0);
        fetchNotifications();
      } catch (err) {
        console.error("Error marking read:", err);
      }
    }
  };

  return (
    <header className="bg-white dark:bg-black h-24 flex items-center justify-between px-8 border-b border-gray-200 dark:border-[#222] sticky top-0 z-40 w-full transition-colors duration-300">

      {/* Left: Hamburger & Title */}
      <div className="flex items-center gap-6">
        <button
          onClick={toggleSidebar}
          className="text-gray-800 dark:text-white hover:text-[#E50914] transition p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1a1a] border border-transparent hover:border-gray-300 dark:hover:border-[#333]"
        >
          <FaBars size={28} />
        </button>
        <div className="hidden md:block">
          <h2 className="text-gray-800 dark:text-white font-extrabold text-2xl tracking-wide uppercase transition-colors">
            {user?.role === 'member' ? 'Member Panel' : 'Dashboard'}
          </h2>
        </div>
      </div>

      {/* Center: Search */}
      <div className="hidden md:flex items-center bg-gray-100 dark:bg-[#111] rounded-full px-6 py-3 w-[600px] border border-gray-300 dark:border-[#222] focus-within:border-[#E50914] transition-colors">
        <FaSearch className="text-gray-500" />
        <input
          type="text"
          placeholder="Search members, classes..."
          className="bg-transparent border-none outline-none text-gray-900 dark:text-white ml-4 w-full placeholder-gray-500 dark:placeholder-gray-600 focus:ring-0 text-lg"
        />
      </div>

      {/* Right: Icons & Notifications */}
      <div className="flex items-center gap-8">

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <FaSun className="text-yellow-400 text-xl" />
          ) : (
            <FaMoon className="text-zinc-600 text-xl" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <div onClick={handleNotificationClick} className="relative cursor-pointer hover:scale-110 transition p-2">
            <FaBell size={24} className={unreadCount > 0 ? "text-red-500" : "text-gray-400"} />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-[#E50914] text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white dark:border-black animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>

          {/* NOTIFICATION DROPDOWN */}
          {showNotifDropdown && (
            <div className="absolute right-0 top-14 w-80 bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95">
              <div className="p-4 border-b border-gray-200 dark:border-[#222] flex justify-between items-center bg-gray-50 dark:bg-[#1a1a1a]">
                <span className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Recent Alerts</span>
                <button onClick={fetchNotifications} className="text-[#E50914] text-[10px] font-black uppercase hover:underline">Refresh</button>
              </div>
              <div className="max-h-96 overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-600 text-xs italic">No notifications found.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif._id} className={`p-4 border-b border-gray-100 dark:border-[#222] hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition flex gap-3 ${!notif.read ? 'bg-red-50 dark:bg-[#E50914]/5' : ''}`}>
                      <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${!notif.read ? 'bg-[#E50914] shadow-[0_0_8px_#e50914]' : 'bg-transparent'}`}></div>
                      <div>
                        <p className={`text-sm font-bold ${!notif.read ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{notif.message}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-600 mt-1 uppercase font-black">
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
        <div className="flex items-center gap-4 pl-6 border-l border-gray-200 dark:border-[#222]">
          <div className="text-right hidden md:block">
            <p className="text-base font-bold text-gray-900 dark:text-white uppercase tracking-tighter">{user?.name}</p>
            <p className="text-[10px] text-[#E50914] font-black uppercase tracking-widest leading-none">{user?.role}</p>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-[#E50914] overflow-hidden p-0.5 shadow-[0_0_10px_#E50914]">
            <img src={user?.photo || "https://via.placeholder.com/40"} className="w-full h-full rounded-full object-cover" alt="" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;