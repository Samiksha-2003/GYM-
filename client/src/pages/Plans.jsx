import { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaDumbbell, FaTrash, FaPlus, FaRedo, FaCrown, FaEdit, FaTimes, FaEye, FaCheckCircle } from 'react-icons/fa';

const Plans = () => {
  const { user } = useContext(AuthContext);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  // STATE FOR POP-UP MODAL
  const [viewPlan, setViewPlan] = useState(null); // Stores the plan currently being viewed

  // PAYMENT MODAL STATE
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState(null);
  const [paymentMode, setPaymentMode] = useState('UPI'); // Default to UPI

  // Edit Mode State
  const [editId, setEditId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    duration: '',
    features: ''
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans');
      setPlans(res.data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      // Mock Data
      if (plans.length === 0) {
        setPlans([
          { _id: '1', name: 'Bronze Membership', price: 999, duration: 30, features: ['Gym Access (Off-peak)', 'Locker Access'] },
          { _id: '2', name: 'Silver Membership', price: 1500, duration: 30, features: ['Unlimited Access', '1 Class/Week', 'Standard Locker'] },
          { _id: '3', name: 'Gold Membership', price: 3000, duration: 90, features: ['Unlimited Access', '3 Classes/Week', 'Personal Trainer x1', 'Free Health Check'] },
          { _id: '4', name: 'Platinum Membership', price: 5000, duration: 180, features: ['All Access VIP', 'Unlimited Classes', 'Personal Trainer x4', 'Diet Plan Included'] },
        ]);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return toast.error("Please fill required fields");

    const featuresArray = formData.features.split(',').map(f => f.trim());
    const payload = { ...formData, features: featuresArray };

    try {
      if (editId) {
        const res = await api.put(`/plans/${editId}`, payload);
        setPlans(plans.map(p => p._id === editId ? res.data : p));
        toast.success("Plan Updated Successfully");
        setEditId(null);
      } else {
        const res = await api.post('/plans', payload);
        setPlans([...plans, res.data]);
        toast.success("Plan Created Successfully");
      }
      setFormData({ name: '', price: '', duration: '', features: '' });
    } catch (err) {
      toast.error("Operation Failed");
    }
  };

  const handleEditClick = (plan) => {
    setEditId(plan._id);
    setFormData({
      name: plan.name,
      price: plan.price,
      duration: plan.duration,
      features: Array.isArray(plan.features) ? plan.features.join(', ') : plan.features
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ name: '', price: '', duration: '', features: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this plan?")) return;
    try {
      await api.delete(`/plans/${id}`);
      setPlans(plans.filter(p => p._id !== id));
      toast.success("Plan Removed");
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  // --- PAYMENT HANDLERS ---
  const handleInitiatePayment = (plan) => {
    setSelectedPlanForPayment(plan);
    setViewPlan(null); // Close detail modal if open
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedPlanForPayment) return;

    try {
      await api.post('/payments', {
        userId: user._id,
        amount: selectedPlanForPayment.price,
        userId: user._id,
        amount: selectedPlanForPayment.price,
        paymentMode: paymentMode,
        type: 'membership',
        plan: selectedPlanForPayment.name,
        durationDays: selectedPlanForPayment.duration
      });

      toast.success("Payment Successful! Membership Updated.");
      setShowPaymentModal(false);
      setSelectedPlanForPayment(null);
      // Optional: Redirect to dashboard or refresh user
      window.location.href = '/dashboard';
    } catch (err) {
      console.error(err);
      toast.error("Payment Failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-8 font-sans pb-24 relative">

      {/* --- POP-UP MODAL WINDOW --- */}
      {viewPlan && createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#121212] border border-zinc-700 w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="p-8 bg-gradient-to-br from-zinc-900 to-black border-b border-zinc-800 flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white mb-2">
                  {viewPlan.name}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                    Active Plan
                  </span>
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
                    ID: {viewPlan._id}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setViewPlan(null)}
                className="bg-zinc-800 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
              >
                <FaTimes />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 space-y-6 flex-1 overflow-y-auto">
              <div className="flex items-end gap-2">
                <span className="text-5xl font-black text-white italic">₹{viewPlan.price}</span>
                <span className="text-zinc-500 text-sm font-bold uppercase mb-2">/ {viewPlan.duration} Days</span>
              </div>

              <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-3">Plan Breakdown</p>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-300">Daily Cost:</span>
                  <span className="text-white font-bold">₹{(viewPlan.price / viewPlan.duration).toFixed(2)} / day</span>
                </div>
              </div>

              <div>
                <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">Included Features</p>
                <div className="grid grid-cols-1 gap-3">
                  {Array.isArray(viewPlan.features) ? viewPlan.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-white font-medium bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50">
                      <FaCheckCircle className="text-red-600" />
                      {feat}
                    </div>
                  )) : (
                    <p className="text-zinc-500">No features listed.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-zinc-800 bg-black flex gap-3">
              <button onClick={() => handleInitiatePayment(viewPlan)} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg shadow-red-900/20">
                Purchase Plan
              </button>
              <button
                onClick={() => setViewPlan(null)}
                className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold uppercase tracking-widest transition-all"
              >
                Close
              </button>
            </div>

          </div>
        </div>,
        document.body
      )
      }

      {/* --- PAYMENT MODAL WINDOW --- */}
      {
        showPaymentModal && selectedPlanForPayment && createPortal(
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-[#18181b] border border-zinc-700 w-full max-w-md rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col items-center text-center p-8">

              <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <FaCheckCircle size={32} />
              </div>

              <h2 className="text-2xl font-black uppercase text-white mb-2">Confirm Purchase</h2>
              <p className="text-zinc-400 text-sm font-bold mb-6">You are about to subscribe to:</p>

              <div className="bg-black/50 p-6 rounded-2xl border border-zinc-800 w-full mb-8">
                <h3 className="text-xl font-black text-red-600 uppercase italic tracking-wider mb-2">{selectedPlanForPayment.name}</h3>
                <div className="flex justify-center items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">₹{selectedPlanForPayment.price}</span>
                  <span className="text-zinc-500 text-xs font-bold uppercase">/ {selectedPlanForPayment.duration} Days</span>
                </div>
              </div>

              {/* Payment Mode Selection */}
              <div className="w-full mb-8">
                <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-3">Select Payment Method</p>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Card', 'Cash'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setPaymentMode(mode)}
                      className={`py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all border ${paymentMode === mode ? 'bg-white text-black border-white' : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600'
                        }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full mb-6">
                <button onClick={() => setShowPaymentModal(false)} className="py-4 rounded-xl bg-zinc-800 text-zinc-400 font-black uppercase text-xs hover:bg-zinc-700 hover:text-white transition">Cancel</button>
                <button onClick={handleConfirmPayment} className="py-4 rounded-xl bg-green-600 text-white font-black uppercase text-xs hover:bg-green-700 transition shadow-lg shadow-green-900/20">Pay Now</button>
              </div>

              <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest">Secure 256-bit SSL Encrypted Payment</p>
            </div>
          </div>,
          document.body
        )
      }
      {/* --------------------------- */}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            MEMBERSHIP <span className="text-white border-b-4 border-red-600">OPTIONS</span>
          </h1>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-2">
            Choose the plan that fits your goals
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={() => toast.info("Resetting defaults...")}
            className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white px-5 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
          >
            <FaRedo /> Reset
          </button>
        )}
      </div>

      {/* ADMIN FORM */}
      {
        user?.role === 'admin' && (
          <div className={`border rounded-2xl p-6 mb-16 shadow-lg transition-all duration-300 ${editId ? 'bg-[#1a1a1a] border-red-600' : 'bg-[#0a0a0a] border-zinc-800'}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 ${editId ? 'text-red-500' : 'text-zinc-400'}`}>
                {editId ? <><FaEdit /> Editing Plan</> : <><FaPlus className="text-red-600" /> Add New Package</>}
              </h3>
              {editId && (
                <button onClick={handleCancelEdit} className="text-zinc-500 hover:text-white flex items-center gap-1 text-[10px] font-bold uppercase">
                  <FaTimes /> Cancel
                </button>
              )}
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="bg-black border border-zinc-800 text-white rounded-lg px-4 py-2 outline-none focus:border-white transition-colors text-xs font-bold" />
              <input type="number" placeholder="Price" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="bg-black border border-zinc-800 text-white rounded-lg px-4 py-2 outline-none focus:border-white transition-colors text-xs font-bold" />
              <input type="number" placeholder="Days" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="bg-black border border-zinc-800 text-white rounded-lg px-4 py-2 outline-none focus:border-white transition-colors text-xs font-bold" />
              <input type="text" placeholder="Features (comma separated)" value={formData.features} onChange={e => setFormData({ ...formData, features: e.target.value })} className="bg-black border border-zinc-800 text-white rounded-lg px-4 py-2 outline-none focus:border-white transition-colors text-xs font-bold" />
              <button type="submit" className={`text-black py-2 rounded-lg font-black uppercase tracking-widest text-xs transition-all ${editId ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white hover:bg-zinc-200'}`}>{editId ? 'Update' : 'Create'}</button>
            </form>
          </div>
        )
      }

      {/* PLANS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
        {loading ? <p className="text-zinc-500">Loading plans...</p> : plans.map((plan) => {
          const isHighlight = plan.name.toLowerCase().includes('gold');

          return (
            <div
              key={plan._id}
              className={`relative flex flex-col items-center text-center p-8 rounded-[2rem] border transition-all duration-300 group ${isHighlight ? 'bg-[#121212] border-white scale-105 shadow-[0_0_30px_rgba(255,255,255,0.1)] z-10' : 'bg-black border-zinc-800 hover:border-zinc-600 hover:bg-[#0a0a0a]'}`}
            >
              {isHighlight && <div className="absolute -top-4 bg-white text-black text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest shadow-lg">Most Popular</div>}

              <div className={`mb-6 p-4 rounded-full border-2 ${isHighlight ? 'border-white text-white' : 'border-zinc-800 text-zinc-600 group-hover:text-white group-hover:border-zinc-600'} transition-colors`}>
                {isHighlight ? <FaCrown size={28} /> : <FaDumbbell size={28} />}
              </div>

              <h3 className="text-lg font-black uppercase italic tracking-tight mb-2 text-white">{plan.name}</h3>
              <div className="mb-6"><span className="text-4xl font-black text-white">₹{plan.price}</span><span className="block text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">/ {plan.duration} Days</span></div>
              <div className="w-12 h-1 bg-zinc-800 mb-6 rounded-full"></div>

              <div className="flex-1 space-y-3 mb-8 w-full">
                {Array.isArray(plan.features) ? plan.features.slice(0, 3).map((feat, i) => (
                  <p key={i} className="text-xs font-bold text-zinc-400 flex flex-col items-center gap-1"><span>{feat}</span></p>
                )) : <p className="text-zinc-500 text-xs">Standard access.</p>}
                {Array.isArray(plan.features) && plan.features.length > 3 && <p className="text-[10px] text-zinc-600 italic">...and more</p>}
              </div>

              <div className="w-full space-y-3">

                {/* --- SHOW DETAIL BUTTON --- */}
                <button
                  onClick={() => setViewPlan(plan)}
                  className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                >
                  <FaEye /> Show Details
                </button>

                <button onClick={() => handleInitiatePayment(plan)} className={`w-full py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${isHighlight ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/40' : 'bg-zinc-900 hover:bg-white hover:text-black text-white border border-zinc-800'}`}>Select Plan</button>

                {user?.role === 'admin' && (
                  <div className="flex items-center justify-center gap-4 pt-2 border-t border-zinc-900/50 mt-2">
                    <button onClick={() => handleEditClick(plan)} className="text-[10px] text-zinc-500 hover:text-white flex items-center gap-1 font-bold uppercase transition-colors"><FaEdit /> Edit</button>
                    <button onClick={() => handleDelete(plan._id)} className="text-[10px] text-zinc-500 hover:text-red-600 flex items-center gap-1 font-bold uppercase transition-colors"><FaTrash /> Remove</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div >
  );
};

export default Plans;