import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import api from '../services/api'; 
import { FaDumbbell, FaAppleAlt, FaComments, FaPaperPlane, FaUsers, FaPlus, FaTrash, FaSave } from 'react-icons/fa';
import { toast } from 'react-toastify';

const socket = io.connect("http://localhost:5001");

const MemberActivity = ({ userId, userName, isTrainer, trainerId }) => {
  const [activeTab, setActiveTab] = useState('query');
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  
  // Trainer Specific State
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState(userId || ''); 

  // --- DIET PLAN STATE ---
  const [dietPlan, setDietPlan] = useState([]);
  const [newMeal, setNewMeal] = useState({ time: '', meal: '', cal: '' });

  // --- 1. SETUP FOR TRAINER (Fetch Clients) ---
  useEffect(() => {
    if (isTrainer) {
      const fetchClients = async () => {
        try {
          const res = await api.get('/users'); 
          setClients(res.data.filter(u => u.role === 'member'));
        } catch (err) { console.error("Failed to load clients"); }
      };
      fetchClients();
    }
  }, [isTrainer]);

  // --- 2. SOCKET & HISTORY LOGIC ---
  const targetId = isTrainer ? selectedClientId : userId;

  useEffect(() => {
    if (targetId) {
      fetchChatHistory();
      // Fetch existing diet plan for this user (Mocking the fetch)
      // fetchDietPlan(targetId); 
      socket.emit('join_room', targetId); 
    }

    const handleReceiveQuery = (data) => {
      const incomingData = data.data || data;
      setChatHistory((prev) => [...prev, {
        author: incomingData.memberName || "User",
        message: incomingData.message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    };

    socket.on('receive_query', handleReceiveQuery);
    return () => socket.off('receive_query', handleReceiveQuery);
  }, [targetId]);

  const fetchChatHistory = async () => {
    if (!targetId) return;
    try {
      let url = isTrainer 
         ? `/inquiries/history/${targetId}/${trainerId}` 
         : `/inquiries/trainer/${targetId}`;
      const res = await api.get(url);
      
      setChatHistory(res.data.map(msg => ({
        author: msg.name,
        message: msg.message,
        time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })));
    } catch (err) { console.error("History Error", err); }
  };

  const sendMessage = async () => {
    if (message !== "" && targetId) {
      const msgPayload = {
        memberId: targetId,
        memberName: isTrainer ? "Coach" : userName, 
        trainerId: isTrainer ? trainerId : "ASSIGNED_ID",
        message: message,
      };

      try {
        if (isTrainer) {
           await api.post('/inquiries', { ...msgPayload, trainerId: trainerId });
        } 
        socket.emit('send_query', { room: targetId, data: msgPayload });

        setChatHistory((list) => [...list, {
           author: "Me",
           message: message,
           time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setMessage("");
      } catch (err) { console.error("Send Failed", err); }
    }
  };

  // --- DIET BUILDER FUNCTIONS ---
  const handleAddMeal = () => {
    if(!newMeal.time || !newMeal.meal) return toast.warning("Enter time and meal details");
    setDietPlan([...dietPlan, { ...newMeal, id: Date.now() }]);
    setNewMeal({ time: '', meal: '', cal: '' });
  };

  const removeMeal = (id) => {
    setDietPlan(dietPlan.filter(item => item.id !== id));
  };

  const saveDietPlan = async () => {
      // Here you would make an API call: await api.post('/plans/diet', { userId: targetId, plan: dietPlan })
      toast.success(`Diet Plan Assigned to Client!`);
  };

  return (
    <div className="bg-[#121212] rounded-[2rem] border border-zinc-800 p-6 shadow-2xl h-[600px] flex flex-col">
      {/* HEADER */}
      <div className="flex justify-between items-center border-b border-zinc-800 pb-4 mb-4">
        <div className="flex gap-2">
            <button onClick={() => setActiveTab('query')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition ${activeTab === 'query' ? 'bg-red-600 text-white' : 'text-zinc-500 hover:bg-zinc-900'}`}>
               <FaComments /> Chat
            </button>
            <button onClick={() => setActiveTab('diet')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition ${activeTab === 'diet' ? 'bg-red-600 text-white' : 'text-zinc-500 hover:bg-zinc-900'}`}>
               <FaAppleAlt /> Diet
            </button>
            <button onClick={() => setActiveTab('workout')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition ${activeTab === 'workout' ? 'bg-red-600 text-white' : 'text-zinc-500 hover:bg-zinc-900'}`}>
               <FaDumbbell /> Workout
            </button>
        </div>
        
        {/* CLIENT SELECTOR (Only for Trainer) */}
        {isTrainer && (
            <div className="relative">
                <select 
                    value={selectedClientId} 
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="bg-zinc-900 text-white text-[10px] font-bold uppercase rounded-lg px-3 py-2 outline-none border border-zinc-700 focus:border-red-600"
                >
                    <option value="">-- Select Client --</option>
                    {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
            </div>
        )}
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* === 1. CHAT TAB === */}
        {activeTab === 'query' && (
          <div className="h-full flex flex-col animate-in fade-in">
            {isTrainer && !selectedClientId && (
                <div className="h-full flex flex-col items-center justify-center text-zinc-500 opacity-50">
                    <FaUsers size={30} className="mb-2"/>
                    <p className="text-xs font-bold uppercase">Select a client to start chatting</p>
                </div>
            )}

            {(!isTrainer || selectedClientId) && (
                <>
                <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                {chatHistory.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-zinc-600 text-xs italic">Start the conversation...</div>
                ) : (
                    chatHistory.map((msg, idx) => {
                        const isMe = msg.author === "Me" || (isTrainer ? msg.author === "Coach" : msg.author === userName);
                        return (
                            <div key={idx} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium ${isMe ? "bg-red-600 text-white rounded-br-none" : "bg-zinc-800 text-zinc-300 rounded-bl-none"}`}>
                                {msg.message}
                                </div>
                                <span className="text-[9px] text-zinc-600 mt-1 uppercase font-black">{msg.time}</span>
                            </div>
                        )
                    })
                )}
                </div>

                <div className="flex gap-2 mt-auto">
                <input 
                    type="text" 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder={isTrainer ? "Message your client..." : "Ask your trainer..."}
                    className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-red-600 transition"
                />
                <button onClick={sendMessage} className="bg-white text-black p-3 rounded-xl hover:bg-zinc-200 transition">
                    <FaPaperPlane />
                </button>
                </div>
                </>
            )}
          </div>
        )}

        {/* === 2. DIET BUILDER TAB === */}
        {activeTab === 'diet' && (
           <div className="h-full flex flex-col animate-in fade-in">
              {isTrainer && !selectedClientId ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-500 opacity-50">
                      <FaAppleAlt size={30} className="mb-2"/>
                      <p className="text-xs font-bold uppercase">Select Client to Assign Diet</p>
                  </div>
              ) : (
                  <>
                    <h3 className="text-zinc-400 text-xs font-black uppercase tracking-widest mb-4">
                        {isTrainer ? "Customize Client Nutrition" : "My Nutrition Plan"}
                    </h3>

                    {/* Meal List */}
                    <div className="space-y-3 flex-1">
                        {dietPlan.length > 0 ? dietPlan.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                                <div>
                                    <p className="text-red-600 text-[10px] font-bold uppercase">{item.time}</p>
                                    <p className="text-white font-bold text-sm">{item.meal}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-zinc-500 text-xs font-mono">{item.cal} kcal</span>
                                    {isTrainer && (
                                        <button onClick={() => removeMeal(item.id)} className="text-zinc-600 hover:text-red-500 transition">
                                            <FaTrash size={10} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )) : (
                            <div className="text-center text-zinc-600 text-xs italic py-10 border border-dashed border-zinc-800 rounded-xl">
                                {isTrainer ? "No meals added yet. Start building!" : "No diet plan assigned yet."}
                            </div>
                        )}
                    </div>

                    {/* Trainer Input Controls */}
                    {isTrainer && (
                        <div className="mt-4 pt-4 border-t border-zinc-800">
                             <div className="grid grid-cols-4 gap-2 mb-2">
                                <input placeholder="Time (e.g. 8AM)" className="col-span-1 bg-black border border-zinc-700 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-red-600" 
                                    value={newMeal.time} onChange={e => setNewMeal({...newMeal, time: e.target.value})}
                                />
                                <input placeholder="Meal Item (e.g. Oats)" className="col-span-2 bg-black border border-zinc-700 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-red-600" 
                                    value={newMeal.meal} onChange={e => setNewMeal({...newMeal, meal: e.target.value})}
                                />
                                <input placeholder="Kcal" type="number" className="col-span-1 bg-black border border-zinc-700 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-red-600" 
                                    value={newMeal.cal} onChange={e => setNewMeal({...newMeal, cal: e.target.value})}
                                />
                             </div>
                             <div className="flex gap-2">
                                 <button onClick={handleAddMeal} className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold uppercase transition flex items-center justify-center gap-2">
                                     <FaPlus /> Add Item
                                 </button>
                                 <button onClick={saveDietPlan} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/20">
                                     <FaSave /> Assign Plan
                                 </button>
                             </div>
                        </div>
                    )}
                  </>
              )}
           </div>
        )}
        
        {/* === 3. WORKOUT TAB === */}
        {activeTab === 'workout' && <div className="text-center text-zinc-500 text-xs mt-10">Workout Plan Builder (Coming Soon)</div>}
      </div>
    </div>
  );
};

export default MemberActivity;