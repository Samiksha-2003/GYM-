import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaEnvelope, FaArrowLeft } from 'react-icons/fa';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Calls the backend to trigger the reset logic
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      toast.success('Reset link sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-[#09090b] p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl relative overflow-hidden">
        
        {/* Glow Effect */}
        <div className="absolute top-[-50px] left-[-50px] w-40 h-40 bg-[#E50914] rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

        <Link to="/login" className="flex items-center gap-2 text-zinc-500 hover:text-white mb-6 transition">
           <FaArrowLeft /> Back to Login
        </Link>

        <h1 className="text-3xl font-black text-white mb-2">Reset Password</h1>
        <p className="text-zinc-500 text-sm mb-8">Enter your email and we'll send you instructions to reset your password.</p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-zinc-500 text-xs font-bold uppercase mb-2 ml-1">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input 
                  type="email" 
                  placeholder="name@example.com"
                  className="w-full p-4 pl-12 rounded-2xl bg-zinc-100 border-none outline-none focus:ring-2 focus:ring-[#E50914] text-black font-bold placeholder-zinc-400 transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#E50914] text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition shadow-lg shadow-red-900/30 flex justify-center"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <div className="text-center bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
             <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 text-3xl mx-auto mb-4">
               <FaEnvelope />
             </div>
             <h3 className="text-white font-bold text-xl mb-2">Check your mail</h3>
             <p className="text-zinc-500 text-sm">We have sent a password recover instructions to your email.</p>
             <button onClick={() => setSubmitted(false)} className="mt-6 text-[#E50914] font-bold text-sm hover:underline">
                Try another email
             </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;