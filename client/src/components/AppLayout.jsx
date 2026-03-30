import { useState, useEffect, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import api from '../services/api';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { AuthContext } from '../context/AuthContext';

const AppLayout = () => {
  const { user } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (user && (user.role === 'admin' || user.role === 'trainer')) {
        try {
          const res = await api.get('/notifications');
          // Filter for only 'pending' status notifications
          const pending = res.data.filter(note => note.status === 'pending');
          setUnreadCount(pending.length);
        } catch (err) {
          console.error("Notification sync failed");
        }
      }
    };

    fetchNotifications();
    // Refresh every 30 seconds to keep the feed live
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden relative">
      <Sidebar 
        isOpen={isSidebarOpen} 
        closeSidebar={() => setIsSidebarOpen(false)} 
        unreadCount={unreadCount} 
      />
      <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-black">
        <Outlet />
      </main>
    </div>
  );
};