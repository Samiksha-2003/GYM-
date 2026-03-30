

import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FaClock, FaUserTie, FaCheckCircle, FaUsers,
  FaCalendarAlt, FaTicketAlt, FaInfoCircle, FaTimes, FaDumbbell, FaListUl, FaPlus
} from 'react-icons/fa';

import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Autoplay, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';

/* ===================== EXTENDED METADATA ===================== */
const classMetadata = {
  "yoga flow": {
    expect: "A meditative yet physically challenging flow focused on alignment, breath, and mobility.",
    activities: [
      { name: "Vinyasa Sequencing", img: "https://images.unsplash.com/photo-1544367563-12123d8966bf?auto=format&fit=crop&q=60&w=500" },
      { name: "Pranayama Breathwork", img: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=60&w=500" },
      { name: "Deep Relaxation", img: "https://images.unsplash.com/photo-1593114051525-492987102e3b?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Enhance flexibility and reduce mental stress."
  },
  "bodybuilding": {
    expect: "Pure hypertrophy training targeting major muscle groups with high-volume sets.",
    activities: [
      { name: "Compound Lifting", img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=60&w=500" },
      { name: "Isolation Finishers", img: "https://images.unsplash.com/photo-1581009146145-b5ef03a7403f?auto=format&fit=crop&q=60&w=500" },
      { name: "Form Correction", img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Maximum muscle growth and structural strength."
  },
  "strength training": {
    expect: "Focus on increasing raw power through functional multi-joint movements.",
    activities: [
      { name: "Deadlifts", img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=60&w=500" },
      { name: "Power Cleans", img: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=60&w=500" },
      { name: "Squat Depth", img: "https://images.unsplash.com/photo-1534367507873-d2b7e24959cf?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Increased bone density and functional power."
  },
  "mma training": {
    expect: "A high-intensity session focusing on striking technique and explosive core power.",
    activities: [
      { name: "Heavy Bag Drills", img: "https://images.unsplash.com/photo-1552072092-7f9b8d63efcb?auto=format&fit=crop&q=60&w=500" },
      { name: "Grappling", img: "https://images.unsplash.com/photo-1599058917232-d750c1259bb3?auto=format&fit=crop&q=60&w=500" },
      { name: "Conditioning", img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Full-body coordination and defensive skills."
  },
  "cardio blast": {
    expect: "High-intensity interval training designed to burn maximum fat and increase endurance.",
    activities: [
      { name: "Burpees", img: "https://images.unsplash.com/photo-1538805060512-035361bcd763?auto=format&fit=crop&q=60&w=500" },
      { name: "Sprinting", img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Improved cardiovascular health and metabolic rate."
  },
  "zumba": {
    expect: "High-energy dance session choreographed to international rhythms.",
    activities: [
      { name: "Latin Dance", img: "https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&q=60&w=500" },
      { name: "Body Toning", img: "https://images.unsplash.com/photo-1518611012118-29a8d63ee0c2?auto=format&fit=crop&q=60&w=500" }
    ],
    benefit: "Stress relief and full-body cardio."
  },
};

const getClassImage = (name) => {
  const n = name?.toLowerCase() || '';
  if (n.includes('yoga')) return "https://images.unsplash.com/photo-1599447421416-3414500d18a5?q=80&w=1600";
  if (n.includes('bodybuilding')) return "https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?q=80&w=1600";
  if (n.includes('strength')) return "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1600";
  if (n.includes('mma')) return "https://images.unsplash.com/photo-1552072092-7f9b8d63efcb?q=80&w=1600";
  if (n.includes('cardio')) return "https://images.unsplash.com/photo-1538805060512-035361bcd763?q=80&w=1600";
  if (n.includes('zumba')) return "https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?q=80&w=1600";
  return "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&q=80&w=1600";
};

const Classes = () => {
  const { user } = useContext(AuthContext);
  const [classes, setClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    className: '', trainer: '', startTime: '', duration: 60, capacity: 20
  });

  useEffect(() => {
    fetchClasses();
    if (user?.role === 'admin') fetchTrainers();
  }, [user?.role]);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      const now = new Date();

      // LOGIC: Sort Expired to bottom
      const processedData = res.data.sort((a, b) => {
        const aEnd = new Date(new Date(a.startTime).getTime() + a.duration * 60000);
        const bEnd = new Date(new Date(b.startTime).getTime() + b.duration * 60000);
        const aExpired = now > aEnd;
        const bExpired = now > bEnd;
        return aExpired - bExpired; // Active (0) before Expired (1)
      });

      // Filter logic: Only hide members' view of sessions ended > 3 hours ago
      if (user?.role === 'member') {
        const visible = processedData.filter(cls => {
          const endTime = new Date(new Date(cls.startTime).getTime() + cls.duration * 60000);
          const hideTime = new Date(endTime.getTime() + 3 * 60 * 60000);
          return now < hideTime;
        });
        setClasses(visible);
      } else {
        setClasses(processedData);
      }
      setLoading(false);
    } catch {
      toast.error('Sync failed');
      setLoading(false);
    }
  };

  const fetchTrainers = async () => {
    try {
      const res = await api.get('/trainers');
      setTrainers(res.data);
    } catch { console.error("Trainers failed"); }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classes', formData);
      toast.success("Session Scheduled!");
      setIsAddModalOpen(false);
      fetchClasses();
    } catch (err) { toast.error("Creation failed"); }
  };

  const handleBookClass = async (classId) => {
    try {
      await api.post(`/classes/${classId}/book`);
      toast.success("Joined Class!");
      fetchClasses();
    } catch (err) { toast.error("Booking failed"); }
  };

  if (loading) return <div className="h-screen bg-white dark:bg-black flex items-center justify-center text-red-600 font-black animate-pulse uppercase tracking-[1em]">Powering Up</div>;

  const info = selectedClass ? (classMetadata[selectedClass.className.toLowerCase()] || classMetadata["yoga flow"]) : null;

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-[#030303] flex flex-col relative select-none overflow-x-hidden transition-colors duration-300">

      {/* 1. ADMIN CREATE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-white/80 dark:bg-black/95 backdrop-blur-xl" onClick={() => setIsAddModalOpen(false)} />
          <form onSubmit={handleCreateClass} className="relative z-10 bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-red-900/30 p-10 rounded-[3rem] max-w-lg w-full shadow-2xl space-y-6">
            <h2 className="text-3xl font-black italic uppercase text-gray-900 dark:text-white">Schedule <span className="text-red-600">Session</span></h2>
            <div className="space-y-4">
              <select required className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl text-gray-700 dark:text-zinc-400 outline-none focus:border-red-600 transition appearance-none" onChange={(e) => setFormData({ ...formData, className: e.target.value })}>
                <option value="">Select Class Type</option>
                {Object.keys(classMetadata).map(k => <option key={k} value={k} className="uppercase">{k}</option>)}
              </select>
              <select required className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl text-gray-700 dark:text-zinc-400 outline-none focus:border-red-600 transition appearance-none" onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}>
                <option value="">Assign Trainer</option>
                {trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <input required type="datetime-local" className="bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl text-gray-900 dark:text-white outline-none focus:border-red-600" onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
                <input required type="number" placeholder="Duration (Min)" className="bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl text-gray-900 dark:text-white outline-none focus:border-red-600" onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
              </div>
              <input required type="number" placeholder="Capacity" className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl text-gray-900 dark:text-white outline-none focus:border-red-600" onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} />
            </div>
            <button type="submit" className="w-full bg-red-600 py-4 rounded-2xl text-white font-black uppercase hover:bg-gray-900 dark:hover:bg-red-700 transition-all shadow-lg shadow-red-900/20">Create Session</button>
          </form>
        </div>
      )}

      {/* 2. DETAILS POPUP */}
      {selectedClass && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-white/80 dark:bg-black/90 backdrop-blur-3xl transition-all duration-500" onClick={() => setSelectedClass(null)} />
          <div className="relative z-10 bg-white dark:bg-[#080808]/95 border border-gray-200 dark:border-white/5 p-12 rounded-[3.5rem] max-w-2xl w-full shadow-2xl animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setSelectedClass(null)} className="absolute top-10 right-10 text-gray-400 dark:text-zinc-600 hover:text-red-600 dark:hover:text-white transition"><FaTimes size={24} /></button>
            <h2 className="text-5xl font-black italic uppercase text-gray-900 dark:text-red-600 mb-8 tracking-tighter leading-none">{selectedClass.className}</h2>
            <div className="grid grid-cols-2 gap-y-6 gap-x-12 mb-10 border-b border-gray-100 dark:border-white/5 pb-10">
              <p className="flex items-center gap-3 text-[9px] font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest"><FaUserTie className="text-red-600" /> {selectedClass.trainer?.name || "Expert"}</p>
              <p className="flex items-center gap-3 text-[9px] font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest"><FaCalendarAlt className="text-red-600" /> {new Date(selectedClass.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
              <p className="flex items-center gap-3 text-[9px] font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest"><FaClock className="text-red-600" /> {selectedClass.duration} MIN</p>
              <p className="flex items-center gap-3 text-[9px] font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest"><FaUsers className="text-red-600" /> {selectedClass.capacity - (selectedClass.enrolledMembers?.length || 0)} / {selectedClass.capacity}</p>
            </div>
            <div className="space-y-10">
              <div>
                <h4 className="text-gray-900 dark:text-white font-black uppercase text-[11px] tracking-[0.2em] mb-3">Session Objective</h4>
                <p className="text-gray-500 dark:text-zinc-500 text-xs italic leading-relaxed border-l border-red-600 pl-6">{info?.expect} {info?.benefit}</p>
              </div>
              <div>
                <h4 className="text-gray-900 dark:text-white font-black uppercase text-[11px] tracking-[0.2em] mb-5">Curriculum Flow</h4>
                <div className="grid grid-cols-3 gap-5">
                  {info?.activities.map((act, i) => (
                    <div key={i} className="group relative rounded-3xl overflow-hidden h-28 border border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#0a0a0a]">
                      <img src={act.img} className="h-full w-full object-cover opacity-60 dark:opacity-20 group-hover:opacity-100 dark:group-hover:opacity-60 transition duration-700" alt={act.name} />
                      <div className="absolute inset-0 flex items-center justify-center p-3 text-center"><span className="text-[7px] font-black uppercase text-gray-900 dark:text-white tracking-widest leading-tight bg-white/80 dark:bg-transparent p-1 rounded backdrop-blur-sm dark:backdrop-blur-none">{act.name}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. HEADER */}
      <div className="relative z-50 p-10 flex justify-between items-end">
        <h1 className="text-4xl font-black italic uppercase text-gray-900 dark:text-white tracking-tighter leading-none">Live <span className="text-red-600">Sessions</span></h1>
        {user?.role === 'admin' && <button onClick={() => setIsAddModalOpen(true)} className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-red-600/50 hover:bg-red-600 text-gray-900 dark:text-white hover:text-white px-8 py-4 rounded-2xl font-black uppercase text-[9px] tracking-widest transition-all duration-500 flex items-center gap-2"><FaPlus /> New Session</button>}
      </div>

      {/* 4. CONDITIONAL VIEW */}
      <div className="flex-1 px-10 pb-16 flex items-center">
        {user?.role === 'member' ? (
          <Swiper effect={'coverflow'} centeredSlides={true} slidesPerView={'auto'} loop={classes.length > 3} coverflowEffect={{ rotate: 0, stretch: -40, depth: 300, modifier: 2.5, slideShadows: false }} modules={[EffectCoverflow, Pagination, Autoplay, Mousewheel]} className="w-full !overflow-visible pt-10">
            {classes.map(cls => (
              <SwiperSlide key={cls._id} className="w-[260px] md:w-[340px]">
                <ClassCard cls={cls} user={user} onBook={handleBookClass} onDetails={setSelectedClass} isSlider={true} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 w-full self-start">
            {classes.map(cls => <ClassCard key={cls._id} cls={cls} user={user} onBook={handleBookClass} onDetails={setSelectedClass} isSlider={false} />)}
          </div>
        )}
      </div>
    </div>
  );
};

/* ===================== SHARED CARD COMPONENT ===================== */
const ClassCard = ({ cls, user, onBook, onDetails, isSlider }) => {
  const joined = cls.enrolledMembers?.length || 0;
  const remaining = cls.capacity - joined;
  const isBooked = cls.enrolledMembers?.some(m => (m._id === user?._id || m === user?._id));
  const now = new Date();
  const startTime = new Date(cls.startTime);
  const endTime = new Date(startTime.getTime() + cls.duration * 60000);
  const isExpired = now > endTime;

  return (
    <div className={`relative ${isSlider ? 'h-[440px]' : 'h-[400px]'} w-full bg-white dark:bg-[#080808] rounded-[2.5rem] overflow-hidden border transition-all duration-700 shadow-xl dark:shadow-2xl group
      ${isExpired ? 'border-red-900/20 grayscale-[0.5] brightness-[0.5]' : 'border-gray-100 dark:border-white/5 hover:border-red-600/40'}`}>

      <img src={getClassImage(cls.className)} className="absolute inset-0 h-full w-full object-cover opacity-10 dark:opacity-30 group-hover:opacity-20 dark:group-hover:opacity-50 transition-transform duration-1000 group-hover:scale-110" alt="class" />
      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-gray-50/20 dark:from-[#030303] dark:via-transparent dark:to-black/20" />

      {/* TIME & DATE */}
      <div className="absolute top-7 left-7 flex flex-col gap-0.5 bg-gray-100/80 dark:bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/5">
        <span className="text-[7px] font-black uppercase text-red-600 tracking-widest block leading-none mb-1">Schedule</span>
        <h4 className="text-[11px] font-black italic text-gray-900 dark:text-white uppercase leading-none">{startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</h4>
        <span className="text-[9px] font-bold text-gray-500 dark:text-zinc-500 uppercase tracking-tighter">{startTime.toLocaleDateString([], { day: '2-digit', month: 'short' })}</span>
      </div>

      {/* SEATS */}
      <div className="absolute top-7 right-7 text-right">
        <div className="flex items-baseline justify-end gap-1 text-gray-900 dark:text-white font-black italic bg-gray-100/80 dark:bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/5">
          <span className="text-2xl leading-none">{remaining}</span> <span className="text-red-600 text-[10px]">/ {cls.capacity}</span>
        </div>
      </div>

      {/* EXPIRED LOGO */}
      {isExpired && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/50 dark:bg-black/30">
          <div className="bg-gray-100 dark:bg-[#0a0a0a] text-red-600 px-6 py-2 font-black text-[9px] uppercase tracking-[0.3em] -rotate-12 border border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
            Session Closed
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 w-full p-8">
        <h2 className="text-2xl font-black uppercase italic text-gray-900 dark:text-white mb-6 leading-none tracking-tighter group-hover:translate-x-2 transition-transform duration-500">{cls.className}</h2>
        <div className="flex gap-3">
          <button onClick={() => onDetails(cls)} className="flex-1 py-3.5 rounded-2xl font-black uppercase text-[8px] tracking-widest bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2"><FaInfoCircle className="text-red-600" /> Details</button>

          <button
            onClick={() => !isExpired && user.role === 'member' && onBook(cls._id)}
            disabled={isBooked || remaining === 0 || isExpired}
            className={`flex-[1.6] py-3.5 rounded-2xl font-black uppercase text-[8px] tracking-widest transition-all duration-500 
            ${isExpired ? 'bg-gray-200 dark:bg-zinc-900 text-gray-500 dark:text-zinc-700 cursor-not-allowed border border-gray-300 dark:border-white/5' :
                isBooked ? 'bg-gray-200 dark:bg-zinc-800 text-red-500 border border-red-600/20' :
                  remaining === 0 ? 'bg-gray-200 dark:bg-zinc-900 text-gray-500 dark:text-zinc-700' :
                    'bg-red-600 text-white hover:bg-red-700 shadow-[0_0_25px_rgba(220,38,38,0.4)]'}`}
          >
            {isExpired ? 'Closed' : isBooked ? 'Joined' : remaining === 0 ? 'Full' : user.role === 'member' ? 'Book Now' : 'Active'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Classes;