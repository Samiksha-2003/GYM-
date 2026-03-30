import { useEffect, useState } from 'react';
import api from '../services/api';
import { formatDate } from '../utils/formatDate'; // Optional helper, or use new Date()
import { FaSearch, FaFileInvoiceDollar, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Fetch Payments on Load
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      setPayments(res.data);
    } catch (err) {
      console.error("Error fetching payments", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  const filteredPayments = payments.filter(p =>
    p.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.paymentId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-gray-50 dark:bg-black min-h-screen text-gray-900 dark:text-white transition-colors duration-300">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
        <FaFileInvoiceDollar className="text-blue-600" /> Payment History
      </h1>

      {/* Search Bar */}
      <div className="bg-white dark:bg-[#121212] p-4 rounded shadow mb-6 flex items-center gap-2 max-w-md border border-gray-200 dark:border-zinc-800">
        <FaSearch className="text-gray-400 dark:text-zinc-500" />
        <input
          type="text"
          placeholder="Search by Member Name or Transaction ID..."
          className="w-full outline-none text-gray-600 dark:text-white bg-transparent"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-[#121212] rounded-lg shadow overflow-hidden border border-gray-200 dark:border-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-zinc-400 uppercase text-sm font-bold">
            <tr>
              <th className="p-4 border-b dark:border-zinc-800">Date</th>
              <th className="p-4 border-b dark:border-zinc-800">Member</th>
              <th className="p-4 border-b dark:border-zinc-800">Amount</th>
              <th className="p-4 border-b dark:border-zinc-800">Transaction ID</th>
              <th className="p-4 border-b dark:border-zinc-800">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Loading records...</td></tr>
            ) : filteredPayments.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">No payment records found.</td></tr>
            ) : (
              filteredPayments.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 border-b dark:border-zinc-800 last:border-0 transition">
                  <td className="p-4 text-gray-600 dark:text-zinc-400">
                    {new Date(p.date || p.createdAt).toLocaleDateString()} <br />
                    <span className="text-xs text-gray-400 dark:text-zinc-600">
                      {new Date(p.date || p.createdAt).toLocaleTimeString()}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-gray-800 dark:text-white">
                    {p.user?.name || "Unknown Member"} <br />
                    <span className="text-xs text-gray-500 dark:text-zinc-500">{p.user?.email}</span>
                  </td>
                  <td className="p-4 font-bold text-green-600 dark:text-green-400">
                    ₹{p.amount}
                  </td>
                  <td className="p-4 text-xs font-mono text-gray-500 dark:text-zinc-400 bg-gray-50 dark:bg-zinc-900 rounded px-2 w-fit">
                    {p.paymentId || p.razorpayPaymentId || "N/A"}
                  </td>
                  <td className="p-4">
                    {p.status === 'success' || p.status === 'completed' ? (
                      <span className="flex items-center gap-1 text-green-600 bg-green-100 px-2 py-1 rounded text-xs font-bold w-fit">
                        <FaCheckCircle /> SUCCESS
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 bg-red-100 px-2 py-1 rounded text-xs font-bold w-fit">
                        <FaTimesCircle /> FAILED
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payments;