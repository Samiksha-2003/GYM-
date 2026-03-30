import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // <--- Import Navigation
import api from '../services/api';
import { FaChartLine, FaCalendarCheck, FaUsers, FaMoneyBillWave, FaUserClock, FaArrowRight, FaSun, FaMoon } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';

const Reports = () => {

  const navigate = useNavigate(); // <--- Initialize Hook
  const { theme, toggleTheme } = useTheme();

  const [stats, setStats] = useState({
    totalRevenue: 0,
    monthlyAttendance: 0,
    totalMembers: 0,
    totalLeads: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/reports/stats');
      setStats(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load report data");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-black min-h-screen text-gray-900 dark:text-white transition-colors duration-300">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <FaChartLine className="text-blue-600" /> Analytics & Reports
        </h1>
        <button
          onClick={toggleTheme}
          className="p-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors shadow-sm"
        >
          {theme === 'dark' ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-gray-600" />}
        </button>
      </div>

      {loading ? (
        <div className="text-center p-10 text-gray-500">Loading real-time data...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* Revenue */}
          <div className="bg-white dark:bg-[#121212] p-6 rounded-xl shadow-md border-l-4 border-green-500 dark:border-l-green-600 dark:border-t dark:border-r dark:border-b dark:border-zinc-800">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-1">Total Revenue</h3>
                <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white">₹{stats.totalRevenue.toLocaleString()}</h1>
                <p className="text-xs text-green-500 mt-1">Lifetime Earnings</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 dark:text-green-400"><FaMoneyBillWave size={24} /></div>
            </div>
          </div>

          {/* --- CLICKABLE INQUIRIES CARD --- */}
          <div
            onClick={() => navigate('/leads')} // <--- Redirects to Leads Page
            className="bg-white dark:bg-[#121212] p-6 rounded-xl shadow-md border-l-4 border-orange-500 dark:border-l-orange-600 dark:border-t dark:border-r dark:border-b dark:border-zinc-800 cursor-pointer hover:shadow-lg hover:bg-orange-50 dark:hover:bg-zinc-900 transition-all group relative"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-1 group-hover:text-orange-700 dark:group-hover:text-orange-400">Total Inquiries</h3>
                <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white">{stats.totalLeads}</h1>
                <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                  Click to view details <FaArrowRight size={10} />
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400 group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50 transition">
                <FaUserClock size={24} />
              </div>
            </div>
          </div>
          {/* ------------------------------- */}

          {/* Attendance */}
          <div className="bg-white dark:bg-[#121212] p-6 rounded-xl shadow-md border-l-4 border-blue-500 dark:border-l-blue-600 dark:border-t dark:border-r dark:border-b dark:border-zinc-800">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-1">Monthly Attendance</h3>
                <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white">{stats.monthlyAttendance}</h1>
                <p className="text-xs text-blue-500 mt-1">Member Check-ins</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400"><FaCalendarCheck size={24} /></div>
            </div>
          </div>

          {/* Members */}
          <div
            onClick={() => navigate('/members')}
            className="bg-white dark:bg-[#121212] p-6 rounded-xl shadow-md border-l-4 border-purple-500 dark:border-l-purple-600 dark:border-t dark:border-r dark:border-b dark:border-zinc-800 cursor-pointer hover:shadow-lg hover:bg-purple-50 dark:hover:bg-zinc-900 transition-all group"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-gray-500 dark:text-zinc-500 font-bold uppercase text-sm mb-1 group-hover:text-purple-700 dark:group-hover:text-purple-400">Active Members</h3>
                <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white">{stats.totalMembers}</h1>
                <p className="text-xs text-purple-500 mt-1 flex items-center gap-1">
                  Manage Members <FaArrowRight size={10} />
                </p>
              </div>
              <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full text-purple-600 dark:text-purple-400 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition">
                <FaUsers size={30} />
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Reports;