import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaUserCheck, FaClock, FaHistory, FaIdBadge } from 'react-icons/fa';

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const [manualId, setManualId] = useState('');
  const [attendanceLog, setAttendanceLog] = useState([]);
  const [selectedDate, setSelectedDate] = useState(''); // Filter State

  // --- 1. ADMIN ACTION: MARK PRESENT ---
  const handleCheckIn = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/attendance/checkin', { memberId: manualId });
      toast.success(`Check-in Successful!`);
      setManualId('');
      fetchLogs(); // Refresh
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in Failed');
    }
  };

  // --- 2. FETCH LOGS (Dynamic) ---
  const fetchLogs = async () => {
    try {
      let endpoint = '/attendance/today'; // Default
      let params = {};

      if (user?.role === 'member') {
        endpoint = '/attendance/my-history';
      } else {
        // If a date is selected, use history endpoint
        if (selectedDate) {
          endpoint = '/attendance/history';
          params = { date: selectedDate };
        } else {
          // If NO date selected, verify if we want ALL history or just TODAY?
          // User Request: "store past present data". 
          // Let's assume default is EVERYTHING (History) sorted descending.
          endpoint = '/attendance/history';
        }
      }

      const res = await api.get(endpoint, { params });
      setAttendanceLog(res.data);
    } catch (err) {
      console.error("Failed to fetch logs");
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [user, selectedDate]);



  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-8 lg:p-12 transition-colors duration-300">
      {/* Dynamic Header based on Role */}
      <div className="mb-12">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white">
          {user?.role === 'member' ? 'MY' : 'ATTENDANCE'} <span className="text-red-600">CENTER</span>
        </h1>
        <p className="text-gray-500 dark:text-zinc-500 uppercase text-[10px] font-bold tracking-widest mt-2">
          {user?.role === 'member' ? 'Monitor your consistency and progress.' : 'Manage live entry and track member flow.'}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* --- LEFT COLUMN: ACTION/ID CARD --- */}
        <div className="lg:col-span-1">
          {user?.role === 'member' ? (
            /* --- MEMBER VIEW: VIRTUAL GYM ID --- */
            <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-zinc-800 p-8 rounded-[2.5rem] text-center shadow-lg dark:shadow-2xl relative overflow-hidden group transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-bl-[100px] group-hover:bg-red-600/10 transition"></div>
              <FaIdBadge className="text-red-600 text-4xl mx-auto mb-6" />
              <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-2">Member ID</h2>
              <div className="bg-gray-100 dark:bg-black py-8 rounded-3xl border border-gray-200 dark:border-zinc-800 mb-6 transition-colors duration-300">
                <span className="text-5xl font-black tracking-tighter text-gray-900 dark:text-white">
                  {user.memberId || "NEW"}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-zinc-600 font-bold uppercase tracking-widest">Scan at Entry Gate</p>
            </div>
          ) : (
            /* --- ADMIN VIEW: CHECK-IN FORM --- */
            <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-zinc-800 p-10 rounded-[2.5rem] shadow-lg dark:shadow-2xl transition-all duration-300">
              <h2 className="text-xl font-black uppercase italic mb-8 flex items-center gap-3 text-gray-900 dark:text-white">
                <FaUserCheck className="text-red-600" /> Manual Entry
              </h2>
              <form onSubmit={handleCheckIn} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Enter Member ID</label>
                  <input
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 p-5 rounded-2xl text-2xl font-black text-gray-900 dark:text-white outline-none focus:border-red-600 transition uppercase placeholder-gray-300 dark:placeholder-zinc-700"
                    placeholder="E.G. S001"
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value.toUpperCase())}
                    required
                  />
                </div>
                <button className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition shadow-xl shadow-red-900/20">
                  Mark Present
                </button>
              </form>
            </div>
          )}
        </div>

        {/* --- RIGHT COLUMN: ATTENDANCE LOG/HISTORY --- */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-zinc-800 rounded-[2.5rem] overflow-hidden shadow-lg dark:shadow-2xl transition-all duration-300">
            <div className="p-8 border-b border-gray-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center bg-gray-50/50 dark:bg-zinc-900/20 gap-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-zinc-400 flex items-center gap-2">
                <FaHistory className="text-red-600" /> {user?.role === 'member' ? 'My Consistency' : 'Entry Log'}
              </h2>

              {/* FILTER BUTTON / INPUT */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-gray-400 dark:text-zinc-600">Filter Date:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-white dark:bg-black border border-gray-200 dark:border-zinc-700 rounded-lg px-3 py-1 text-xs font-bold text-gray-900 dark:text-white outline-none focus:border-red-600 cursor-pointer"
                />
                {selectedDate && <button onClick={() => setSelectedDate('')} className="bg-gray-200 dark:bg-zinc-800 p-1.5 rounded-md hover:bg-gray-300 transition text-[10px]"><FaTimes /></button>}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 dark:bg-zinc-900/50 text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-zinc-600">
                  <tr>
                    <th className="px-8 py-4">Date</th>
                    <th className="px-8 py-4">{user?.role === 'member' ? 'Day' : 'Member'}</th>
                    <th className="px-8 py-4">Check-In Time</th>
                    <th className="px-8 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/30">
                  {attendanceLog.map((log, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition group">
                      <td className="px-8 py-5 text-gray-500 dark:text-zinc-400 text-xs font-bold">
                        {new Date(log.date).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-5 text-gray-900 dark:text-white text-xs font-black uppercase">
                        {user?.role === 'member' ? new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(log.date)) : log.memberName}
                      </td>
                      <td className="px-8 py-5">
                        <span className="flex items-center gap-2 text-red-600 text-xs font-black">
                          <FaClock className="opacity-50" /> {log.time}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <span className="bg-green-100 dark:bg-green-600/10 text-green-600 dark:text-green-500 text-[9px] font-black px-3 py-1 rounded-full border border-green-200 dark:border-green-600/20 uppercase tracking-tighter">Present</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attendanceLog.length === 0 && (
                <div className="p-20 text-center text-gray-400 dark:text-zinc-700 font-black uppercase tracking-widest text-xs">No records found.</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Attendance;