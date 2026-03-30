import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaUserTie, FaDumbbell, FaRupeeSign, FaPlus, FaCalendarPlus, FaCogs, FaSun, FaMoon, FaExclamationCircle } from 'react-icons/fa';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../context/ThemeContext';
import io from 'socket.io-client';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  // Revenue Data State
  const [revenueData, setRevenueData] = React.useState({ total: 0, chart: [] });

  React.useEffect(() => {
    const fetchRevenue = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/payments/revenue', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        setRevenueData({
          total: json.totalRevenue || 0,
          chart: json.chartData || []
        });
      } catch (err) { console.error("Failed to fetch revenue", err); }
    };
    fetchRevenue();
  }, []);

  const [assignments, setAssignments] = React.useState([]);

  React.useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/admin/assignments', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (Array.isArray(json)) setAssignments(json);
      } catch (err) { console.error(err); }
    };
    fetchAssignments();
  }, []);

  // --- UNPAID MEMBERS & SOCKET LOGIC ---
  const [unpaidUsers, setUnpaidUsers] = React.useState([]);

  React.useEffect(() => {
    // 1. Fetch Users & Filter Unpaid
    const fetchUnpaid = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/users?role=member', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const users = await res.json();
        // Filter: No plan OR status not active
        const unpaid = users.filter(u => !u.membershipDetails?.plan || u.membershipDetails?.status !== 'Active');
        setUnpaidUsers(unpaid);
      } catch (e) { console.error("Failed to fetch users", e); }
    };
    fetchUnpaid();

    // 2. Socket.IO Listener
    const socket = io('http://localhost:5001');
    socket.on('payment_success', (data) => {
      toast.success(data.message, { autoClose: 5000, icon: "💰" });
      // Refresh revenue data on new payment
      // fetchRevenue(); // Ideal, but need to hoist fetchRevenue or use SWR/Query
    });

    return () => socket.disconnect();
  }, []);

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Date: FRI JAN 30 2026 | 12:30:45 PM
  const formattedTime = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase() + ' | ' + currentTime.toLocaleTimeString('en-US');

  return (
    <div className="p-8 bg-gray-50 dark:bg-black min-h-screen text-gray-900 dark:text-white font-sans transition-colors duration-300">
      {/* Header Section */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Admin Control</h1>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Gym Management System</p>
        </div>
        <p className="text-red-600 font-bold text-sm uppercase italic hidden md:block">
          {formattedTime}
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Members', val: '6', icon: <FaUsers /> },
          { label: 'Active Trainers', val: '2', icon: <FaUserTie /> },
          { label: 'Total Classes', val: '1', icon: <FaDumbbell /> },
          { label: 'Revenue (INR)', val: `₹${revenueData.total.toLocaleString()}`, icon: <FaRupeeSign /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-[#0f0f0f] border border-gray-100 dark:border-zinc-900 p-6 rounded-2xl flex justify-between items-center shadow-md dark:shadow-2xl transition-colors">
            <div>
              <p className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">{stat.label}</p>
              <h2 className="text-2xl font-bold mt-1 tracking-tight">{stat.val}</h2>
            </div>
            <div className="text-2xl text-gray-800 dark:text-zinc-800">{stat.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN: Revenue + Activity Log */}
        <div className="lg:col-span-2 space-y-8">

          {/* Revenue Analytics Chart */}
          <div className="bg-white dark:bg-[#0f0f0f] border border-gray-100 dark:border-zinc-900 p-8 rounded-[2.5rem] relative overflow-hidden shadow-xl dark:shadow-2xl transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest">Revenue Analytics</h3>
              <span className="text-[10px] font-bold text-red-600 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span> THIS WEEK
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData.chart.length > 0 ? revenueData.chart : [{ name: 'No Data', revenue: 0 }]}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E50914" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E50914" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#000' : '#fff', borderColor: theme === 'dark' ? '#333' : '#eee', borderRadius: '10px', fontSize: '12px', color: theme === 'dark' ? '#fff' : '#000' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#E50914" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* UNPAID MEMBERS ALERT SECTION */}
          {unpaidUsers.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-8 rounded-[2.5rem] shadow-lg">
              <h3 className="text-sm font-black uppercase tracking-widest mb-4 text-red-600 flex items-center gap-2"><FaExclamationCircle /> Unpaid Members ({unpaidUsers.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] text-red-400 uppercase tracking-widest"><th className="pb-2">Name</th><th className="pb-2">Email</th><th className="pb-2">Joined</th></tr>
                  </thead>
                  <tbody className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {unpaidUsers.slice(0, 5).map(u => (
                      <tr key={u._id} className="border-b border-red-100 dark:border-red-900/20 last:border-0 hover:bg-white/50 dark:hover:bg-black/20">
                        <td className="py-3">{u.name}</td>
                        <td className="py-3">{u.email}</td>
                        <td className="py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {unpaidUsers.length > 5 && <p className="text-[10px] text-red-500 mt-2 font-bold italic text-center">+{unpaidUsers.length - 5} more...</p>}
            </div>
          )}

          {/* RECENT ACTIVITY TABLE */}
          <div className="bg-white dark:bg-[#0f0f0f] border border-gray-100 dark:border-zinc-900 p-8 rounded-[2.5rem] shadow-xl dark:shadow-2xl transition-colors">
            <h3 className="text-sm font-black uppercase tracking-widest mb-6">Recent Trainer Activity</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase tracking-widest border-b border-gray-100 dark:border-zinc-800">
                    <th className="pb-4 font-black">Trainer</th>
                    <th className="pb-4 font-black">Client</th>
                    <th className="pb-4 font-black">Action</th>
                    <th className="pb-4 font-black text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-bold text-gray-800 dark:text-gray-200">
                  {assignments.length > 0 ? (
                    assignments.map((log) => (
                      <tr key={log.id} className="border-b border-gray-50 dark:border-zinc-900 last:border-0 hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition-colors">
                        <td className="py-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-black">{log.trainer.charAt(0)}</div>
                          {log.trainer}
                        </td>
                        <td className="py-4">{log.client}</td>
                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-black text-white ${log.type === 'Diet Plan' ? 'bg-green-600' : 'bg-red-600'}`}>
                            {log.type}
                          </span>
                        </td>
                        <td className="py-4 text-right text-gray-400 dark:text-zinc-600 font-medium">
                          {new Date(log.date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-gray-400 italic font-medium">No recent assignments found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Enabled Quick Actions */}
        <div className="bg-white dark:bg-[#0f0f0f] border border-gray-100 dark:border-zinc-900 p-8 rounded-[2.5rem] shadow-xl dark:shadow-2xl transition-colors h-fit">
          <h3 className="text-sm font-black uppercase tracking-widest mb-8">Quick Actions</h3>
          <div className="space-y-4">
            <button onClick={() => navigate('/members')} className="w-full bg-gray-50 dark:bg-[#161616] hover:bg-red-50 dark:hover:bg-[#E50914] p-5 rounded-2xl text-left transition-all group flex items-center gap-4 border border-gray-200 dark:border-zinc-800 hover:border-red-500">
              <div className="bg-white dark:bg-black p-3 rounded-xl group-hover:bg-white group-hover:text-black transition-colors shadow-sm dark:shadow-none"><FaPlus size={14} /></div>
              <div><p className="text-sm font-black uppercase tracking-tighter">Add Member</p><p className="text-[10px] text-gray-500 dark:text-zinc-500 group-hover:text-black dark:group-hover:text-white/70 font-bold uppercase">Register new user</p></div>
            </button>
            <button onClick={() => navigate('/classes')} className="w-full bg-gray-50 dark:bg-[#161616] hover:bg-red-50 dark:hover:bg-[#E50914] p-5 rounded-2xl text-left transition-all group flex items-center gap-4 border border-gray-200 dark:border-zinc-800 hover:border-red-500">
              <div className="bg-white dark:bg-black p-3 rounded-xl group-hover:bg-white group-hover:text-black transition-colors shadow-sm dark:shadow-none"><FaCalendarPlus size={14} /></div>
              <div><p className="text-sm font-black uppercase tracking-tighter">Schedule Class</p><p className="text-[10px] text-gray-500 dark:text-zinc-500 group-hover:text-black dark:group-hover:text-white/70 font-bold uppercase">Create new session</p></div>
            </button>
            <button onClick={() => navigate('/settings')} className="w-full bg-gray-50 dark:bg-[#161616] hover:bg-red-50 dark:hover:bg-[#E50914] p-5 rounded-2xl text-left transition-all group flex items-center gap-4 border border-gray-200 dark:border-zinc-800 hover:border-red-500">
              <div className="bg-white dark:bg-black p-3 rounded-xl group-hover:bg-white group-hover:text-black transition-colors shadow-sm dark:shadow-none"><FaCogs size={14} /></div>
              <div><p className="text-sm font-black uppercase tracking-tighter">System Settings</p><p className="text-[10px] text-gray-500 dark:text-zinc-500 group-hover:text-black dark:group-hover:text-white/70 font-bold uppercase">Configure details</p></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;