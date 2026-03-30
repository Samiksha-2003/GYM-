import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import io from 'socket.io-client';
import {
  FaDumbbell, FaUtensils, FaClock,
  FaCalendarAlt, FaUsers, FaComments,
  FaPaperPlane, FaChevronRight, FaInfoCircle, FaCircle,
  FaBell, FaLock, FaCheckCircle, FaExclamationCircle
} from 'react-icons/fa';

const socket = io.connect("http://localhost:5001");

const TrainerDashboard = () => {
  const { user: contextUser } = useContext(AuthContext);
  const [dbUser, setDbUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState("");

  // Chat State
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const scrollRef = useRef();

  // Tab State
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'workout' | 'diet'

  // Assignment State
  const [workoutPlan, setWorkoutPlan] = useState("");
  const [dietPlan, setDietPlan] = useState("");

  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);

  const [selectedClassId, setSelectedClassId] = useState(null);

  const schedule = [
    { id: 1, name: 'CrossFit', time: '09:00 AM', duration: '45 MIN', attendees: 12, maxCapacity: 20, focus: 'HIIT' },
    { id: 2, name: 'Yoga', time: '11:30 AM', duration: '45 MIN', attendees: 8, maxCapacity: 20, focus: 'Flexibility' },
    { id: 3, name: 'Strength', time: '04:00 PM', duration: '45 MIN', attendees: 15, maxCapacity: 20, focus: 'Form' }
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const profileRes = await api.get('/users/profile');
        setDbUser(profileRes.data);

        const memberRes = await api.get('/users/members');
        if (memberRes.data && Array.isArray(memberRes.data)) {
          setMembers(memberRes.data);
        }
      } catch (err) {
        console.error("API Error:", err.response?.data || err.message);
      }
    };
    fetchDashboardData();

    if (contextUser?._id) {
      socket.emit('join_room', contextUser._id);
      fetchNotifications();
    }

    socket.on('receive_query', (data) => {
      const msg = data.data || data;
      setChatHistory(prev => [...prev, msg]);
    });

    return () => socket.off('receive_query');
  }, [contextUser]);

  const fetchNotifications = async () => {
    try {
      if (!contextUser?._id) return;
      const res = await api.get(`/notifications/${contextUser._id}`);
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch (err) { console.error("Notif Error", err); }
  };

  const markNotificationsRead = async () => {
    try {
      await api.put(`/notifications/read/${contextUser._id}`);
      setUnreadCount(0);
    } catch (err) { }
  };

  useEffect(() => {
    if (selectedMember && contextUser?._id) {
      // Load Chat
      const loadHistory = async () => {
        try {
          const res = await api.get(`/inquiries/history/${selectedMember}/${contextUser._id}`);
          setChatHistory(res.data);
        } catch (err) { }
      };
      loadHistory();

      // Load Existing Plans (Optional: fetch current plans to edit?) 
      // For now, start fresh or logic to fetch existing plan content would go here.
    }
  }, [selectedMember, contextUser]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, activeTab]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedMember || !message) return toast.error("Select a member first.");

    const memberObj = members.find(m => m._id === selectedMember);
    const msgData = {
      memberId: selectedMember,
      memberName: memberObj?.name || 'Member',
      trainerId: contextUser._id,
      message: message,
      createdAt: new Date(),
      sender: 'trainer' // Helper for UI
    };

    try {
      await api.post('/inquiries', msgData);
      socket.emit('send_query', { room: selectedMember, data: msgData });
      setChatHistory([...chatHistory, msgData]);
      setMessage("");
    } catch (err) { toast.error("Failed to send."); }
  };

  const handleAssignWorkout = async () => {
    if (!selectedMember) return toast.error("Select a client.");
    if (!workoutPlan) return toast.error("Plan cannot be empty.");
    try {
      await api.put('/services/assign/workout', { userId: selectedMember, planContent: workoutPlan });
      toast.success("Workout Plan Assigned!");
      setWorkoutPlan("");
    } catch (err) { toast.error(err.response?.data?.message || "Assignment failed"); }
  };

  const handleAssignDiet = async () => {
    if (!selectedMember) return toast.error("Select a client.");
    if (!dietPlan) return toast.error("Plan cannot be empty.");
    try {
      await api.put('/services/assign/diet', { userId: selectedMember, planContent: dietPlan });
      toast.success("Diet Plan Assigned!");
      setDietPlan("");
    } catch (err) { toast.error(err.response?.data?.message || "Assignment failed"); }
  };

  const getMemberStatus = (memberId) => {
    const mem = members.find(m => m._id === memberId);
    return mem?.services || { diet: { status: 'none' } }; // Safe default
  };

  const displayUser = dbUser || contextUser;
  const currentMember = members.find(m => m._id === selectedMember);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-8 font-sans pb-24 transition-colors duration-300">

      {/* HEADER BANNER */}
      <div className="relative w-full h-64 rounded-[3rem] overflow-hidden mb-12 border border-gray-200 dark:border-zinc-800 shadow-xl dark:shadow-none">
        <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1470" className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-black/50 to-transparent dark:from-black dark:via-black/70"></div>
        <div className="absolute inset-0 flex flex-col justify-center px-12 z-10 text-white">
          <h1 className="text-6xl font-black uppercase italic tracking-tighter drop-shadow-lg">WELCOME, {displayUser?.name || 'TRAINER'}</h1>
        </div>

        {/* Notification Bell */}
        <div className="absolute top-8 right-8 z-20">
          <div className="relative cursor-pointer" onClick={() => { setShowNotifs(!showNotifs); if (unreadCount > 0) markNotificationsRead(); }}>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-full border border-white/20 hover:bg-white/20 transition">
              <FaBell size={24} className="text-white" />
            </div>
            {unreadCount > 0 && (
              <div className="absolute top-0 right-0 bg-[#E50914] text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-black">
                {unreadCount}
              </div>
            )}
          </div>

          {/* Notification Dropdown */}
          {showNotifs && (
            <div className="absolute top-16 right-0 w-80 bg-white dark:bg-[#121212] rounded-3xl shadow-2xl border border-gray-100 dark:border-zinc-800 overflow-hidden z-50">
              <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
                <h4 className="font-black uppercase italic text-sm">Notifications</h4>
              </div>
              <div className="max-h-64 overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400 font-bold uppercase">No new alerts</div>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className={`p-4 border-b border-gray-50 dark:border-zinc-900 text-xs ${!n.read ? 'bg-red-50 dark:bg-red-900/10' : ''}`}>
                      <p className="font-bold text-gray-800 dark:text-gray-200">{n.message}</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-8">

          {/* CONTROL HUB */}
          <div className="bg-white dark:bg-[#0f0f0f] rounded-[3.5rem] border border-gray-200 dark:border-zinc-900 p-8 h-[700px] flex flex-col relative shadow-2xl dark:shadow-none transition-colors">

            {/* Header with Tabs & Select */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-100 dark:border-zinc-800 gap-4">

              {/* Tabs */}
              <div className="flex bg-gray-100 dark:bg-black p-1 rounded-2xl">
                <button onClick={() => setActiveTab('chat')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'chat' ? 'bg-[#E50914] text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Chat</button>
                <button onClick={() => setActiveTab('workout')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'workout' ? 'bg-[#E50914] text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Workout</button>
                <button onClick={() => setActiveTab('diet')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === 'diet' ? 'bg-[#E50914] text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>Diet</button>
              </div>

              {/* Client Select */}
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="bg-gray-100 dark:bg-black border border-gray-300 dark:border-[#E50914] text-[10px] font-black uppercase text-gray-900 dark:text-white px-6 py-3 rounded-xl outline-none focus:ring-2 focus:ring-red-600 transition-colors cursor-pointer w-full md:w-auto"
              >
                <option value="">-- SELECT CLIENT --</option>
                {members.length > 0 ? (
                  members.map(m => <option key={m._id} value={m._id}>{m.name.toUpperCase()}</option>)
                ) : (
                  <option disabled>NO MEMBERS AVAILABLE</option>
                )}
              </select>
            </div>

            {/* CONTENT AREA */}
            <div className="flex-1 relative overflow-hidden flex flex-col">

              {/* 1. CHAT TAB */}
              {activeTab === 'chat' && (
                <>
                  <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 mb-4 pr-2 p-2">
                    {!selectedMember ? (
                      <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600 animate-pulse">
                        <FaUsers size={40} className="mb-4 opacity-50" />
                        <p className="text-xs font-bold uppercase tracking-widest">Select a client to start messaging</p>
                      </div>
                    ) : chatHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600">
                        <p className="text-xs italic">No previous messages.</p>
                        <p className="text-[10px] font-bold uppercase mt-2 text-[#E50914]">Say Hello!</p>
                      </div>
                    ) : (
                      chatHistory.map((msg, idx) => {
                        const isClient = msg.memberName === currentMember?.name || msg.name === currentMember?.name;
                        return (
                          <div key={idx} className={`flex flex-col ${!isClient ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-[70%] p-4 rounded-2xl text-xs font-bold shadow-sm ${!isClient ? 'bg-[#E50914] text-white rounded-br-none' : 'bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-bl-none'}`}>
                              {msg.message}
                            </div>
                            <span className="text-[9px] text-gray-400 dark:text-zinc-600 mt-1 uppercase font-bold px-1">
                              {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={scrollRef} />
                  </div>
                  <form onSubmit={handleSendMessage} className="flex gap-3 mt-auto">
                    <input
                      type="text" value={message} onChange={(e) => setMessage(e.target.value)}
                      disabled={!selectedMember} placeholder={selectedMember ? "Type your reply..." : "Select a client first..."}
                      className="flex-1 bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl px-6 py-4 text-gray-900 dark:text-white outline-none focus:border-[#E50914] transition-colors disabled:opacity-50 text-xs font-bold"
                    />
                    <button type="submit" disabled={!selectedMember || !message} className="bg-[#E50914] text-white px-6 rounded-2xl shadow-xl shadow-red-600/30 disabled:grayscale hover:bg-red-700 transition"><FaPaperPlane /></button>
                  </form>
                </>
              )}

              {/* 2. WORKOUT TAB */}
              {activeTab === 'workout' && (
                <div className="h-full flex flex-col">
                  {!selectedMember ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600">
                      <FaDumbbell size={40} className="mb-4 opacity-50" />
                      <p className="text-xs font-bold uppercase tracking-widest">Select Client to Assign Workout</p>
                    </div>
                  ) : (
                    <div className="animate-in fade-in zoom-in duration-300 h-full flex flex-col">
                      <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-2xl mb-4 border border-blue-100 dark:border-blue-900/30">
                        <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                          <FaInfoCircle />
                          <p className="text-xs font-bold">Standard Workout Plan (Free for all members)</p>
                        </div>
                      </div>
                      <textarea
                        value={workoutPlan}
                        onChange={(e) => setWorkoutPlan(e.target.value)}
                        placeholder="Enter detailed workout routine here...\n\nMonday: Chest & Triceps\n..."
                        className="flex-1 w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 text-sm font-medium outline-none focus:border-[#E50914] resize-none mb-4"
                      />
                      <button onClick={handleAssignWorkout} className="w-full bg-[#E50914] text-white py-4 rounded-2xl font-black uppercase tracking-wider shadow-lg shadow-red-600/30 hover:bg-red-700 transition">
                        Assign Workout
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 3. DIET TAB */}
              {activeTab === 'diet' && (
                <div className="h-full flex flex-col">
                  {!selectedMember ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600">
                      <FaUtensils size={40} className="mb-4 opacity-50" />
                      <p className="text-xs font-bold uppercase tracking-widest">Select Client to Assign Diet</p>
                    </div>
                  ) : (
                    // CHECK PAYMENT STATUS
                    (() => {
                      const status = getMemberStatus(selectedMember).diet?.status;
                      const isPaid = status === 'paid' || status === 'assigned';

                      if (!isPaid) return (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600">
                          <div className="w-20 h-20 bg-gray-100 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-6">
                            <FaLock size={30} className="text-gray-300 dark:text-zinc-700" />
                          </div>
                          <h3 className="text-xl font-black uppercase italic text-gray-900 dark:text-white mb-2">Restricted Access</h3>
                          <p className="text-xs font-medium max-w-xs text-center">This client has not purchased a Premium Diet Plan yet. Ask them to request one!</p>
                        </div>
                      );

                      return (
                        <div className="animate-in fade-in zoom-in duration-300 h-full flex flex-col">
                          <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-2xl mb-4 border border-green-100 dark:border-green-900/30">
                            <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                              <FaCheckCircle />
                              <p className="text-xs font-bold">Premium Access Unlocked (Paid)</p>
                            </div>
                          </div>
                          <textarea
                            value={dietPlan}
                            onChange={(e) => setDietPlan(e.target.value)}
                            placeholder="Enter personalized diet plan...\n\nBreakfast: Oatmeal & Eggs\n..."
                            className="flex-1 w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 text-sm font-medium outline-none focus:border-[#E50914] resize-none mb-4"
                          />
                          <button onClick={handleAssignDiet} className="w-full bg-[#E50914] text-white py-4 rounded-2xl font-black uppercase tracking-wider shadow-lg shadow-red-600/30 hover:bg-red-700 transition">
                            Assign Diet Plan
                          </button>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

            </div>
          </div>
        </div>

        {/* SCHEDULE SIDEBAR */}
        <div className="xl:col-span-1">
          <div className="bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-zinc-900 rounded-[4rem] p-10 h-full shadow-2xl dark:shadow-none transition-colors">
            <h3 className="text-2xl font-black uppercase italic mb-10 text-gray-900 dark:text-white">Today's Schedule</h3>
            <div className="space-y-8">
              {schedule.map((item, idx) => (
                <div key={item.id} className="relative group">
                  <div onClick={() => setSelectedClassId(selectedClassId === item.id ? null : item.id)} className={`relative flex items-center gap-8 cursor-pointer border p-6 rounded-[2.5rem] transition-all ${selectedClassId === item.id ? 'border-[#E50914] bg-red-50 dark:bg-zinc-900/80 shadow-xl' : 'border-gray-100 dark:border-zinc-800 hover:border-gray-300 dark:hover:border-zinc-700 bg-white dark:bg-transparent'}`}>
                    <div className="w-8 h-8 rounded-full bg-[#E50914] text-white flex items-center justify-center font-black text-xs shadow-lg shadow-red-600/30">{idx + 1}</div>
                    <h4 className="font-black text-lg uppercase italic text-gray-900 dark:text-white">{item.name}</h4>
                  </div>
                  {selectedClassId === item.id && (
                    <div className="ml-16 mt-4 p-6 bg-gray-50 dark:bg-zinc-900/80 border-l-2 border-[#E50914] rounded-2xl animate-in slide-in-from-top-2">
                      <p className="text-gray-600 dark:text-white text-[10px] font-black uppercase tracking-tighter">Attendees: {item.attendees}/{item.maxCapacity}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerDashboard;