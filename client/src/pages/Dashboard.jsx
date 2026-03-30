import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { 
  FaUserTie, FaUsers, FaRupeeSign, FaDumbbell, 
  FaCalendarCheck, FaChartLine, FaPlus, FaCog 
} from 'react-icons/fa';
import MemberDashboard from './MemberDashboard';
import MemberActivity from '../components/MemberActivity'; //

// Mock Data for Admin Graph
const adminData = [
  { name: 'Mon', revenue: 4000 }, { name: 'Tue', revenue: 3000 }, { name: 'Wed', revenue: 5000 },
  { name: 'Thu', revenue: 2780 }, { name: 'Fri', revenue: 1890 }, { name: 'Sat', revenue: 6390 },
  { name: 'Sun', revenue: 3490 },
];
 
const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ members: 0, trainers: 0, classes: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  // --- FETCH DATA BASED ON ROLE ---
  useEffect(() => {
    if (user?.role === 'admin') fetchAdminStats();
    if (user?.role === 'trainer') fetchTrainerStats();
  }, [user]);

  const fetchAdminStats = async () => {
    try {
      const [members, trainers, classes, payments] = await Promise.all([
        api.get('/users?role=member'),
        api.get('/trainers'),
        api.get('/classes'),
        api.get('/payments')
      ]);
      
      const totalRev = (payments.data || []).reduce((acc, curr) => acc + (curr.amount || 0), 0);
      
      setStats({
        members: members.data?.length || 0,
        trainers: trainers.data?.length || 0,
        classes: classes.data?.length || 0,
        revenue: totalRev
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchTrainerStats = async () => {
    // Logic for trainer stats can go here
    setLoading(false);
  };

  // ------------------------------------------------------------------
  // 1. MEMBER VIEW (Already Polished)
  // ------------------------------------------------------------------
  if (user?.role === 'member') {
    return <MemberDashboard />;
  }

  // ------------------------------------------------------------------
  // 2. ADMIN VIEW (Redesigned)
  // ------------------------------------------------------------------
  if (user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-black text-white p-8 md:p-12 animate-fade-in pb-32">
        {/* Header */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-5xl font-extrabold uppercase tracking-tight mb-2">Admin Control</h1>
            <p className="text-zinc-500 font-bold tracking-widest text-sm">Gym Management System</p>
          </div>
          <div className="hidden md:block">
            <p className="text-right text-[#E50914] font-bold text-xl">{new Date().toDateString()}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
           {[
             { label: 'Total Members', val: stats.members, icon: <FaUsers />, color: 'text-blue-500' },
             { label: 'Active Trainers', val: stats.trainers, icon: <FaUserTie />, color: 'text-purple-500' },
             { label: 'Total Classes', val: stats.classes, icon: <FaDumbbell />, color: 'text-orange-500' },
             { label: 'Revenue (INR)', val: `₹${stats.revenue.toLocaleString()}`, icon: <FaRupeeSign />, color: 'text-green-500' },
           ].map((item, idx) => (
             <div key={idx} className="bg-[#121212] p-6 rounded-3xl border border-zinc-800 hover:border-[#E50914] transition-all duration-300 group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <span className="text-6xl">{item.icon}</span>
                </div>
                <div className={`p-3 rounded-full bg-zinc-900 w-fit mb-4 text-xl ${item.color}`}>
                   {item.icon}
                </div>
                <h3 className="text-4xl font-extrabold text-white mb-1">{item.val}</h3>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider">{item.label}</p>
             </div>
           ))}
        </div>

        {/* Main Section: Graph & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-auto lg:h-[450px]">
           
           {/* Revenue Graph */}
           <div className="lg:col-span-2 bg-[#121212] rounded-[2.5rem] p-8 border border-zinc-800 flex flex-col relative overflow-hidden">
              <div className="flex justify-between items-center mb-6 z-10">
                 <h2 className="text-2xl font-bold text-white">Revenue Analytics</h2>
                 <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#E50914]"></span>
                    <span className="text-xs text-zinc-400 uppercase font-bold">This Week</span>
                 </div>
              </div>
              <div className="flex-1 w-full h-full min-h-[250px] z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={adminData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E50914" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#E50914" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000', borderColor: '#333', borderRadius: '10px' }}
                      itemStyle={{ color: '#E50914' }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#E50914" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              {/* Background Glow */}
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#E50914] rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
           </div>

           {/* Quick Actions Stack */}
           <div className="bg-[#121212] rounded-[2.5rem] p-8 border border-zinc-800 flex flex-col gap-4">
              <h2 className="text-2xl font-bold text-white mb-2">Quick Actions</h2>
              
              <Link to="/members" className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/50 hover:bg-[#E50914] transition-colors duration-300 group cursor-pointer border border-zinc-800 hover:border-red-600">
                 <div className="bg-black p-3 rounded-full text-white group-hover:text-[#E50914] transition"><FaPlus /></div>
                 <div>
                    <h4 className="font-bold text-white">Add Member</h4>
                    <p className="text-xs text-zinc-500 group-hover:text-white/80">Register new user</p>
                 </div>
              </Link>

              <Link to="/classes" className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/50 hover:bg-[#E50914] transition-colors duration-300 group cursor-pointer border border-zinc-800 hover:border-red-600">
                 <div className="bg-black p-3 rounded-full text-white group-hover:text-[#E50914] transition"><FaCalendarCheck /></div>
                 <div>
                    <h4 className="font-bold text-white">Schedule Class</h4>
                    <p className="text-xs text-zinc-500 group-hover:text-white/80">Create new session</p>
                 </div>
              </Link>

              <Link to="/settings" className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/50 hover:bg-[#E50914] transition-colors duration-300 group cursor-pointer border border-zinc-800 hover:border-red-600">
                 <div className="bg-black p-3 rounded-full text-white group-hover:text-[#E50914] transition"><FaCog /></div>
                 <div>
                    <h4 className="font-bold text-white">System Settings</h4>
                    <p className="text-xs text-zinc-500 group-hover:text-white/80">Configure gym details</p>
                 </div>
              </Link>
           </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. TRAINER VIEW (Redesigned with Member Activity)
  // ------------------------------------------------------------------
  if (user?.role === 'trainer') {
    return (
      <div className="min-h-screen bg-black text-white p-8 md:p-12 animate-fade-in pb-32">
         {/* Hero Section */}
         <div className="relative w-full h-[300px] rounded-[3rem] overflow-hidden mb-12 border border-zinc-800 group">
            <img 
              src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop" 
              alt="Trainer Hero" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            
            <div className="absolute bottom-10 left-10">
               <div className="flex items-center gap-4 mb-2">
                 <span className="bg-[#E50914] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">Trainer Panel</span>
                 <span className="text-zinc-300 text-xs font-bold uppercase tracking-widest">{user?.email}</span>
               </div>
               <h1 className="text-5xl md:text-6xl font-black uppercase text-white tracking-tight">Welcome, {user?.name}</h1>
            </div>
         </div>

         {/* MAIN DASHBOARD GRID */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* COLUMN 1: Quick Stats */}
            <div className="space-y-6">
               <div className="bg-[#121212] p-8 rounded-[2rem] border border-zinc-800 flex items-center gap-6 shadow-lg">
                  <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center text-3xl text-[#E50914]">
                     <FaUserTie />
                  </div>
                  <div>
                     <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider">My Clients</p>
                     <h3 className="text-4xl font-extrabold text-white">24</h3>
                  </div>
               </div>

               <div className="bg-[#121212] p-8 rounded-[2rem] border border-zinc-800 flex items-center gap-6 shadow-lg">
                  <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center text-3xl text-[#E50914]">
                     <FaCalendarCheck />
                  </div>
                  <div>
                     <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Classes This Week</p>
                     <h3 className="text-4xl font-extrabold text-white">12</h3>
                  </div>
               </div>
            </div>

         
{/* COLUMN 2: Member Activity Box */}
<div className="lg:col-span-1 shadow-2xl shadow-red-900/10">
    {/* CRITICAL FIX: 
       We pass 'isTrainer={true}' so the component knows to show a client list.
       We do NOT pass a fixed userId yet; you will select it from the dropdown.
    */}
    <MemberActivity 
        userName={user?.name} 
        isTrainer={true} 
        trainerId={user?._id} 
    />
</div>

            {/* COLUMN 3: Today's Schedule (Vertical Stack) */}
            <div className="lg:col-span-1 bg-[#121212] p-8 rounded-[2.5rem] border border-zinc-800 flex flex-col relative overflow-hidden shadow-lg h-[500px]">
               <div className="flex justify-between items-start z-10 mb-6">
                  <h2 className="text-2xl font-bold text-white uppercase italic">Today's Schedule</h2>
                  <Link to="/classes" className="text-[#E50914] font-bold text-xs hover:underline uppercase tracking-wider">View All</Link>
               </div>
               
               {/* Vertical Scrollable Schedule List */}
               <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar z-10 h-full">
                  {['09:00 AM - CrossFit', '11:30 AM - Yoga', '04:00 PM - Strength', '06:00 PM - HIIT'].map((item, i) => (
                    <div key={i} className="min-h-[100px] bg-zinc-900 rounded-2xl p-5 flex flex-col justify-between border border-zinc-800 hover:border-[#E50914] transition group cursor-pointer shrink-0">
                       <div className="flex justify-between items-start">
                          <span className="w-8 h-8 rounded-full bg-black text-[#E50914] flex items-center justify-center font-bold text-xs border border-zinc-800">{i+1}</span>
                          <span className="text-[10px] bg-zinc-800 px-2 py-1 rounded text-zinc-400 font-bold uppercase">45 min</span>
                       </div>
                       <div>
                          <p className="text-white font-bold text-md leading-tight">{item.split('-')[1]}</p>
                          <p className="text-zinc-500 text-xs font-bold mt-1">{item.split('-')[0]}</p>
                       </div>
                    </div>
                  ))}
                  
                  <div className="min-h-[80px] flex items-center justify-center border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-600 font-bold hover:text-white hover:border-zinc-600 transition cursor-pointer shrink-0 uppercase text-xs tracking-widest gap-2">
                     <FaPlus /> Add Class
                  </div>
               </div>
               
               {/* Decorative BG */}
               <div className="absolute right-0 bottom-0 w-64 h-64 bg-gradient-to-t from-[#E50914]/10 to-transparent pointer-events-none"></div>
            </div>
         </div>
      </div>
    );
  }

  return <div className="text-white p-10">Unknown Role</div>;
};

export default Dashboard;