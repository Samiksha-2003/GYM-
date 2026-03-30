import { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/formatDate';

const AllMembers = () => {
  const [members, setMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // 1. Define Plan Details Here
  const PLAN_DETAILS = {
    Silver: { duration: 30, amount: 1000 },
    Gold: { duration: 90, amount: 2500 },
    Platinum: { duration: 180, amount: 4500 },
    Premium: { duration: 365, amount: 8000 }
  };

  const [formData, setFormData] = useState({
    id: null,
    name: '',
    email: '',
    password: 'password123',
    amount: 1000,         // Default to Silver price
    durationDays: 30,     // Default to Silver duration
    planName: 'Silver'    // Default plan
  });

  const [isRenewing, setIsRenewing] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await api.get('/users');
      setMembers(res.data.filter(u => u.role === 'member'));
    } catch (err) { console.error(err); }
  };

  const getDaysRemaining = (expiryDate) => {
    if (!expiryDate) return 0;
    const diff = new Date(expiryDate) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const handleOpenAdd = () => {
    // Reset form to Silver defaults
    setFormData({
      name: '',
      email: '',
      password: '123',
      amount: 1000,
      durationDays: 30,
      planName: 'Silver'
    });
    setIsRenewing(false);
    setShowModal(true);
  };

  const handleOpenRenew = (member) => {
    setFormData({
      ...formData,
      id: member._id,
      name: member.name,
      amount: 1000,
      durationDays: 30,
      planName: 'Silver'
    });
    setIsRenewing(true);
    setShowModal(true);
  };
};

// 2. Handle Plan Change
const handlePlanChange = (e) => {
  const selectedPlan = e.target.value;
  const details = PLAN_DETAILS[selectedPlan];

  setFormData({
    ...formData,
    planName: selectedPlan,
    amount: details.amount,
    durationDays: details.duration
  });
};

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    if (isRenewing) {
      await api.put(`/admin/renew-member/${formData.id}`, formData);
      toast.success(`Renewed ${formData.name}!`);
    } else {
      await api.post('/admin/add-member', formData);
      toast.success('New Member Registered');
    }
    setShowModal(false);
    fetchMembers();
  } catch (err) {
    toast.error('Operation failed: ' + (err.response?.data?.message || err.message));
  }
};

return (
  <div className="p-6 bg-white dark:bg-black min-h-screen text-gray-900 dark:text-white transition-colors duration-300">
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Member Management</h1>
      <button onClick={handleOpenAdd} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        + New Member
      </button>
    </div>

    <div className="bg-white dark:bg-[#121212] rounded shadow overflow-x-auto border border-gray-200 dark:border-zinc-800">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-zinc-400 font-bold uppercase">
          <tr>
            <th className="py-3 px-4 text-left">Member</th>
            <th className="py-3 px-4 text-left">Status</th>
            <th className="py-3 px-4 text-left">Last Paid</th>
            <th className="py-3 px-4 text-left">Renewal In</th>
            <th className="py-3 px-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
          {members.map((m) => {
            const daysLeft = getDaysRemaining(m.membershipDetails?.endDate);
            const isExpired = daysLeft === 0;

            return (
              <tr key={m._id} className="border-b dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition">
                <td className="py-3 px-4">
                  <p className="font-bold text-gray-900 dark:text-white">{m.name}</p>
                  <p className="text-gray-500 dark:text-zinc-500 text-xs">{m.email}</p>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${isExpired ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
                    {isExpired ? 'EXPIRED' : 'ACTIVE'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <p className="font-bold text-gray-900 dark:text-white">₹{m.membershipDetails?.amount || 0}</p>
                  <p className="text-gray-500 dark:text-zinc-500 text-xs">
                    {m.membershipDetails?.endDate ? formatDate(m.membershipDetails.endDate) : 'No Plan'}
                  </p>
                </td>
                <td className="py-3 px-4">
                  <span className={`font-bold ${daysLeft < 5 ? 'text-red-500' : 'text-gray-700 dark:text-zinc-400'}`}>
                    {daysLeft} Days
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => handleOpenRenew(m)}
                    className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600 mr-2"
                  >
                    Renew
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {showModal && (
      <div className="fixed inset-0 bg-black/50 dark:bg-black/80 backdrop-blur-sm flex justify-center items-center z-50">
        <div className="bg-white dark:bg-[#18181b] p-6 rounded-lg w-96 shadow-2xl border border-gray-200 dark:border-zinc-700">
          <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{isRenewing ? 'Renew Membership' : 'Register New Member'}</h2>
          <form onSubmit={handleSubmit}>
            {!isRenewing && (
              <>
                <input placeholder="Full Name" className="w-full mb-3 p-2 border rounded bg-white dark:bg-black border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input placeholder="Email" type="email" className="w-full mb-3 p-2 border rounded bg-white dark:bg-black border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input placeholder="Password" className="w-full mb-3 p-2 border rounded bg-white dark:bg-black border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
              </>
            )}

            {/* 3. NEW PLAN SELECTION DROPDOWN */}
            <label className="block text-sm font-bold text-gray-700 dark:text-zinc-300 mb-1">Select Plan</label>
            <select
              className="w-full mb-4 p-2 border rounded bg-gray-50 dark:bg-black border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white"
              value={formData.planName}
              onChange={handlePlanChange}
            >
              {Object.keys(PLAN_DETAILS).map(plan => (
                <option key={plan} value={plan}>
                  {plan} - {PLAN_DETAILS[plan].duration} Days (₹{PLAN_DETAILS[plan].amount})
                </option>
              ))}
            </select>

            {/* Hidden Summary (Optional, just to show user what is selected) */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded mb-4 text-sm text-blue-800 dark:text-blue-300">
              <p><strong>Duration:</strong> {formData.durationDays} Days</p>
              <p><strong>Amount:</strong> ₹{formData.amount}</p>
            </div>

            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                {isRenewing ? 'Confirm Renewal' : 'Register'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </div>
);
};

export default AllMembers;