// import { useState, useContext } from 'react';
// import { AuthContext } from '../context/AuthContext';
// import { useNavigate, Link } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';

// const Register = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: ''
//   });

//   const { register } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       // 🔒 Force role = member
//       await register(
//         formData.name,
//         formData.email,
//         formData.password,
//         "member"
//       );
//       toast.success('Registration successful!');
//       navigate('/dashboard');
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Registration failed');
//     }
//   };

//   return (
//     <div className="min-h-screen bg-black flex items-center justify-center p-4">
//       <div className="max-w-md w-full bg-[#09090b] p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl">

//         <h1 className="text-4xl font-black text-[#E50914] text-center mb-2">
//           Create Account
//         </h1>
//         <p className="text-zinc-500 text-center mb-8">
//           Members can register here
//         </p>

//         <form onSubmit={handleSubmit} className="space-y-5">

//           {/* Name */}
//           <div className="relative">
//             <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
//             <input
//               type="text"
//               placeholder="Full Name"
//               className="w-full py-4 pl-12 pr-4 rounded-2xl bg-zinc-100 text-black font-bold"
//               value={formData.name}
//               onChange={(e) =>
//                 setFormData({ ...formData, name: e.target.value })
//               }
//               required
//             />
//           </div>

//           {/* Email */}
//           <div className="relative">
//             <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
//             <input
//               type="email"
//               placeholder="Email Address"
//               className="w-full py-4 pl-12 pr-4 rounded-2xl bg-zinc-100 text-black font-bold"
//               value={formData.email}
//               onChange={(e) =>
//                 setFormData({ ...formData, email: e.target.value })
//               }
//               required
//             />
//           </div>

//           {/* Password */}
//           <div className="relative">
//             <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
//             <input
//               type="password"
//               placeholder="Password"
//               className="w-full py-4 pl-12 pr-4 rounded-2xl bg-zinc-100 text-black font-bold"
//               value={formData.password}
//               onChange={(e) =>
//                 setFormData({ ...formData, password: e.target.value })
//               }
//               required
//             />
//           </div>

//           <button
//             type="submit"
//             className="w-full bg-[#E50914] text-white py-4 rounded-2xl font-bold text-lg"
//           >
//             Register
//           </button>
//         </form>

//         <p className="text-center text-zinc-500 text-sm mt-8">
//           Already have an account?{" "}
//           <Link to="/login" className="text-[#E50914] font-bold">
//             Login
//           </Link>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default Register;


import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaBolt, FaShieldAlt, FaEye, FaEyeSlash, FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

const Register = () => {
  const { theme, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    // ADDED: Required fields to satisfy backend authController.js
    dob: '2000-01-01',
    age: 25,
    goal: 'General Fitness',
    // ADDED: Membership & Payment
    plan: 'Monthly',
    paymentMode: 'Cash'
  });

  const [availablePlans, setAvailablePlans] = useState([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get('/plans');
        setAvailablePlans(res.data);
        if (res.data.length > 0) {
          setFormData(prev => ({ ...prev, plan: res.data[0].name }));
        }
      } catch (err) { console.error(err); }
    };
    fetchPlans();
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Front-end validation
    if (!formData.name || !formData.email || !formData.password) {
      return toast.error("Please add all required fields");
    }

    try {
      // UPDATED: Now sending all 7 required fields to the register function
      await register(
        formData.name,
        formData.email,
        formData.password,
        "member", // role
        formData.dob,
        formData.age,
        formData.goal,
        // ADDED: Pass Membership Object
        {
          plan: formData.plan,
          amount: availablePlans.find(p => p.name === formData.plan)?.price || 0,
          paymentMode: formData.paymentMode,
          receiptNumber: `REG_${Date.now()}`
        }
      );
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (err) {
      // Enhanced error catching for the 400 Bad Request
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 dark:bg-[#030303] flex items-center justify-center p-4 overflow-hidden relative font-sans transition-colors duration-300">

      {/* --- BACKGROUND CINEMATICS --- */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1574673001865-39c9d9e0ad3b?q=80&w=2070"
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

      {/* --- ELITE REGISTER CONTAINER --- */}
      <div className="relative z-10 w-full max-w-[1100px] grid lg:grid-cols-2 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl border border-gray-200 dark:border-white/5 rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.8)] transition-colors duration-300">

        {/* LEFT PANEL: ENROLLMENT BRANDING */}
        <div className="hidden lg:flex flex-col justify-between p-16 border-r border-gray-200 dark:border-white/5 relative">
          <div className="absolute top-0 right-0 w-full h-full opacity-5 dark:opacity-10 pointer-events-none overflow-hidden">
            <span className="text-[15rem] font-black italic text-black dark:text-white absolute -right-20 -bottom-20 leading-none select-none uppercase">NEW</span>
          </div>

          <div>
            <span className="bg-red-600 text-white text-[9px] font-black px-3 py-1 rounded uppercase tracking-[0.3em] shadow-[0_0_15px_rgba(220,38,38,0.4)]">
              Recruit Enrollment
            </span>
            <h2 className="text-6xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mt-6 leading-[0.85]">
              FORGE <br /> YOUR <br /> <span className="text-red-600">LEGACY.</span>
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
              ENROLLMENT <FaShieldAlt className="text-red-600 text-sm" />
            </h3>
            <p className="text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Create your athlete profile</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* NAME INPUT */}
            <div className="relative group">
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="peer w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 pt-7 pb-2 text-gray-900 dark:text-white font-bold text-sm outline-none focus:border-red-600 transition-all placeholder-transparent"
                placeholder=" "
              />
              <label className="absolute left-0 top-6 text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-widest transition-all pointer-events-none peer-focus:-top-1 peer-focus:text-red-600 peer-[:not(:placeholder-shown)]:-top-1 peer-[:not(:placeholder-shown)]:text-gray-400 dark:peer-[:not(:placeholder-shown)]:text-zinc-500">
                Full Name
              </label>
            </div>

            {/* EMAIL INPUT */}
            <div className="relative group">
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="peer w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 pt-7 pb-2 text-gray-900 dark:text-white font-bold text-sm outline-none focus:border-red-600 transition-all placeholder-transparent"
                placeholder=" "
              />
              <label className="absolute left-0 top-6 text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-widest transition-all pointer-events-none peer-focus:-top-1 peer-focus:text-red-600 peer-[:not(:placeholder-shown)]:-top-1 peer-[:not(:placeholder-shown)]:text-gray-400 dark:peer-[:not(:placeholder-shown)]:text-zinc-500">
                Email Address
              </label>
            </div>

            {/* PASSWORD INPUT */}
            <div className="relative group">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="peer w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 pt-7 pb-2 pr-12 text-gray-900 dark:text-white font-bold text-sm outline-none focus:border-red-600 transition-all placeholder-transparent"
                placeholder=" "
              />
              <label className="absolute left-0 top-6 text-gray-500 dark:text-zinc-600 text-[10px] font-black uppercase tracking-widest transition-all pointer-events-none peer-focus:-top-1 peer-focus:text-red-600 peer-[:not(:placeholder-shown)]:-top-1 peer-[:not(:placeholder-shown)]:text-gray-400 dark:peer-[:not(:placeholder-shown)]:text-zinc-500">
                Security Key
              </label>

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-8 text-gray-400 dark:text-zinc-500 hover:text-red-600 transition-colors focus:outline-none"
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>

            {/* PLAN SELECTION */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Select Plan</label>
                <select
                  className="w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 py-2 text-gray-900 dark:text-white text-xs font-bold outline-none cursor-pointer"
                  value={formData.plan}
                  onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                >
                  {availablePlans.map(p => (
                    <option key={p._id} value={p.name} className="bg-white dark:bg-black text-black dark:text-white">
                      {p.name} (₹{p.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Payment Mode</label>
                <select
                  className="w-full bg-transparent border-b border-gray-300 dark:border-zinc-800 py-2 text-gray-900 dark:text-white text-xs font-bold outline-none cursor-pointer"
                  value={formData.paymentMode}
                  onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                >
                  <option value="Cash" className="bg-white dark:bg-black">Cash</option>
                  <option value="UPI" className="bg-white dark:bg-black">UPI</option>
                  <option value="Card" className="bg-white dark:bg-black">Card</option>
                </select>
              </div>
            </div>

            {/* TOTAL AMOUNT DISPLAY */}
            <div className="flex justify-between items-center bg-gray-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-gray-200 dark:border-zinc-800">
              <span className="text-[10px] font-black uppercase text-gray-500 dark:text-zinc-500 tracking-widest">Total Payable</span>
              <span className="text-xl font-black text-[#E50914]">₹{availablePlans.find(p => p.name === formData.plan)?.price || 0}</span>
            </div>

            <button type="submit" className="w-full bg-red-600 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black py-5 rounded-full text-white font-black uppercase tracking-[0.3em] text-[10px] transition-all duration-500 shadow-[0_20px_40px_rgba(220,38,38,0.2)] active:scale-[0.98]">
              Initialize Protocol
            </button>

          </form>

          <div className="mt-12 text-center">
            <p className="text-gray-500 dark:text-zinc-600 text-[9px] font-black uppercase tracking-[0.3em]">
              Already Enrolled?
              <Link
                to="/login"
                className="text-gray-900 dark:text-white hover:text-red-600 ml-2 transition-colors border-b border-gray-900 dark:border-white hover:border-red-600"
              >
                Authorize Session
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

export default Register;