// import { useState, useContext } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';
// import { toast } from 'react-toastify';
// import api from '../services/api';
// import { FaGoogle } from 'react-icons/fa'; 

// const Login = () => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const { login } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await login(email, password);
//       toast.success('Login Successful');
//       navigate('/dashboard'); 
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Invalid Credentials');
//     }
//   };

//   return (
//     <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
//       <div className="max-w-md w-full bg-[#09090b] p-8 md:p-10 rounded-[2.5rem] border border-zinc-800 shadow-2xl relative overflow-hidden">

//         {/* Decorative Glow */}
//         <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-[#E50914] rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

//         <h1 className="text-4xl font-black text-[#E50914] text-center mb-8 tracking-tight">Welcome Back</h1>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           {/* Email Input */}
//           <div>
//             <label className="block text-zinc-500 text-xs font-bold uppercase mb-2 ml-1">Email</label>
//             <input 
//               type="email" 
//               placeholder="Enter your email"
//               className="w-full p-4 rounded-2xl bg-zinc-100 border-none outline-none focus:ring-2 focus:ring-[#E50914] text-black font-bold placeholder-zinc-400 transition"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           {/* Password Input */}
//           <div>
//             <label className="block text-zinc-500 text-xs font-bold uppercase mb-2 ml-1">Password</label>
//             <input 
//               type="password" 
//               placeholder="••••••••"
//               className="w-full p-4 rounded-2xl bg-zinc-100 border-none outline-none focus:ring-2 focus:ring-[#E50914] text-black font-bold placeholder-zinc-400 transition"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           {/* --- FORGOT PASSWORD LINK --- */}
//           <div className="flex justify-end">
//             <Link 
//               to="/forgot-password" 
//               className="text-zinc-500 text-xs font-bold hover:text-[#E50914] transition hover:underline"
//             >
//               Forgot Password?
//             </Link>
//           </div>

//           {/* Login Button */}
//           <button type="submit" className="w-full bg-[#E50914] text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition shadow-lg shadow-red-900/30 transform active:scale-95">
//             Login
//           </button>

//           {/* Google Button */}
//           <button type="button" className="w-full bg-white text-black py-4 rounded-2xl font-bold text-lg hover:bg-zinc-200 transition flex items-center justify-center gap-3 shadow-lg">
//             <FaGoogle className="text-[#E50914]" /> Sign in with Google
//           </button>
//         </form>

//         <p className="text-center text-zinc-500 text-sm mt-8 font-medium">
//           Don't have an account? <Link to="/register" className="text-[#E50914] font-bold hover:underline">Register</Link>
//         </p>

//       </div>
//     </div>
//   );
// };

// export default Login;
import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaGoogle, FaArrowLeft, FaBolt, FaLock, FaEye, FaEyeSlash, FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

const Login = () => {
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // FIXED: State must be inside the component
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Login Successful');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid Credentials');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 dark:bg-[#030303] flex items-center justify-center p-4 overflow-hidden relative font-sans transition-colors duration-300">

      {/* --- BACKGROUND CINEMATICS --- */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=1887"
          alt="Athlete background"
          className="h-full w-full object-cover opacity-10 dark:opacity-20 grayscale blur-[1px]"
        />
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gray-200/40 dark:bg-zinc-800/40 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-white/40 dark:bg-black/40"></div>
      </div>

      {/* --- NAVIGATION LAYER --- */}
      <nav className="absolute top-0 w-full p-8 flex justify-between items-center z-20">
        <div className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white">
          GYM<span className="text-red-600">PRO</span>
        </div>
        <button
          onClick={() => navigate('/')}
          className="group flex items-center gap-3 text-gray-500 dark:text-zinc-500 hover:text-black dark:hover:text-white transition-all text-[10px] font-black uppercase tracking-[0.3em]"
        >
          <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
          Back to Sanctuary
        </button>
        <button
          onClick={toggleTheme}
          className="text-gray-900 dark:text-white hover:text-red-600 transition-colors p-2"
        >
          {theme === 'dark' ? <FaSun size={20} /> : <FaMoon size={20} />}
        </button>
      </nav>

      {/* --- ELITE LOGIN CONTAINER --- */}
      <div className="relative z-10 w-full max-w-[1100px] grid lg:grid-cols-2 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl border border-gray-200 dark:border-white/5 rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.8)] transition-colors duration-300">

        {/* LEFT PANEL: MOTIVATIONAL BRANDING */}
        <div className="hidden lg:flex flex-col justify-between p-16 border-r border-gray-200 dark:border-white/5 relative">
          <div className="absolute top-0 right-0 w-full h-full opacity-5 dark:opacity-10 pointer-events-none overflow-hidden">
            <span className="text-[15rem] font-black italic text-black dark:text-white absolute -right-20 -bottom-20 leading-none select-none">GO</span>
          </div>

          <div>
            <span className="bg-red-600 text-white text-[9px] font-black px-3 py-1 rounded uppercase tracking-[0.3em] shadow-[0_0_15px_rgba(220,38,38,0.4)]">
              Elite Access
            </span>
            <h2 className="text-6xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mt-6 leading-[0.85]">
              THE RENT <br /> IS <span className="text-red-600">DUE</span> <br /> TODAY.
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-gray-500 dark:text-zinc-500 text-xs font-bold uppercase tracking-widest max-w-xs leading-relaxed border-l-2 border-red-600 pl-4">
              Initialize your protocols. Every rep recorded, every meal tracked, every goal achieved.
            </p>
            <div className="flex gap-2 text-red-600">
              {[...Array(5)].map((_, i) => <FaBolt key={i} size={10} />)}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: INTERACTIVE FORM */}
        <div className="p-10 lg:p-20 flex flex-col justify-center">
          <div className="mb-10">
            <h3 className="text-2xl font-black uppercase text-gray-900 dark:text-white tracking-widest flex items-center gap-3">
              IDENTIFICATION <FaLock className="text-red-600 text-sm" />
            </h3>
            <p className="text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Enter your credentials below</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative group">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="peer w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 py-4 text-gray-900 dark:text-white font-black text-sm outline-none focus:border-red-600 transition-all placeholder-transparent"
                placeholder="Email"
              />
              <label className="absolute left-0 top-4 text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-widest transition-all peer-focus:-top-4 peer-focus:text-red-600 peer-valid:-top-4 peer-valid:text-gray-400 dark:peer-valid:text-zinc-500">
                Member Email
              </label>
            </div>

            <div className="relative group">
              {/* UPDATED: Dynamic Input Type */}
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="peer w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 py-4 text-gray-900 dark:text-white font-black text-sm outline-none focus:border-red-600 transition-all placeholder-transparent"
                placeholder="Password"
              />
              <label className="absolute left-0 top-4 text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-widest transition-all peer-focus:-top-4 peer-focus:text-red-600 peer-valid:-top-4 peer-valid:text-gray-400 dark:peer-valid:text-zinc-500">
                Security Key
              </label>

              {/* UPDATED: Show/Hide Button Integrated */}
              <div className="absolute right-0 top-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 dark:text-zinc-500 hover:text-red-600 transition-colors text-xs"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                <Link to="/forgot-password" title="Recover account" className="text-[9px] font-black uppercase text-gray-600 dark:text-zinc-700 hover:text-red-600 transition-colors">Recover?</Link>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <button type="submit" className="w-full bg-red-600 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black py-5 rounded-full text-white font-black uppercase tracking-[0.3em] text-[10px] transition-all duration-500 shadow-[0_20px_40px_rgba(220,38,38,0.2)] active:scale-[0.98]">
                Initialize Session
              </button>

              <button type="button" className="w-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 py-4 rounded-full text-gray-600 dark:text-zinc-400 hover:text-black dark:hover:text-white font-black uppercase tracking-[0.2em] text-[9px] transition-all duration-300 flex items-center justify-center gap-3">
                <FaGoogle className="text-red-600" /> Authenticate with Google
              </button>
            </div>
          </form>

          <div className="mt-12 text-center">
            <p className="text-gray-500 dark:text-zinc-600 text-[9px] font-black uppercase tracking-[0.3em]">
              New Recruit?
              <Link
                to="/register"
                className="text-gray-900 dark:text-white hover:text-red-600 ml-2 transition-colors border-b border-gray-900 dark:border-white hover:border-red-600"
              >
                Join The Program
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM DECORATION */}
      <div className="absolute bottom-8 w-full text-center opacity-10 pointer-events-none px-10">
        <div className="flex items-center justify-between gap-10">
          <div className="h-px bg-white flex-1"></div>
          <p className="text-[12px] font-black uppercase tracking-[1em] text-white">RELIANCE • POWER • PROGRESS</p>
          <div className="h-px bg-white flex-1"></div>
        </div>
      </div>
    </div>
  );
};

export default Login;

