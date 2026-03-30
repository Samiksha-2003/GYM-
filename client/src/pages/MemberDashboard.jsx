import { useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import AskTrainerPanel from '../components/AskTrainerPanel';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, CartesianGrid } from 'recharts';
import {
  FaFire, FaHeartbeat, FaTint, FaMoon,
  FaUtensils, FaDumbbell, FaChevronRight, FaTrophy,
  FaFlagCheckered, FaUserEdit, FaTimes, FaUser,
  FaWeight, FaRulerVertical, FaListUl, FaIdCard, FaClock, FaExclamationTriangle,
  FaBell, FaHistory, FaFileInvoiceDollar, FaPhone, FaMapMarkerAlt, FaBirthdayCake, FaEnvelope, FaLock, FaRunning, FaCheckCircle
} from 'react-icons/fa';

// --- MOCK DATA ---
const weeklyData = [
  { name: 'Mon', kcal: 1200 }, { name: 'Tue', kcal: 1900 },
  { name: 'Wed', kcal: 1500 }, { name: 'Thu', kcal: 2100 },
  { name: 'Fri', kcal: 1800 }, { name: 'Sat', kcal: 2400 }, { name: 'Sun', kcal: 1600 }
];

const dailyData = [
  { name: '6am', kcal: 100 }, { name: '9am', kcal: 450 },
  { name: '12pm', kcal: 200 }, { name: '3pm', kcal: 300 },
  { name: '6pm', kcal: 850 }, { name: '9pm', kcal: 400 }
];

const getPlanByGoal = (goal) => {
  const g = goal?.toLowerCase() || 'general';
  if (g.includes('loss')) return { type: 'Weight Loss', theme: 'text-orange-500', bg: 'bg-orange-500', targetLabel: 'Target Weight', unit: 'kg', startVal: 85, targetVal: 70 };
  if (g.includes('muscle')) return { type: 'Muscle Gain', theme: 'text-blue-500', bg: 'bg-blue-500', targetLabel: 'Muscle Mass', unit: '%', startVal: 30, targetVal: 45 };
  return { type: 'General Fitness', theme: 'text-green-500', bg: 'bg-green-500', targetLabel: 'Fitness Score', unit: 'pts', startVal: 40, targetVal: 100 };
};

const DEFAULT_PLANS = {
  "Weight Loss": {
    "Monday": "🔥 Day 1: Full Body + Cardio\n• Warm-up: 10 min Walk\n• Treadmill: 15 min Brisk Walk\n• Squats: 3 × 12\n• Leg Press: 3 × 12\n• Chest Press: 3 × 10\n• Lat Pulldown: 3 × 10\n• Plank: 3 × 30 sec",
    "Tuesday": "🦵 Day 2: Lower Body Fat Burn\n• Squats: 3 × 12\n• Lunges: 3 × 10/leg\n• Leg Curl: 3 × 12\n• Leg Ext: 3 × 12\n• Calf Raises: 3 × 15\n• Cross Trainer: 20 min",
    "Wednesday": "🏃 Day 3: Cardio + Abs\n• Cardio: 30-40 min (Cycle/Run)\n• Crunches: 3 × 15\n• Leg Raises: 3 × 12\n• Russian Twists: 3 × 20",
    "Thursday": "💪 Day 4: Upper Body\n• Push-ups: 3 × 10\n• Chest Press: 3 × 10\n• Shoulder Press: 3 × 10\n• Bicep Curls: 3 × 12\n• Tricep Pushdown: 3 × 12\n• Lat Pulldown: 3 × 10\n• Treadmill: 15 min",
    "Friday": "⚡ Day 5: HIIT + Core\n• HIIT: 20 min (1m Fast/1m Slow)\n• Plank: 3 × 45 sec\n• Mountain Climbers: 3 × 20\n• Bicycle Crunches: 3 × 15",
    "Saturday": "🧘 Day 6: Active Recovery\n• 30 min Walk / Yoga / Swim\n• Full Body Stretching",
    "Sunday": "😴 Day 7: Rest Day\n• Recovery & Hydration"
  },
  "Muscle Gain": {
    "Monday": "💥 Day 1: Chest + Triceps\n• Bench Press: 4 × 10\n• Incline Press: 3 × 10\n• Chest Fly: 3 × 12\n• Tricep Pushdown: 3 × 12\n• Dips: 3 × 8",
    "Tuesday": "🦍 Day 2: Back + Biceps\n• Lat Pulldown: 4 × 10\n• Cable Row: 3 × 10\n• Deadlift: 3 × 8\n• Barbell Curl: 3 × 10\n• Hammer Curl: 3 × 12",
    "Wednesday": "🍗 Day 3: Legs (Critical)\n• Squats: 4 × 10\n• Leg Press: 3 × 12\n• Leg Curl/Ext: 3 × 12\n• Calf Raises: 4 × 15",
    "Thursday": "🔥 Day 4: Shoulders + Abs\n• Shoulder Press: 4 × 10\n• Lateral Raises: 3 × 12\n• Front Raises: 3 × 12\n• Plank: 3 × 45 sec\n• Leg Raises: 3 × 10",
    "Friday": "⚡ Day 5: Full Body Weak Points\n• Pull-ups: 3 × 8\n• DB Press: 3 × 10\n• Lunges: 3 × 10\n• Bi/Tri Superset: 3 × 12",
    "Saturday": "🚶 Day 6: Light Activity\n• Walking / Stretching (No Heavy Cardio)",
    "Sunday": "😴 Day 7: Rest & Eat Big"
  },
  "General Fitness": {
    "Monday": "🏋️ Day 1: Full Body Strength\n• Squats: 3 × 12\n• Push-ups: 3 × 10\n• Lat Pulldown: 3 × 10\n• Shoulder Press: 3 × 10\n• Plank: 3 × 30s",
    "Tuesday": "🏃 Day 2: Cardio + Core\n• Cardio: 30 mins\n• Crunches: 3 × 15\n• Leg Raises: 3 × 12\n• Russian Twists: 3 × 20",
    "Wednesday": "💪 Day 3: Upper Body\n• Chest Press: 3 × 10\n• Seated Row: 3 × 10\n• Lateral Raises: 3 × 12\n• Bicep/Tricep: 3 × 12\n• 10 min Cardio",
    "Thursday": "🦵 Day 4: Lower Body\n• Squats: 3 × 12\n• Lunges: 3 × 10\n• Leg Press: 3 × 12\n• Calf Raises: 3 × 15",
    "Friday": "🤸 Day 5: Functional + Mobility\n• Bodyweight Squats: 3 × 15\n• Push-ups: 3 × 10\n• Mtn Climbers: 3 × 20\n• Plank: 3 × 40s\n• Mobility Work",
    "Saturday": "🏊 Day 6: Light Activity\n• 30-40 min Walk / Swim / Yoga",
    "Sunday": "😌 Day 7: Rest"
  }
};

const DefaultWorkoutSection = ({ currentGoal }) => {
  const [goal, setGoal] = useState(currentGoal || "Weight Loss");
  const [activeDay, setActiveDay] = useState("Monday");
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // Update local goal if prop changes
  useEffect(() => {
    if (currentGoal && DEFAULT_PLANS[currentGoal]) setGoal(currentGoal);
    else if (currentGoal?.includes("Loss")) setGoal("Weight Loss");
    else if (currentGoal?.includes("Muscle")) setGoal("Muscle Gain");
  }, [currentGoal]);

  return (
    <div className="bg-white dark:bg-[#121212] p-5 rounded-[2rem] border border-gray-100 dark:border-zinc-800 shadow-lg dark:shadow-none">

      {/* HEADER & GOAL SELECTOR */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black uppercase italic tracking-tighter flex items-center gap-2"><FaFire className="text-[#E50914]" /> Weekly Routine</h3>
        </div>
        <select
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 hover:border-red-500 dark:hover:border-zinc-600 rounded-xl px-4 py-3 text-xs font-black uppercase outline-none cursor-pointer transition-colors"
        >
          {Object.keys(DEFAULT_PLANS).map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* DAYS SELECTOR - SCROLLABLE */}
      <div className="flex overflow-x-auto pb-4 gap-3 custom-scrollbar snap-x">
        {days.map(day => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`snap-center flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-black uppercase transition-all border ${activeDay === day
              ? 'bg-[#E50914] border-[#E50914] text-white shadow-md scale-110'
              : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 text-gray-400 hover:border-gray-300 dark:hover:border-zinc-700'}`}
          >
            {day.substring(0, 1)}
          </button>
        ))}
      </div>

      {/* PLAN DETAILS CARD */}
      <div className="bg-gray-50 dark:bg-zinc-900/30 border border-gray-100 dark:border-zinc-800 rounded-2xl p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><FaDumbbell size={50} /></div>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black uppercase text-[#E50914] tracking-widest bg-red-500/10 px-2 py-1 rounded">{activeDay}'s Focus</span>
        </div>

        <div className="text-sm font-bold text-gray-800 dark:text-gray-200 whitespace-pre-line leading-relaxed">
          {DEFAULT_PLANS[goal][activeDay] || "Rest Day"}
        </div>
      </div>
    </div>
  );
};

const MemberDashboard = () => {
  const { user: contextUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dbUser, setDbUser] = useState(null);
  const [services, setServices] = useState({
    workout: { status: 'none' },
    diet: { status: 'none' },
    pt: { status: 'none' }
  });

  // --- NUTRITION & MODAL STATES ---
  const [showUnlockForm, setShowUnlockForm] = useState(false);
  const [showDietModal, setShowDietModal] = useState(false); // Controls the "View Plan" modal
  const [dietPlan, setDietPlan] = useState([]); // Stores the meals fetched from DB
  const [trainers, setTrainers] = useState([]);

  const [unlockData, setUnlockData] = useState({
    weight: '', height: '', targetWeight: '',
    goal: 'Weight Loss', activityLevel: 'Moderate',
    dietType: 'Veg', trainerId: ''
  });

  // Workout Request State
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [showWorkoutPlanModal, setShowWorkoutPlanModal] = useState(false); // New: View Plan Modal
  const [selectedWorkoutTrainer, setSelectedWorkoutTrainer] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [graphView, setGraphView] = useState('weekly');

  // --- NOTIFICATIONS STATE ---
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // --- PAYMENT HISTORY STATE ---
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [payments, setPayments] = useState([]);

  // --- FETCH NOTIFICATIONS ---
  const fetchNotifications = useCallback(async () => {
    if (!contextUser?._id) return;
    try {
      const res = await api.get(`/notifications/${contextUser._id}`);
      const fetchedNotifs = Array.isArray(res.data) ? res.data : (res.data.notifications || []);
      setNotifications(fetchedNotifs);
      setUnreadCount(fetchedNotifs.filter(n => !n.read).length);
    } catch (err) { console.error("Notif Fetch Error", err); }
  }, [contextUser?._id]);

  // --- MARK READ ---
  const handleMarkRead = async () => {
    if (unreadCount > 0) {
      try {
        await api.put(`/notifications/read/${contextUser._id}`);
        setUnreadCount(0);
        fetchNotifications();
      } catch (err) { console.error("Mark Read Error", err); }
    }
  };

  // --- FETCH PAYMENTS ---
  const fetchPayments = useCallback(async () => {
    try {
      const res = await api.get('/payments/my');
      setPayments(res.data);
    } catch (err) { console.error("Payment Fetch Error", err); }
  }, []);

  useEffect(() => {
    if (contextUser?._id) {
      fetchNotifications();
      // Poll every 15s
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [contextUser?._id, fetchNotifications]);

  // --- 1. PERSISTENT FETCH LOGIC ---
  // This function fetches the plan from the database (Backend)
  const fetchCustomDiet = useCallback(async () => {
    if (!contextUser?._id) return;
    try {
      // Calls GET /api/plans/diet/:userId
      const res = await api.get(`/plans/diet/${contextUser._id}`);
      if (res.data && res.data.meals) {
        setDietPlan(res.data.meals); // Updates UI with real meals
      }
    } catch (err) {
      console.log("No assigned diet plan found (404 is expected if new).");
    }
  }, [contextUser?._id]);

  // Replace your existing useEffect with this targeted one
  useEffect(() => {
    const fetchData = async () => {
      if (contextUser?._id) {
        try {
          // Fetch Profile
          const resProfile = await api.get('/users/profile');
          setDbUser(resProfile.data);

          // Fetch Trainers
          const resTrainers = await api.get('/trainers');
          setTrainers(resTrainers.data);
        } catch (err) {
          console.error("Dashboard failed to pull updated metrics:", err);
        }
      }
    };
    fetchData();
  }, [contextUser]);

  const displayUser = dbUser || contextUser;
  const plan = useMemo(() => getPlanByGoal(displayUser?.goal), [displayUser?.goal]);
  const progressPercent = Math.min(100, Math.round((Math.abs((displayUser?.weight || plan.startVal) - plan.startVal) / Math.abs(plan.targetVal - plan.startVal)) * 100));

  // --- MEMBERSHIP CALCULATIONS ---
  const membership = displayUser?.membershipDetails || {};
  const daysLeft = useMemo(() => {
    if (!membership.endDate) return 0;
    const diff = new Date(membership.endDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [membership.endDate]);

  const isExpired = daysLeft <= 0;

  // --- 2. HANDLERS ---
  const handleUnlockProceed = async (e) => {
    e.preventDefault();
    if (!unlockData.weight || !unlockData.height || !unlockData.targetWeight || !unlockData.trainerId) {
      return toast.error("Please fill all details & choose a coach.");
    }
    try {
      await api.post('/services/diet', { userId: displayUser._id, metrics: unlockData });
      toast.success('Payment Successful! Diet Plan Unlocked.');

      // Update local state to "paid" immediately
      setServices(prev => ({ ...prev, diet: { status: 'paid' } }));
      setShowUnlockForm(false);

      // Try to fetch plan (likely empty initially, but good for sync)
      fetchCustomDiet();
    } catch (e) { toast.error('Unlock failed. Try again.'); }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      // Ensure displayUser._id is valid
      const res = await api.put(`/users/${displayUser._id}`, formData);

      // 1. Update local database state
      setDbUser(res.data);

      // 2. Sync with LocalStorage so the name changes in the Header immediately
      const lsUser = JSON.parse(localStorage.getItem('user'));
      localStorage.setItem('user', JSON.stringify({ ...lsUser, ...res.data }));

      toast.success('Profile updated successfully!');
      setShowModal(false);
    } catch (err) {
      console.error("Update Error:", err.response?.data);
      toast.error(err.response?.data?.message || 'Server Error: Update failed');
    }
  };

  const handleRequestWorkout = async (e) => {
    e.preventDefault();
    if (!selectedWorkoutTrainer) return toast.error("Please select a trainer.");

    try {
      await api.post('/services/workout', { userId: displayUser._id, trainerId: selectedWorkoutTrainer });
      toast.success('Schedule Requested!');
      setServices(prev => ({ ...prev, workout: { status: 'requested' } }));
      setShowWorkoutModal(false);
    } catch (e) { toast.error(`Request Failed`); }
  };

  const requestPT = async () => {
    try {
      await api.post('/services/pt', { userId: displayUser._id, time: 'Morning', goal: displayUser.goal });
      toast.success('Enquiry Sent!');
      setServices(prev => ({ ...prev, pt: { status: 'enquiry' } }));
    } catch (e) { toast.error('Enquiry failed'); }
  };

  const [formData, setFormData] = useState({});
  useEffect(() => {
    if (displayUser) {
      setFormData({
        name: displayUser.name || '',
        email: displayUser.email || '',
        phone: displayUser.phone || '',
        age: displayUser.age || '',
        height: displayUser.height || '',
        weight: displayUser.weight || '',
        address: displayUser.address || '',
        emergencyContact: displayUser.emergencyContact || '',
        bloodGroup: displayUser.bloodGroup || ''
      });
    }
  }, [displayUser, showModal]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-8 font-sans animate-fade-in pb-24 transition-colors duration-300">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4 text-gray-900 dark:text-white">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-1 uppercase">Good Morning, {displayUser?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-500 dark:text-zinc-500 font-medium flex items-center gap-2">Focus: <span className={`uppercase font-bold ${plan.theme}`}>{plan.type}</span></p>
        </div>
        <div className="flex gap-3 items-center">
          {/* NOTIFICATIONS */}
          <div className="relative">
            <button onClick={() => { setShowNotifDropdown(!showNotifDropdown); if (!showNotifDropdown) handleMarkRead(); }} className="relative p-3 bg-white dark:bg-zinc-800 rounded-full border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-500 transition shadow-lg">
              <FaBell />
              {unreadCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-red-600 rounded-full border-2 border-white dark:border-zinc-800 animate-pulse"></span>}
            </button>
            {/* DROPDOWN */}
            {showNotifDropdown && (
              <div className="absolute right-0 top-12 w-80 bg-white dark:bg-[#18181b] rounded-2xl shadow-2xl border border-gray-100 dark:border-zinc-700 overflow-hidden z-50 animate-in fade-in zoom-in-95">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900/50 flex justify-between items-center"><span className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-zinc-500">Notifications</span><button onClick={fetchNotifications} className="text-[10px] font-bold text-red-600 uppercase hover:underline">Refresh</button></div>
                <div className="max-h-64 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? <p className="p-4 text-center text-xs text-gray-400 italic">No new alerts.</p> : notifications.map(n => (
                    <div key={n._id} className={`p-4 border-b border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition flex gap-3 ${!n.read ? 'bg-red-50 dark:bg-red-900/10' : ''}`}>
                      <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!n.read ? 'bg-red-600' : 'bg-gray-300 dark:bg-zinc-700'}`}></div>
                      <div><p className="text-xs font-bold text-gray-800 dark:text-gray-200">{n.message}</p><p className="text-[10px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button onClick={() => { setShowPaymentHistory(true); fetchPayments(); }} className="p-3 rounded-full bg-white dark:bg-zinc-800 text-gray-600 dark:text-white border border-gray-200 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-700 transition shadow-lg" title="Payment History"><FaHistory /></button>
          <button onClick={() => setShowModal(true)} className="px-5 py-2 rounded-full bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-700 text-xs font-bold hover:bg-[#E50914] hover:text-white dark:hover:bg-[#E50914] transition flex items-center gap-2 shadow-lg"><FaUserEdit /> Edit Profile</button>
          <div className="flex gap-2 bg-gray-200 dark:bg-[#121212] p-1 rounded-full border border-gray-300 dark:border-zinc-800">
            <button onClick={() => setGraphView('weekly')} className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${graphView === 'weekly' ? 'bg-[#E50914] text-white' : 'text-gray-600 dark:text-zinc-500'}`}>Weekly</button>
            <button onClick={() => setGraphView('daily')} className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${graphView === 'daily' ? 'bg-[#E50914] text-white' : 'text-gray-600 dark:text-zinc-500'}`}>Daily</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 flex flex-col gap-8">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* WORKOUT CARD */}
            <div className="bg-white dark:bg-[#121212] p-6 rounded-[2rem] border border-gray-100 dark:border-zinc-800 relative overflow-hidden group transition shadow-lg dark:shadow-none">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-gray-100 dark:bg-zinc-900 rounded-full text-gray-900 dark:text-white"><FaDumbbell /></div><span className="bg-green-500/20 text-green-600 dark:text-green-500 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">Free</span></div>
              <h3 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">Workout Schedule</h3>
              {services.workout.status === 'none' ? (
                <button onClick={() => setShowWorkoutModal(true)} className="w-full py-2 bg-black dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-80 transition text-sm">Request Now</button>
              ) : services.workout.status === 'assigned' ? (
                <button onClick={() => setShowWorkoutPlanModal(true)} className="w-full py-2 bg-[#E50914] text-white font-bold rounded-xl hover:bg-red-700 transition text-sm shadow-lg shadow-red-600/30">View Workout</button>
              ) : (
                <p className="text-yellow-600 dark:text-yellow-500 text-sm font-bold flex items-center gap-2 mt-4"><FaClock /> Waiting for Trainer</p>
              )}
            </div>

            {/* DIET PLAN CARD [Clickable to see plan] */}
            <div
              className="bg-white dark:bg-[#121212] p-6 rounded-[2rem] border border-gray-100 dark:border-zinc-800 relative overflow-hidden group hover:border-red-600 transition cursor-pointer shadow-lg dark:shadow-none"
              onClick={() => services.diet.status === 'paid' && setShowDietModal(true)}
            >
              {services.diet.status !== 'paid' && (
                <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-4">
                  <FaLock className="text-3xl text-[#E50914] mb-2" />
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-tighter">Diet Plan Locked</h4>
                  <p className="text-[10px] text-gray-500 dark:text-zinc-400 mb-3 font-bold uppercase">Unlock personalized meals for ₹2,499</p>
                  <button onClick={(e) => { e.stopPropagation(); setShowUnlockForm(true) }} className="px-6 py-2 bg-[#E50914] text-white font-bold rounded-full text-sm hover:scale-105 transition">Unlock Now</button>
                </div>
              )}

              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-gray-100 dark:bg-zinc-900 rounded-full text-gray-900 dark:text-white"><FaUtensils /></div><span className="bg-[#E50914]/20 text-[#E50914] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">Premium</span></div>
              <h3 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">Smart Diet Plan</h3>

              {services.diet.status === 'paid' ? (
                <div className="space-y-2 mt-4">
                  {dietPlan.length > 0 ? (
                    <>
                      {dietPlan.slice(0, 2).map((item, i) => (
                        <div key={i} className="flex justify-between items-center bg-gray-50 dark:bg-black/40 p-2 rounded-lg border border-gray-100 dark:border-zinc-800">
                          <span className="text-xs text-gray-700 dark:text-zinc-300 font-bold">{item.meal}</span>
                          <span className="text-[10px] text-red-600 dark:text-red-500 font-black uppercase">{item.time}</span>
                        </div>
                      ))}
                      <button className="w-full mt-2 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg text-[10px] font-black uppercase group-hover:bg-red-600 group-hover:text-white transition text-gray-500 dark:text-gray-400">View Full Plan</button>
                    </>
                  ) : <p className="text-gray-500 dark:text-zinc-500 text-xs italic">Plan is being prepared by coach...</p>}
                </div>
              ) : <div className="flex gap-2 mb-2 mt-4"><div className="h-2 w-full bg-gray-200 dark:bg-zinc-800 rounded-full"></div><div className="h-2 w-2/3 bg-gray-200 dark:bg-zinc-800 rounded-full"></div></div>}
            </div>

            {/* PERSONAL TRAINER CARD */}
            <div className="bg-white dark:bg-[#121212] p-6 rounded-[2rem] border border-gray-100 dark:border-zinc-800 relative group transition shadow-lg dark:shadow-none">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-gray-100 dark:bg-zinc-900 rounded-full text-gray-900 dark:text-white"><FaRunning /></div><span className="bg-blue-500/20 text-blue-600 dark:text-blue-500 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">1-on-1</span></div>
              <h3 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">Personal Trainer</h3>

              {displayUser?.trainerAssigned ? (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-gray-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold">{displayUser.trainerAssigned.name?.[0]}</div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">Assigned Coach</p>
                    <p className="font-bold text-gray-900 dark:text-white">{displayUser.trainerAssigned.name}</p>
                  </div>
                </div>
              ) : services.pt.status === 'none' ? (
                <button onClick={requestPT} className="w-full py-2 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white font-bold rounded-xl text-sm transition hover:bg-gray-100 dark:hover:bg-zinc-800">Enquire Now</button>
              ) : (
                <p className="text-blue-600 dark:text-blue-500 text-sm font-bold flex items-center gap-2 mt-4"><FaCheckCircle /> Enquiry Sent</p>
              )}
            </div>
          </div>



          {/* STATS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[{ val: '2.5L', label: 'Water', icon: <FaTint className="text-blue-500 dark:text-blue-400" />, bg: 'bg-blue-100 dark:bg-blue-500/10' }, { val: '2,500', label: 'Calories', icon: <FaFire className="text-orange-500 dark:text-orange-500" />, bg: 'bg-orange-100 dark:bg-orange-500/10' }, { val: '124', label: 'Heart Rate', icon: <FaHeartbeat className="text-red-600 dark:text-red-500" />, bg: 'bg-red-100 dark:bg-red-500/10' }, { val: '7h 30m', label: 'Sleep', icon: <FaMoon className="text-purple-500 dark:text-purple-400" />, bg: 'bg-purple-100 dark:bg-purple-500/10' }].map((stat, idx) => (
              <div key={idx} className="bg-white dark:bg-[#121212] p-5 rounded-[2rem] border border-gray-100 dark:border-zinc-800 flex flex-col justify-between h-32 hover:-translate-y-1 transition group shadow-md dark:shadow-none">
                <div className="flex justify-between items-start"><h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stat.val}</h3><div className={`p-2 rounded-full ${stat.bg}`}>{stat.icon}</div></div>
                <p className="text-gray-400 dark:text-zinc-500 text-xs font-bold uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* ASK TRAINER */}
          <div className="w-full h-[400px]"><AskTrainerPanel user={displayUser} /></div>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          <div className="bg-white dark:bg-[#121212] p-6 rounded-[2.5rem] border border-gray-100 dark:border-zinc-800 text-center relative overflow-hidden shadow-lg dark:shadow-none">
            <div className={`absolute top-0 left-0 w-full h-24 bg-gradient-to-b opacity-20 ${plan.bg.replace('bg', 'from')} to-transparent`}></div>
            <div className="relative w-24 h-24 mx-auto rounded-full border-2 border-white dark:border-zinc-800 p-1 mb-4 shadow-lg bg-white dark:bg-black"><img src={displayUser?.photo || "https://via.placeholder.com/150"} className="w-full h-full object-cover rounded-full" alt="Profile" /></div>
            <h2 className="text-xl font-bold capitalize text-gray-900 dark:text-white">{displayUser?.name}</h2>
            <div className="flex justify-center gap-4 border-t border-gray-100 dark:border-zinc-800 pt-6">
              <div><p className="text-gray-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Height</p><p className="text-gray-900 dark:text-white font-bold text-lg">{displayUser?.height || '--'} cm</p></div>
              <div className="w-[1px] bg-gray-200 dark:bg-zinc-800"></div>
              <div><p className="text-gray-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Weight</p><p className="text-gray-900 dark:text-white font-bold text-lg">{displayUser?.weight || '--'} kg</p></div>
            </div>
          </div>

          {/* DEFAULT WORKOUT PLANS SECTION (Moved to Sidebar) */}
          <DefaultWorkoutSection currentGoal={displayUser?.goal || 'Weight Loss'} />

          {/* ADDED: MEMBERSHIP STATUS CARD */}
          <div className="bg-white dark:bg-[#121212] p-6 rounded-[2.5rem] border border-gray-100 dark:border-zinc-800 relative overflow-hidden shadow-lg dark:shadow-none group">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><FaIdCard size={60} /></div>
            <h3 className="text-sm font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest mb-4 flex items-center gap-2">
              Membership ID <span className="text-black dark:text-white">{displayUser?.memberId}</span>
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-600 tracking-widest">Current Plan</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{membership.plan || 'No Plan'}</p>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-600 tracking-widest">Status</p>
                  <p className={`text-lg font-black uppercase ${isExpired ? 'text-red-600' : 'text-green-500'}`}>
                    {isExpired ? 'Expired' : 'Active'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-600 tracking-widest">Days Left</p>
                  <p className={`text-2xl font-black ${daysLeft < 5 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                    {daysLeft > 0 ? daysLeft : 0}
                  </p>
                </div>
              </div>

              {/* RENEW BUTTON */}
              {daysLeft < 7 && (
                <button
                  onClick={() => navigate('/plans')}
                  className="w-full py-3 bg-red-600 text-white font-black uppercase text-[10px] rounded-xl hover:bg-black dark:hover:bg-white dark:hover:text-black transition flex items-center justify-center gap-2"
                >
                  <FaExclamationTriangle /> Renew Membership
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* --- UNLOCK DIET MODAL --- */}
      {showUnlockForm && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 overflow-y-auto animate-in zoom-in-95 duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-lg rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-6 md:p-8 shadow-2xl relative my-auto sm:max-h-[90vh] flex flex-col">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3 sticky top-0 bg-[#0f0f0f] z-10 pb-2"><FaListUl className="text-red-600" /> Plan Your Nutrition</h3>
            <form onSubmit={handleUnlockProceed} className="space-y-5 overflow-y-auto custom-scrollbar pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Weight (kg)</label>
                  <div className="relative"><FaWeight className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" /><input required type="number" placeholder="85" className="w-full bg-black border border-zinc-800 rounded-2xl p-4 pl-10 text-white text-xs outline-none focus:border-red-600" value={unlockData.weight} onChange={e => setUnlockData({ ...unlockData, weight: e.target.value })} /></div>
                </div>
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Height (cm)</label>
                  <div className="relative"><FaRulerVertical className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" /><input required type="number" placeholder="175" className="w-full bg-black border border-zinc-800 rounded-2xl p-4 pl-10 text-white text-xs outline-none focus:border-red-600" value={unlockData.height} onChange={e => setUnlockData({ ...unlockData, height: e.target.value })} /></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Target Wt</label>
                  <div className="relative"><FaTrophy className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" /><input required type="number" placeholder="75" className="w-full bg-black border border-zinc-800 rounded-2xl p-4 pl-10 text-white text-xs outline-none focus:border-red-600" value={unlockData.targetWeight} onChange={e => setUnlockData({ ...unlockData, targetWeight: e.target.value })} /></div>
                </div>
                <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Goal</label>
                  <select className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white text-xs outline-none cursor-pointer font-bold appearance-none" value={unlockData.goal} onChange={e => setUnlockData({ ...unlockData, goal: e.target.value })}><option value="Weight Loss">Weight Loss</option><option value="Muscle Gain">Muscle Gain</option><option value="Maintenance">Maintenance</option></select>
                </div>
              </div>
              <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Select Coach</label>
                <select required className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white text-xs outline-none focus:border-red-600 font-bold appearance-none cursor-pointer" value={unlockData.trainerId} onChange={e => setUnlockData({ ...unlockData, trainerId: e.target.value })}><option value="" disabled>-- Choose Coach --</option>{trainers.map(t => (<option key={t._id} value={t._id}>{t.name.toUpperCase()}</option>))}</select>
              </div>
              <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Diet Type</label>
                <div className="grid grid-cols-2 gap-2">{['Veg', 'Non-Veg', 'Vegan', 'Eggitarian'].map((type) => (<button key={type} type="button" onClick={() => setUnlockData({ ...unlockData, dietType: type })} className={`py-3 rounded-xl text-[10px] font-black uppercase transition-all border ${unlockData.dietType === type ? 'bg-red-600 border-red-600 text-white shadow-lg' : 'bg-black border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>{type}</button>))}</div>
              </div>
              <div className="space-y-1"><label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Activity Level</label>
                <select className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white text-xs outline-none cursor-pointer font-bold appearance-none" value={unlockData.activityLevel} onChange={e => setUnlockData({ ...unlockData, activityLevel: e.target.value })}><option value="Sedentary">Sedentary</option><option value="Moderate">Moderate</option><option value="Very Active">Very Active</option></select>
              </div>
              <div className="pt-4 border-t border-zinc-800 sticky bottom-0 bg-[#0f0f0f] mt-auto">
                <div className="flex justify-between items-center mb-4 px-1"><p className="text-zinc-500 text-[10px] font-black uppercase">Service Fee</p><p className="text-white font-black text-xl tracking-tighter">₹2,499.00</p></div>
                <div className="flex gap-4"><button type="button" onClick={() => setShowUnlockForm(false)} className="flex-1 py-4 bg-zinc-900 text-zinc-500 rounded-2xl font-black uppercase text-[10px] hover:text-white transition">Cancel</button><button type="submit" className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl shadow-red-900/30 hover:bg-red-700 transition">Pay & Unlock</button></div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW DIET MODAL [Displays Assigned Plan] --- */}
      {showDietModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-2xl rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button onClick={() => setShowDietModal(false)} className="absolute top-6 right-8 text-zinc-500 hover:text-white transition"><FaTimes size={24} /></button>
            <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3"><FaUtensils className="text-red-600" /> My Nutrition Plan</h3>
            <div className="overflow-y-auto custom-scrollbar pr-2 space-y-4">
              {dietPlan.length > 0 ? dietPlan.map((item, index) => (
                <div key={index} className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between gap-4">
                  <div><span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{item.time}</span><h4 className="text-lg font-bold text-white mt-1">{item.meal}</h4><p className="text-zinc-500 text-sm mt-1">{item.notes || 'Eat healthy, stay fit!'}</p></div>
                  <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-6 text-center"><div><p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Calories</p><p className="text-white font-black text-lg">{item.calories || '--'}</p></div></div>
                </div>
              )) : <div className="text-center py-12"><p className="text-zinc-500">Your trainer hasn't uploaded detailed meals yet. Please check back soon!</p></div>}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-black/90 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#18181b] w-full max-w-2xl rounded-[2rem] border border-gray-200 dark:border-zinc-700 shadow-2xl relative my-8 p-8">
            <div className="bg-zinc-900/80 p-6 border-b border-zinc-800 flex justify-between items-center rounded-t-[2rem]"><h3 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-tighter"><FaUserEdit className="text-[#E50914]" /> Update Profile</h3><button onClick={() => setShowModal(false)}><FaTimes className="text-zinc-500 hover:text-white" size={20} /></button></div>
            <form onSubmit={handleUpdateProfile} className="space-y-6 mt-4 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Name</label><input type="text" className="w-full bg-black border border-zinc-700 rounded-xl p-3 text-white text-xs" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} /></div>
                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Email</label><input type="email" disabled className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-zinc-500 text-xs cursor-not-allowed" value={formData.email || ''} /></div>

                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Phone</label><div className="relative"><FaPhone className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="text" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div></div>
                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Age</label><div className="relative"><FaBirthdayCake className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="number" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.age || ''} onChange={e => setFormData({ ...formData, age: e.target.value })} /></div></div>

                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Height (cm)</label><div className="relative"><FaRulerVertical className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="number" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.height || ''} onChange={e => setFormData({ ...formData, height: e.target.value })} /></div></div>
                <div><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Weight (kg)</label><div className="relative"><FaWeight className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="number" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.weight || ''} onChange={e => setFormData({ ...formData, weight: e.target.value })} /></div></div>

                <div className="col-span-2"><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Address</label><div className="relative"><FaMapMarkerAlt className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="text" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} /></div></div>

                <div className="col-span-2"><label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Emergency Contact</label><div className="relative"><FaExclamationTriangle className="absolute left-3 top-3.5 text-zinc-600 size-3" /><input type="text" placeholder="Name - Phone" className="w-full bg-black border border-zinc-700 rounded-xl p-3 pl-8 text-white text-xs" value={formData.emergencyContact || ''} onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })} /></div></div>
              </div>
              <button type="submit" className="w-full py-4 bg-[#E50914] text-white font-black uppercase text-xs rounded-2xl shadow-xl hover:bg-red-700 transition">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* WORKOUT REQUEST MODAL */}
      {showWorkoutModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 animate-in zoom-in-95 duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-sm rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 p-8 shadow-2xl relative">
            <button onClick={() => setShowWorkoutModal(false)} className="absolute top-6 right-8 text-zinc-500 hover:text-white transition"><FaTimes size={20} /></button>
            <h3 className="text-xl font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3"><FaDumbbell className="text-red-600" /> Request Workout</h3>
            <form onSubmit={handleRequestWorkout} className="space-y-4">
              <div>
                <label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Select Trainer</label>
                <select
                  required
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-xs outline-none focus:border-red-600 font-bold appearance-none cursor-pointer"
                  value={selectedWorkoutTrainer}
                  onChange={e => setSelectedWorkoutTrainer(e.target.value)}
                >
                  <option value="" disabled>-- Choose Coach --</option>
                  {trainers.map(t => (<option key={t._id} value={t._id}>{t.name.toUpperCase()}</option>))}
                </select>
              </div>
              <button type="submit" className="w-full py-4 bg-[#E50914] text-white rounded-2xl font-black uppercase text-[10px] shadow-xl shadow-red-900/30 hover:bg-red-700 transition">
                Send Request
              </button>
            </form>
          </div>
        </div>
      )}
      {/* VIEW WORKOUT PLAN MODAL */}
      {showWorkoutPlanModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-2xl rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button onClick={() => setShowWorkoutPlanModal(false)} className="absolute top-6 right-8 text-zinc-500 hover:text-white transition"><FaTimes size={24} /></button>
            <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3"><FaDumbbell className="text-red-600" /> My Workout Plan</h3>
            <div className="overflow-y-auto custom-scrollbar pr-2 whitespace-pre-wrap text-sm font-medium text-gray-700 dark:text-gray-300">
              {services.workout.planContent || "No details available."}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT HISTORY MODAL */}
      {showPaymentHistory && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 animate-in zoom-in-95 duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-4xl rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button onClick={() => setShowPaymentHistory(false)} className="absolute top-6 right-8 text-zinc-500 hover:text-white transition"><FaTimes size={24} /></button>
            <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3"><FaFileInvoiceDollar className="text-green-500" /> Payment History</h3>

            <div className="overflow-y-auto custom-scrollbar pr-2">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                    <th className="p-4">Date</th>
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Mode</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  {payments.length === 0 ? (
                    <tr><td colSpan="6" className="p-8 text-center text-zinc-500 italic">No payment records found.</td></tr>
                  ) : (
                    payments.map((pay) => (
                      <tr key={pay._id} className="border-b border-zinc-800 hover:bg-zinc-900/50 transition">
                        <td className="p-4">{new Date(pay.date).toLocaleDateString()}</td>
                        <td className="p-4 font-mono text-xs text-zinc-500">{pay.transactionId}</td>
                        <td className="p-4 text-green-500">₹{pay.amount}</td>
                        <td className="p-4 capitalize">{pay.paymentMode}</td>
                        <td className="p-4"><span className="bg-green-500/10 text-green-500 px-2 py-1 rounded text-[10px] uppercase tracking-widest">Completed</span></td>
                        <td className="p-4">
                          <button onClick={() => toast.info(`Downloading Invoice_${pay.transactionId}...`)} className="text-[10px] bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 px-3 py-1 rounded hover:bg-gray-100 dark:hover:bg-zinc-700 transition">Invoice</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MemberDashboard;