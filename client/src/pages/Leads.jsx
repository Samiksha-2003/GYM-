import { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  FaTrash, FaPhone, FaWhatsapp, FaSearch,
  FaUserClock, FaCheckCircle, FaChartLine
} from 'react-icons/fa';

const Leads = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch Inquiries on Load
  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    try {
      // Ensure this endpoint matches your backend route (e.g., /inquiries or /leads/all)
      const res = await api.get('/inquiries');
      setInquiries(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load leads');
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this lead?")) return;
    try {
      await api.delete(`/inquiries/${id}`);
      setInquiries(inquiries.filter(i => i._id !== id));
      toast.success('Lead removed successfully');
    } catch (err) {
      toast.error('Failed to delete lead');
    }
  };

  // Filter leads based on search
  const filteredInquiries = inquiries.filter(inq =>
    inq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inq.phone?.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-8 font-sans pb-24 transition-colors duration-300">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3 text-gray-900 dark:text-white">
            NEW LEADS <span className="text-red-600">&</span> INQUIRIES
          </h1>
          <div className="h-1.5 w-40 bg-red-600 mt-2 rounded-full shadow-[0_0_15px_rgba(229,9,20,0.5)]"></div>
          <p className="text-gray-500 dark:text-zinc-500 text-xs font-bold uppercase tracking-widest mt-2">
            Manage your potential clients and trial requests
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80 group">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 group-focus-within:text-red-600 transition-colors" />
          <input
            type="text"
            placeholder="Search Name or Phone..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#121212] border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-600 text-sm font-bold transition-all shadow-inner text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Total Leads */}
        <div className="bg-white dark:bg-[#0f0f0f] p-6 rounded-[2rem] border border-gray-200 dark:border-zinc-900 shadow-xl flex items-center justify-between group hover:border-red-600 transition-all">
          <div>
            <h3 className="text-gray-400 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Leads</h3>
            <p className="text-3xl font-black italic text-gray-900 dark:text-white">{inquiries.length}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
            <FaUserClock size={20} />
          </div>
        </div>

        {/* Weight Loss Goals */}
        <div className="bg-white dark:bg-[#0f0f0f] p-6 rounded-[2rem] border border-gray-200 dark:border-zinc-900 shadow-xl flex items-center justify-between group hover:border-blue-500 transition-all">
          <div>
            <h3 className="text-gray-400 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Weight Loss</h3>
            <p className="text-3xl font-black italic text-gray-900 dark:text-white">
              {inquiries.filter(i => i.goal === 'Weight Loss').length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
            <FaChartLine size={20} />
          </div>
        </div>

        {/* Today's Leads */}
        <div className="bg-white dark:bg-[#0f0f0f] p-6 rounded-[2rem] border border-gray-200 dark:border-zinc-900 shadow-xl flex items-center justify-between group hover:border-green-500 transition-all">
          <div>
            <h3 className="text-gray-400 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">New Today</h3>
            <p className="text-3xl font-black italic text-gray-900 dark:text-white">
              {inquiries.filter(i => i.createdAt && new Date(i.createdAt).toDateString() === new Date().toDateString()).length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
            <FaCheckCircle size={20} />
          </div>
        </div>
      </div>

      {/* LEADS TABLE */}
      <div className="bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-zinc-900 rounded-[2.5rem] overflow-hidden shadow-2xl dark:shadow-none">
        {loading ? (
          <div className="p-12 text-center text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-widest animate-pulse">
            Loading data...
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-zinc-600 font-bold uppercase tracking-widest">
            No leads found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100 dark:bg-[#161616] text-gray-400 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest border-b border-gray-200 dark:border-zinc-800">
                <tr>
                  <th className="py-6 px-8">Date Joined</th>
                  <th className="py-6 px-8">Client Name</th>
                  <th className="py-6 px-8">Contact Info</th>
                  <th className="py-6 px-8">Fitness Goal</th>
                  <th className="py-6 px-8 text-center">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-900">
                {filteredInquiries.map((inq) => (
                  <tr key={inq._id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors group">

                    {/* DATE (Safe Check Added) */}
                    <td className="py-6 px-8 font-bold text-gray-500 dark:text-zinc-400 text-xs">
                      {inq.createdAt
                        ? new Date(inq.createdAt).toLocaleDateString()
                        : <span className="text-gray-400 dark:text-zinc-600 italic">N/A</span>}
                    </td>

                    {/* NAME */}
                    <td className="py-6 px-8">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-black text-gray-700 dark:text-white border border-gray-200 dark:border-zinc-700">
                          {inq.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-gray-900 dark:text-white text-sm">{inq.name}</span>
                      </div>
                    </td>

                    {/* CONTACT (WhatsApp & Phone) */}
                    <td className="py-6 px-8">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-500 dark:text-zinc-300">{inq.phone}</span>
                        {inq.phone && (
                          <a
                            href={`https://wa.me/${inq.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-green-500 hover:text-green-400 transition-colors hover:scale-110"
                            title="Chat on WhatsApp"
                          >
                            <FaWhatsapp size={18} />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* GOAL BADGE */}
                    <td className="py-6 px-8">
                      <span className={`py-1.5 px-3 rounded-lg text-[9px] font-black uppercase tracking-wider border ${inq.goal === 'Weight Loss' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                          inq.goal === 'Muscle Gain' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                            'bg-green-500/10 text-green-500 border-green-500/20'
                        }`}>
                        {inq.goal || 'General'}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="py-6 px-8 text-center">
                      <div className="flex item-center justify-center gap-3">
                        <a
                          href={`tel:${inq.phone}`}
                          className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-zinc-800 text-blue-500 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all border border-gray-200 dark:border-zinc-700"
                          title="Call Now"
                        >
                          <FaPhone size={12} />
                        </a>
                        <button
                          onClick={() => handleDelete(inq._id)}
                          className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-zinc-800 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all border border-gray-200 dark:border-zinc-700 hover:border-red-600"
                          title="Delete Lead"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leads;