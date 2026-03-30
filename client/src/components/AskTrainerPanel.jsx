import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import io from 'socket.io-client';
import { toast } from 'react-toastify';
import { FaPaperPlane, FaUserTie, FaCommentDots, FaCircle } from 'react-icons/fa';

const socket = io.connect("http://localhost:5001");

const AskTrainerPanel = ({ user }) => {
  const [trainers, setTrainers] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const scrollRef = useRef();

  // 1. Fetch Trainers
  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const res = await api.get('/users'); 
        setTrainers(res.data.filter(u => u.role === 'trainer'));
      } catch (err) { console.error(err); }
    };
    fetchTrainers();
    
    // Join my own room to receive replies
    if (user?._id) socket.emit('join_room', user._id);

    // Listen for incoming messages (Replies from Trainer)
    socket.on('receive_query', (data) => {
        const msg = data.data || data;
        setChatHistory(prev => [...prev, msg]);
    });

    return () => socket.off('receive_query');
  }, [user]);

  // 2. Fetch Chat History when Trainer is Selected
  useEffect(() => {
    if (selectedTrainer && user?._id) {
        const loadHistory = async () => {
            try {
                const res = await api.get(`/inquiries/history/${user._id}/${selectedTrainer}`);
                setChatHistory(res.data);
            } catch (err) { console.error("History load failed"); }
        };
        loadHistory();
    }
  }, [selectedTrainer, user]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // 3. Handle Send
  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedTrainer || !query) return;

    const msgData = {
      memberId: user._id,
      memberName: user.name,
      trainerId: selectedTrainer,
      message: query,
      createdAt: new Date() // Optimistic update
    };

    try {
      // Save to DB
      await api.post('/inquiries', msgData);
      
      // Send Socket
      socket.emit('send_query', { room: selectedTrainer, data: msgData });

      setChatHistory([...chatHistory, msgData]);
      setQuery('');
    } catch (err) {
      toast.error("Failed to send");
    }
  };

  return (
    <div className="bg-[#121212] rounded-[2.5rem] p-6 border border-zinc-800 shadow-xl h-full flex flex-col relative overflow-hidden">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-4">
        <div>
          <h3 className="text-xl font-black italic uppercase text-white tracking-tighter flex items-center gap-2">
            <FaCommentDots className="text-red-600" /> Live Support
          </h3>
          <div className="flex items-center gap-2 mt-1">
             <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Chat with:</span>
             <select 
                value={selectedTrainer}
                onChange={(e) => setSelectedTrainer(e.target.value)}
                className="bg-black text-white text-xs border border-zinc-700 rounded-lg px-2 py-1 outline-none focus:border-red-600"
            >
                <option value="" disabled>-- Select Coach --</option>
                {trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 mb-4 pr-2">
        {!selectedTrainer ? (
            <div className="h-full flex items-center justify-center text-zinc-600 text-xs italic">Select a coach to start chatting</div>
        ) : chatHistory.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-600 text-xs italic">No messages yet. Say Hi!</div>
        ) : (
            chatHistory.map((msg, idx) => {
                // Determine if I sent it or Trainer sent it
                // If msg.memberId matches MY id, I sent it (unless the backend logic saved it differently)
                // Reliable check: If name matches My Name -> Right Side. Else -> Left Side.
                const isMe = msg.name === user.name || msg.memberName === user.name;
                
                return (
                    <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-xs font-medium ${isMe ? 'bg-red-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-300 rounded-bl-none'}`}>
                            {msg.message}
                        </div>
                        <span className="text-[9px] text-zinc-600 mt-1 uppercase font-bold">
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                );
            })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="flex gap-2 mt-auto">
        <input 
            disabled={!selectedTrainer}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={selectedTrainer ? "Type your message..." : "Select a coach first"}
            className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
            type="submit" 
            disabled={!selectedTrainer || !query}
            className="bg-white text-black p-3 rounded-xl hover:bg-zinc-200 transition disabled:opacity-50"
        >
            <FaPaperPlane />
        </button>
      </form>
    </div>
  );
};

export default AskTrainerPanel;