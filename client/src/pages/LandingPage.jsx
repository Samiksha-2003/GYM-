import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlay,
  FaDumbbell,
  FaHeartbeat,
  FaNutritionix,
  FaInstagram,
  FaFacebookF,
  FaYoutube,
  FaCheckCircle,
  FaArrowRight,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTimes,
  FaStar,
  FaCrown,
  FaEye, // FIXED: Added missing icons
  FaSun,
  FaMoon,
  FaUserPlus,
  FaUsers,
  FaRunning,
  FaTrophy,
  FaQuoteLeft,
  FaCalendarCheck,
  FaFire,
  FaMedal,
  FaSmile
} from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api"; // Added API import
import { useEffect } from "react"; // Added useEffect

export default function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [showManifesto, setShowManifesto] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState(null);
  // --- FACILITIES DATA ---
  const facilities = [
    {
      icon: <FaDumbbell />,
      title: "Pro Equipment",
      desc: "Hammer Strength & Eleiko zones.",
      image:
        "https://images.unsplash.com/photo-1596357395217-80de13130e92?q=80&w=2071",
    },
    {
      icon: <FaHeartbeat />,
      title: "Cardio Lab",
      desc: "Hypoxic training chambers & HIIT zones.",
      image:
        "https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=2070",
    },
    {
      icon: <FaNutritionix />,
      title: "Diet Matrix",
      desc: "AI-driven meal plans tailored to your DNA.",
      image:
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=2070",
    },
    {
      icon: <FaPlay />,
      title: "Live Classes",
      desc: "Stream sessions directly to your device.",
      image:
        "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=2075",
    },
    {
      icon: <FaCheckCircle />,
      title: "Recovery Spa",
      desc: "Cryotherapy and infrared saunas.",
      image:
        "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=2070",
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Prime Location",
      desc: "Heart of the city, 24/7 access.",
      image:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070",
    },
  ];

  // --- MEMBERSHIP DATA ---
  // --- MEMBERSHIP DATA ---
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get('/plans');
        setPlans(res.data);
      } catch (err) {
        console.error("Failed to load plans", err);
        // Fallback or leave empty
      }
    };
    fetchPlans();
  }, []);

  // Marquee Component
  const marqueeItems = (
    <>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex items-center gap-16 mx-8">
          {["POWER", "STRENGTH", "ENDURANCE", "DISCIPLINE"].map((text, idx) => (
            <div key={idx} className="flex items-center gap-16">
              <span
                className="text-xl lg:text-2xl font-black italic uppercase tracking-[0.15em] text-transparent"
                style={{ WebkitTextStroke: "1px #dc2626" }}
              >
                {text}
              </span>
              <span className="text-red-600/40 text-xs">•</span>
            </div>
          ))}
        </div>
      ))}
    </>
  );

  return (
    <div className="bg-white dark:bg-[#050505] text-gray-900 dark:text-white font-sans overflow-x-hidden selection:bg-red-600 selection:text-white relative transition-colors duration-300">
      {/* --- PLAN DETAILS POP-UP MODAL --- */}
      {selectedPlan && (
        <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div
            className="absolute inset-0"
            onClick={() => setSelectedPlan(null)}
          ></div>
          <div className="bg-[#0a0a0a] border border-white/10 max-w-lg w-full p-10 rounded-[3rem] relative shadow-2xl z-20">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute top-8 right-8 text-zinc-500 hover:text-white transition text-xl"
            >
              <FaTimes />
            </button>
            <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2">
              {selectedPlan.name} <span className="text-red-600">Details</span>
            </h2>
            <div className="h-1 w-20 bg-red-600 mb-8 rounded-full"></div>
            <p className="text-zinc-500 text-xs font-black uppercase tracking-[0.2em] mb-4">
              Included in this plan:
            </p>
            <ul className="space-y-4 mb-10">
              {selectedPlan.features.map((feature, i) => (
                <li
                  key={i}
                  className="flex items-center gap-4 text-zinc-300 font-bold uppercase text-[11px] tracking-widest"
                >
                  <FaCheckCircle className="text-red-600 shrink-0" /> {feature}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setSelectedPlan(null)}
              className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition duration-300"
            >
              Close Window
            </button>
          </div>
        </div>
      )}

      {/* --- ELITE MANIFESTO MODAL (V2) --- */}
      {showManifesto && (
        <div className="fixed inset-0 z-[120] bg-black flex flex-col items-center justify-center p-6 overflow-hidden animate-fadeIn">
          {/* Background Effects */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/20 via-black to-black animate-pulse pointer-events-none"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none"></div>

          <div
            className="absolute inset-0 z-10"
            onClick={() => setShowManifesto(false)}
          ></div>

          <div className="relative z-20 max-w-6xl w-full flex flex-col items-center text-center select-none pointer-events-none">

            {/* CLOSE BUTTON */}
            <button
              onClick={() => setShowManifesto(false)}
              className="pointer-events-auto absolute top-[-10vh] right-0 lg:-right-12 text-zinc-600 hover:text-red-600 transition-colors duration-300 z-50 group flex items-center gap-2"
            >
              <span className="text-[10px] font-black uppercase tracking-[0.3em] group-hover:underline opacity-0 group-hover:opacity-100 transition-opacity">Close</span>
              <FaTimes size={24} />
            </button>

            {/* STAGE 1: THE CODE */}
            <h2 className="text-red-600 font-black tracking-[1em] text-xs lg:text-sm mb-12 animate-fadeIn">
              THE GYMPRO CODE
            </h2>

            {/* STAGE 2: MAIN STATEMENT */}
            <div className="space-y-4 lg:space-y-8 relative">
              <div className="overflow-hidden">
                <p className="text-4xl lg:text-7xl font-black uppercase italic text-zinc-800 leading-[0.9] animate-slideUp [animation-delay:200ms]">
                  COMFORT IS <span className="line-through decoration-red-600 decoration-4 text-zinc-900">DEATH</span>.
                </p>
              </div>

              <div className="overflow-hidden">
                <p className="text-4xl lg:text-7xl font-black uppercase italic text-white leading-[0.9] animate-slideUp [animation-delay:600ms]">
                  WE DEMAND <span className="text-red-600 inline-block animate-glitch">EVOLUTION</span>.
                </p>
              </div>

              <p className="mt-12 text-lg lg:text-2xl text-zinc-500 font-medium max-w-3xl mx-auto leading-relaxed animate-fadeIn [animation-delay:1200ms] border-l-4 border-red-600 pl-8 text-left">
                "Pain is not a signal to stop. It is the weakness leaving your body. <br />
                We do not train to sustain. We train to destroy who we were yesterday. <br />
                <span className="text-white">We are the 1%.</span> The Obsessed. The Unforgiving."
              </p>
            </div>

            {/* STAGE 3: FINALE */}
            <div className="mt-20 lg:mt-32 w-full animate-slam [animation-delay:2000ms] mix-blend-screen">
              <p className="text-[15vw] leading-none font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-500 to-black animate-tremble">
                ELITE.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* --- COL 1: FIXED SIDEBAR --- */}
        <aside className="hidden lg:flex flex-col justify-between items-center w-[100px] h-screen fixed left-0 top-0 border-r border-gray-200 dark:border-zinc-900 bg-white dark:bg-[#050505] z-50 py-8 transition-colors duration-300">
          <div className="text-3xl font-black italic tracking-tighter -rotate-90 mt-10 cursor-pointer hover:text-red-600 transition">
            GYM<span className="text-red-600">PRO</span>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[60%] flex items-center justify-center pointer-events-none">
            <h1 className="-rotate-90 whitespace-nowrap text-5xl font-black tracking-widest flex items-center gap-6 opacity-10 dark:opacity-30 select-none">
              <span
                className="text-transparent"
                style={{ WebkitTextStroke: "1px #666" }}
              >
                FITNESS
              </span>
              <span className="text-red-600">CLUB</span>
            </h1>
          </div>
          <div className="flex flex-col gap-8 text-gray-400 dark:text-zinc-600 text-lg mb-4">
            <FaInstagram className="hover:text-black dark:hover:text-white hover:scale-110 transition cursor-pointer" />
            <FaFacebookF className="hover:text-black dark:hover:text-white hover:scale-110 transition cursor-pointer" />
            <FaYoutube className="hover:text-black dark:hover:text-white hover:scale-110 transition cursor-pointer" />
          </div>
        </aside>

        {/* --- MAIN CONTENT AREA --- */}
        <main className="w-full lg:pl-[100px] flex flex-col relative">
          {/* --- HERO SECTION --- */}
          <section className="relative h-screen flex flex-col lg:flex-row bg-white dark:bg-[#050505] transition-colors duration-300">
            {/* --- UPDATED NAV BAR --- */}
            <nav className="absolute top-0 right-0 p-8 lg:p-12 flex gap-12 text-sm lg:text-base font-black uppercase tracking-[0.2em] text-gray-500 dark:text-zinc-400 z-50">
              <a
                href="#services"
                className="hover:text-red-600 transition-colors duration-300"
              >
                Features
              </a>
              <a
                href="#plans"
                className="hover:text-red-600 transition-colors duration-300"
              >
                Plans
              </a>
              <a
                href="#contact"
                className="hover:text-red-600 transition-colors duration-300"
              >
                Contact
              </a>
              <button
                onClick={() => navigate("/login")}
                className="text-gray-900 dark:text-white border-b-2 border-red-600 pb-1 hover:text-red-600 hover:border-gray-900 dark:hover:border-white transition-all duration-300"
              >
                Login
              </button>

              <button
                onClick={toggleTheme}
                className="text-2xl text-gray-900 dark:text-white hover:text-red-600 transition-colors duration-300"
              >
                {theme === 'dark' ? <FaSun /> : <FaMoon />}
              </button>
            </nav>
            <div className="hidden lg:flex w-[80px] h-full border-r border-gray-200 dark:border-zinc-900 flex-col justify-end items-center pb-32 bg-white dark:bg-[#050505] transition-colors duration-300">
              <div
                className="rotate-180"
                style={{ writingMode: "vertical-rl" }}
              >
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 dark:text-zinc-500 whitespace-nowrap animate-pulse">
                  The Mind Is Primary
                </p>
              </div>
              <div className="h-32 w-[2px] bg-gradient-to-t from-red-600 to-transparent mt-10"></div>
            </div>
            <div className="flex-1 flex flex-col justify-center px-12 lg:px-24 relative z-20 pt-20 lg:pt-0">
              <h1 className="text-5xl lg:text-7xl font-black uppercase leading-[0.9] tracking-tighter text-gray-900 dark:text-white">
                WAKE UP. <br />{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-black dark:from-zinc-500 dark:to-white">
                  IT'S TIME
                </span>{" "}
                <br /> TO <span className="text-red-600">CHANGE</span>.
              </h1>
              <p className="mt-10 text-sm text-gray-500 dark:text-zinc-500 max-w-md border-l-2 border-gray-300 dark:border-zinc-800 pl-6 leading-relaxed font-medium">
                Amateurs sit and wait for inspiration, the rest of us just get
                up and go to work. The body achieves what the mind believes.
              </p>
              <div className="mt-16 flex gap-6">
                <button
                  onClick={() => navigate("/register")}
                  className="bg-red-600 text-white px-10 py-4 text-[10px] font-black uppercase tracking-[0.25em] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition duration-500 shadow-[0_10px_30px_rgba(220,38,38,0.3)]"
                >
                  Start Training
                </button>
                <button className="border border-gray-300 dark:border-zinc-800 px-10 py-4 text-[10px] font-black uppercase tracking-[0.25em] hover:border-black dark:hover:border-white text-gray-900 dark:text-white transition duration-500">
                  Free Pass
                </button>
              </div>
            </div>
            <div className="lg:w-[45%] h-[50vh] lg:h-full relative overflow-hidden bg-gray-100 dark:bg-[#080808]">
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-[#050505] dark:via-transparent dark:to-transparent z-10 bottom-0 h-64"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent dark:from-[#050505] dark:via-transparent dark:to-transparent z-10 left-0 w-64"></div>
              <img
                src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070"
                className="w-full h-full object-cover lg:object-contain object-bottom grayscale hover:grayscale-0 transition duration-1000 scale-105"
                alt="Athlete"
              />
            </div>
          </section>

          {/* --- MARQUEE --- */}
          <div className="bg-white dark:bg-[#050505] py-4 overflow-hidden border-y border-red-600/10 dark:border-red-900/30 relative z-20 flex select-none pointer-events-none transition-colors duration-300">
            <div className="flex-shrink-0 animate-marquee flex items-center whitespace-nowrap">
              {marqueeItems}
            </div>
            <div className="flex-shrink-0 animate-marquee flex items-center whitespace-nowrap">
              {marqueeItems}
            </div>
          </div>

          {/* --- OUR STORY --- */}
          <section className="grid lg:grid-cols-2 min-h-[700px] border-b border-gray-200 dark:border-zinc-900 transition-colors duration-300">
            <div className="relative group h-[500px] lg:h-auto overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070"
                className="w-full h-full object-cover grayscale mix-blend-multiply bg-red-600 transition duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-red-600 mix-blend-multiply opacity-90 group-hover:opacity-80 transition duration-700"></div>
              <div className="absolute inset-0 flex flex-col justify-center p-20 text-white z-20">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-4 opacity-70">
                  Gym Overview
                </h3>
                <h2 className="text-5xl lg:text-7xl font-black uppercase mb-10 leading-none">
                  The Story <br /> Behind The <br />{" "}
                  <span className="text-black/50">Glory.</span>
                </h2>
                <button className="w-20 h-20 border-2 border-white/40 rounded-full flex items-center justify-center hover:bg-white hover:text-red-600 transition duration-300 group">
                  <FaPlay className="ml-1 text-xl" />
                </button>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-[#080808] p-16 lg:p-24 flex flex-col justify-center border-l border-gray-200 dark:border-zinc-900 transition-colors duration-300">
              <h3 className="text-red-600 font-bold tracking-[0.3em] text-[10px] mb-8 uppercase">
                Who We Are
              </h3>
              <h2 className="text-4xl lg:text-6xl font-black uppercase text-gray-900 dark:text-white mb-10">
                We Are The <br /> Elite.
              </h2>
              <p className="text-gray-600 dark:text-zinc-500 text-sm leading-8 mb-12 max-w-lg font-medium border-l-2 border-gray-300 dark:border-zinc-800 pl-6">
                <span className="text-gray-900 dark:text-white">
                  Success is rented, and the rent is due every day.
                </span>{" "}
                We don't just sell memberships; we sell transformation. From
                biomechanically precise machinery to an atmosphere that breeds
                success, GYMPRO is the sanctuary for those seeking to redefine
                their physical limits.
              </p>
              <div className="grid grid-cols-2 gap-8 mb-12">
                <div>
                  <h4 className="text-3xl font-black text-gray-900 dark:text-white">15+</h4>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-600 mt-1">
                    Years Experience
                  </p>
                </div>
                <div>
                  <h4 className="text-3xl font-black text-gray-900 dark:text-white">2.5k</h4>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-600 mt-1">
                    Elite Members
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowManifesto(true)}
                className="self-start text-[10px] font-black uppercase tracking-[0.25em] border-b-2 border-red-600 pb-2 text-gray-900 dark:text-white hover:text-red-600 hover:border-black dark:hover:border-white transition duration-300"
              >
                Read Full Manifesto
              </button>
            </div>
          </section>

          {/* --- FACILITIES --- */}
          <section
            id="services"
            className="py-32 px-12 lg:px-24 bg-white dark:bg-[#050505] relative border-b border-gray-200 dark:border-zinc-900 transition-colors duration-300"
          >
            <div className="text-center mb-24">
              <h3 className="text-zinc-500 font-bold tracking-[0.4em] text-[10px] mb-4">
                PREMIUM FACILITIES
              </h3>
              <h2 className="text-5xl font-black uppercase text-gray-900 dark:text-white">
                Why Choose Us
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {facilities.map((item, i) => (
                <div
                  key={i}
                  className="group relative h-96 bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-zinc-900 hover:border-red-600 transition duration-700 overflow-hidden"
                >
                  <img
                    src={item.image}
                    className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-40 group-hover:scale-110 transition duration-1000"
                    alt={item.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70 to-transparent dark:from-black dark:via-black/70 dark:to-transparent opacity-80 group-hover:opacity-60 transition duration-700"></div>
                  <div className="absolute inset-0 p-12 flex flex-col justify-end z-10">
                    <div className="text-4xl text-zinc-400 group-hover:text-red-600 mb-6 transition duration-500 transform group-hover:-translate-y-2">
                      {item.icon}
                    </div>
                    <h4 className="text-xl font-black uppercase text-gray-900 dark:text-white mb-3 tracking-wider transform group-hover:-translate-y-2 transition duration-500 delay-75">
                      {item.title}
                    </h4>
                    <p className="text-zinc-500 text-xs leading-relaxed font-bold tracking-wide transform group-hover:-translate-y-2 transition duration-500 delay-100 group-hover:text-gray-900 dark:group-hover:text-zinc-300">
                      {item.desc}
                    </p>
                  </div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/10 rounded-bl-[100px] transition group-hover:bg-red-600/30"></div>
                </div>
              ))}
            </div>
          </section>

          {/* --- USER JOURNEY --- */}
          <section className="py-20 px-6 lg:px-12 bg-gray-50 dark:bg-[#080808] border-b border-gray-200 dark:border-zinc-900 transition-colors duration-300">
            <div className="text-center mb-20">
              <h3 className="text-red-600 font-bold tracking-[0.4em] text-[10px] mb-4 uppercase">
                Simple Steps
              </h3>
              <h2 className="text-4xl lg:text-5xl font-black uppercase text-gray-900 dark:text-white">
                Start Your Journey
              </h2>
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative px-4">
              {/* Connecting Line (Desktop) */}
              <div className="hidden lg:block absolute top-[2.5rem] left-[10%] w-[80%] h-[2px] bg-gray-200 dark:bg-zinc-800 -z-0"></div>

              {[
                {
                  icon: <FaUserPlus />,
                  step: "01",
                  title: "Register",
                  desc: "Create your free account to get started."
                },
                {
                  icon: <FaUsers />,
                  step: "02",
                  title: "Choose Plan",
                  desc: "Select a membership that fits your goals."
                },
                {
                  icon: <FaRunning />,
                  step: "03",
                  title: "Train Hard",
                  desc: "Access world-class equipment and trainers."
                },
                {
                  icon: <FaTrophy />,
                  step: "04",
                  title: "Succeed",
                  desc: "Track progress and achieve your potential."
                }
              ].map((item, index) => (
                <div key={index} className="relative flex flex-col items-center text-center z-10 group">
                  <div className="w-20 h-20 bg-white dark:bg-zinc-900 border-2 border-gray-200 dark:border-zinc-800 rounded-full flex items-center justify-center text-2xl text-gray-400 dark:text-zinc-600 group-hover:border-red-600 group-hover:text-red-600 transition-all duration-500 mb-6 shadow-lg">
                    {item.icon}
                  </div>
                  <h4 className="text-4xl font-black text-gray-200 dark:text-zinc-800 absolute -top-4 -right-2 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 select-none">
                    {item.step}
                  </h4>
                  <h3 className="text-xl font-black uppercase text-gray-900 dark:text-white mb-3">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-wide max-w-[200px]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* --- RAHUL'S JOURNEY (REDESIGNED) --- */}
          <section className="py-32 bg-white dark:bg-[#050505] transition-colors duration-300 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="container mx-auto px-6 lg:px-12 relative z-10">
              <div className="text-center mb-32">
                <h3 className="text-blue-600 dark:text-blue-500 font-bold tracking-[0.4em] text-xs mb-4 uppercase">
                  Real Stories, Real Results
                </h3>
                <h2 className="text-5xl lg:text-7xl font-black uppercase text-gray-900 dark:text-white leading-none">
                  Rahul's <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-red-600">Evolution</span>.
                </h2>
                <p className="mt-8 text-lg text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto font-medium leading-relaxed">
                  From 92kg and zero confidence to a lifestyle of strength. Witness the timeline of a true transformation.
                </p>
              </div>

              <div className="space-y-32">
                {[
                  {
                    step: "01",
                    time: "The Beginning",
                    title: "Day 1: The Struggle",
                    desc: "Rahul joins the gym feeling tired and unhappy with his weight (92kg). He can barely do 2 push-ups and feels intimidated by the machines. His body hurts after just 20 minutes.",
                    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070", // Tired/Resting
                    quote: "I almost walked out.",
                    stat: "92kg"
                  },
                  {
                    step: "02",
                    time: "The First Week",
                    title: "Week 1: Reality Check",
                    desc: "Muscle pain is everywhere. Walking up stairs is a challenge. He thinks about quitting every morning but decides to show up anyway. Focus shifts to learning form, not heavy lifting.",
                    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070", // Struggle/Effort
                    quote: "Why does everything hurt?",
                    stat: "Soreness: 100%"
                  },
                  {
                    step: "03",
                    time: "Breaking Through",
                    title: "Month 1: Small Wins",
                    desc: "Clothes start to feel loose. He can workout for 45 minutes now. Weight drops to 88kg and he hits 10 push-ups. The mood improvements are noticeable.",
                    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070", // Progress/Running
                    quote: "I think I can do this.",
                    stat: "88kg"
                  },
                  {
                    step: "04",
                    time: "Momentum",
                    title: "Month 3: Consistency",
                    desc: "It's no longer a chore; it's a habit. Diet has cleaned up. Strength is shooting up (25 push-ups). People at the gym start to nod in respect.",
                    image: "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=2069", // Strength/Dumbbells
                    quote: "See you tomorrow.",
                    stat: "82kg"
                  },
                  {
                    step: "05",
                    time: "Transformation",
                    title: "Month 6: A New Man",
                    desc: "Mirror shows visible muscle definition. Fat is melting off. Energy is through the roof. 40 Push-ups are easy. Mindset shifts from 'I have to' to 'I want to'.",
                    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070", // Defined/Flex
                    quote: "Gym is life.",
                    stat: "76kg"
                  },
                  {
                    step: "06",
                    time: "Lifestyle",
                    title: "1 Year: Unstoppable",
                    desc: "Rahul doesn't train for looks anymore; he trains for life. Strong body, strong mind. Stress is managed, sleep is perfect. 60 Push-ups. A complete 20kg loss.",
                    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070", // Success/Trainer
                    quote: "I made it.",
                    stat: "72kg"
                  }
                ].map((item, index) => (
                  <div key={index} className={`flex flex-col lg:flex-row items-center gap-16 lg:gap-24 ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''} group`}>

                    {/* Image Side */}
                    <div className="w-full lg:w-1/2 relative">
                      <div className="aspect-[4/5] lg:aspect-[4/3] overflow-hidden rounded-[2rem] relative shadow-2xl">
                        <div className="absolute inset-0 bg-blue-900/20 mix-blend-overlay z-10"></div>
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-[1.5s] ease-in-out group-hover:scale-110 grayscale group-hover:grayscale-0"
                        />

                        {/* Floating Badge */}
                        <div className={`absolute bottom-8 ${index % 2 === 1 ? 'left-8' : 'right-8'} bg-white dark:bg-black/80 backdrop-blur-md px-8 py-4 rounded-2xl z-20 border border-gray-100 dark:border-zinc-800 shadow-xl transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-300`}>
                          <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block mb-1">Current Weight</span>
                          <span className="text-3xl font-black text-gray-900 dark:text-white">{item.stat}</span>
                        </div>
                      </div>

                      {/* Decorative Number */}
                      <div className={`absolute -top-12 ${index % 2 === 1 ? '-right-12' : '-left-12'} text-[120px] font-black leading-none text-gray-100 dark:text-[#111] -z-10 select-none`}>
                        {item.step}
                      </div>
                    </div>

                    {/* Text Side */}
                    <div className="w-full lg:w-1/2 text-left space-y-8">
                      <span className="inline-block py-2 px-4 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-900/50">
                        {item.time}
                      </span>
                      <h3 className="text-4xl lg:text-5xl font-black uppercase text-gray-900 dark:text-white leading-[0.9]">
                        {item.title}
                      </h3>
                      <p className="text-lg text-gray-500 dark:text-zinc-400 font-medium leading-loose border-l-2 border-gray-200 dark:border-zinc-800 pl-6">
                        {item.desc}
                      </p>
                      <div className="flex items-center gap-4 pt-4">
                        <div className="w-12 h-[2px] bg-red-600"></div>
                        <p className="text-xl font-black italic text-gray-900 dark:text-white">
                          "{item.quote}"
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Lesson Box - Enhanced */}
              <div className="mt-40 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-red-600 blur-[100px] opacity-20"></div>
                <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-gray-200 dark:border-zinc-800 p-12 lg:p-24 rounded-[3rem] text-center relative z-10 max-w-5xl mx-auto shadow-2xl">
                  <FaQuoteLeft className="text-4xl text-gray-300 dark:text-zinc-700 mx-auto mb-8" />
                  <h3 className="text-3xl lg:text-6xl font-black uppercase leading-tight text-gray-900 dark:text-white mb-6">
                    He changed because he <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-red-600">showed up every day</span>.
                  </h3>
                  <p className="text-gray-500 dark:text-zinc-400 font-bold uppercase tracking-[0.2em] text-sm">
                    Even when he didn't feel like it.
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* --- SUBSCRIPTION PLANS --- */}
          <section
            id="plans"
            className="py-32 px-6 lg:px-12 bg-white dark:bg-[#050505] border-b border-gray-200 dark:border-zinc-900 relative transition-colors duration-300"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-32 bg-gradient-to-b from-red-600 to-transparent"></div>
            <div className="text-center mb-24">
              <h3 className="text-red-600 font-bold tracking-[0.4em] text-[10px] mb-4 uppercase">
                Membership
              </h3>
              <h2 className="text-5xl font-black uppercase text-gray-900 dark:text-white mb-8">
                Choose Your Term
              </h2>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto items-start">
              {plans.map((plan, index) => {
                const isGold =
                  plan.name.toLowerCase().includes("gold") || plan.highlight;
                return (
                  <div
                    key={index}
                    className={`relative p-10 flex flex-col items-center text-center transition-all duration-500 group rounded-[2rem] border ${plan.highlight ? "bg-gray-100 dark:bg-[#0a0a0a] border-gray-400 dark:border-white scale-105 shadow-[0_0_40px_rgba(0,0,0,0.1)] dark:shadow-[0_0_40px_rgba(255,255,255,0.05)] z-10" : "bg-white dark:bg-[#050505] border-gray-200 dark:border-zinc-900 hover:border-gray-400 dark:hover:border-zinc-700"}`}
                  >
                    {plan.highlight && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black dark:bg-white text-white dark:text-black text-[9px] font-black uppercase px-6 py-2 rounded-full tracking-widest shadow-xl">
                        Most Popular
                      </div>
                    )}
                    <div
                      className={`mb-8 p-5 rounded-full border-2 ${plan.highlight ? "border-black dark:border-white text-black dark:text-white" : "border-gray-300 dark:border-zinc-800 text-gray-500 dark:text-zinc-500 group-hover:text-black dark:group-hover:text-white transition-colors"}`}
                    >
                      {isGold ? (
                        <FaCrown size={28} />
                      ) : (
                        <FaDumbbell size={28} />
                      )}
                    </div>
                    <h4 className="font-black uppercase tracking-tighter italic text-xl mb-4 text-gray-900 dark:text-white">
                      {plan.name} Membership
                    </h4>
                    <div className="mb-8">
                      <div className="text-5xl font-black text-gray-900 dark:text-white italic">
                        ₹{plan.price}
                      </div>
                      <span className="text-[10px] text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-[0.2em] mt-2 block">
                        / {plan.duration ? String(plan.duration).replace("/", "") : "N/A"}
                      </span>
                    </div>
                    <div className="w-12 h-1 bg-gray-200 dark:bg-zinc-800 mb-8 rounded-full group-hover:bg-red-600 transition-colors"></div>
                    <ul className="space-y-4 text-[11px] font-bold text-gray-600 dark:text-zinc-400 uppercase tracking-wide mb-12 flex-1">
                      {plan.features && plan.features.length > 0 ? plan.features.slice(0, 3).map((f, i) => (
                        <li key={i}>{f}</li>
                      )) : <li>Standard Access</li>}
                      <li className="text-zinc-500 dark:text-zinc-600 italic lowercase">
                        ...and more
                      </li>
                    </ul>
                    <div className="w-full space-y-3">
                      <button
                        onClick={() => setSelectedPlan(plan)} // NEW: Opens Pop-up
                        className="w-full py-3 bg-gray-100 dark:bg-zinc-900/50 hover:bg-gray-200 dark:hover:bg-zinc-800 text-gray-800 dark:text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-gray-200 dark:border-zinc-800 flex items-center justify-center gap-2"
                      >
                        <FaEye size={12} /> Show Details
                      </button>
                      <button
                        className={`w-full py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${plan.highlight ? "bg-red-600 text-white hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black shadow-[0_10px_20px_rgba(220,38,38,0.2)]" : "bg-transparent border border-gray-200 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black hover:border-black dark:hover:border-white"}`}
                      >
                        Select Plan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* --- REDESIGNED ENQUIRY FORM & FOOTER --- */}
          <section
            id="contact"
            className="grid lg:grid-cols-2 border-t border-gray-200 dark:border-zinc-900 bg-white dark:bg-[#050505] transition-colors duration-300"
          >
            {/* LEFT COLUMN: FORM (Now Dark Theme) */}
            <div className="bg-gray-50 dark:bg-[#080808] p-16 lg:p-24 flex flex-col justify-center relative overflow-hidden transition-colors duration-300">
              {/* Subtle Red Glow Effect */}
              <div className="absolute top-0 left-0 w-64 h-64 bg-red-600/5 rounded-full blur-[100px] pointer-events-none"></div>

              <h3 className="text-red-600 font-bold tracking-[0.4em] text-[10px] mb-4 uppercase relative z-10">
                Start Your Journey
              </h3>
              <h2 className="text-4xl lg:text-5xl font-black uppercase text-gray-900 dark:text-white mb-8 leading-none relative z-10">
                Request A <br /> Consultation.
              </h2>
              <p className="text-gray-500 dark:text-zinc-500 text-sm font-medium mb-12 max-w-md leading-relaxed relative z-10">
                Ready to join the elite? Fill out the form below and one of our
                expert trainers will contact you within 24 hours to discuss your
                goals.
              </p>

              <form className="space-y-5 relative z-10">
                <div className="grid grid-cols-2 gap-5">
                  {/* NAME */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder=" "
                      id="name"
                      className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors placeholder-transparent"
                    />
                    <label
                      htmlFor="name"
                      className="absolute left-4 top-4 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-4 peer-focus:top-1 peer-focus:text-[9px] peer-focus:text-red-600 peer-valid:top-1 peer-valid:text-[9px] peer-valid:text-zinc-500"
                    >
                      Name
                    </label>
                  </div>
                  {/* AGE */}
                  <div className="relative">
                    <input
                      type="number"
                      placeholder=" "
                      id="age"
                      className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors placeholder-transparent"
                    />
                    <label
                      htmlFor="age"
                      className="absolute left-4 top-4 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-4 peer-focus:top-1 peer-focus:text-[9px] peer-focus:text-red-600 peer-valid:top-1 peer-valid:text-[9px] peer-valid:text-zinc-500"
                    >
                      Age
                    </label>
                  </div>
                </div>

                {/* EMAIL */}
                <div className="relative">
                  <input
                    type="email"
                    placeholder=" "
                    id="email"
                    className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors placeholder-transparent"
                  />
                  <label
                    htmlFor="email"
                    className="absolute left-4 top-4 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-4 peer-focus:top-1 peer-focus:text-[9px] peer-focus:text-red-600 peer-valid:top-1 peer-valid:text-[9px] peer-valid:text-zinc-500"
                  >
                    Email
                  </label>
                </div>

                {/* CONTACT NUMBER */}
                <div className="relative">
                  <input
                    type="tel"
                    placeholder=" "
                    id="contact-num"
                    className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors placeholder-transparent"
                  />
                  <label
                    htmlFor="contact-num"
                    className="absolute left-4 top-4 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-4 peer-focus:top-1 peer-focus:text-[9px] peer-focus:text-red-600 peer-valid:top-1 peer-valid:text-[9px] peer-valid:text-zinc-500"
                  >
                    Contact Number
                  </label>
                </div>

                {/* GOAL SELECT */}
                <div className="relative">
                  <select
                    id="goal"
                    defaultValue=""
                    className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors appearance-none cursor-pointer"
                  >
                    <option
                      value=""
                      disabled
                      className="text-zinc-500"
                    >
                      Select Goal
                    </option>
                    <option value="muscle" className="bg-white dark:bg-[#0c0c0c] text-gray-900 dark:text-white">
                      Muscle Gain
                    </option>
                    <option
                      value="weightloss"
                      className="bg-white dark:bg-[#0c0c0c] text-gray-900 dark:text-white"
                    >
                      Weight Loss
                    </option>
                    <option value="fitness" className="bg-white dark:bg-[#0c0c0c] text-gray-900 dark:text-white">
                      General Fitness
                    </option>
                    <option
                      value="endurance"
                      className="bg-white dark:bg-[#0c0c0c] text-gray-900 dark:text-white"
                    >
                      Endurance
                    </option>
                  </select>
                  <label
                    htmlFor="goal"
                    className="absolute left-4 top-1 text-zinc-500 text-[9px] font-black uppercase tracking-[0.2em]"
                  >
                    Primary Goal
                  </label>
                  {/* Custom Arrow Icon */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m19.5 8.25-7.5 7.5-7.5-7.5"
                      />
                    </svg>
                  </div>
                </div>

                {/* QUERY (NEW) */}
                <div className="relative">
                  <textarea
                    placeholder=" "
                    id="query"
                    rows={4}
                    className="peer w-full bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-zinc-800 p-4 text-gray-900 dark:text-white font-bold uppercase tracking-widest text-xs focus:border-red-600 outline-none transition-colors placeholder-transparent resize-none"
                  ></textarea>
                  <label
                    htmlFor="query"
                    className="absolute left-4 top-4 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-4 peer-focus:top-1 peer-focus:text-[9px] peer-focus:text-red-600 peer-valid:top-1 peer-valid:text-[9px] peer-valid:text-zinc-500"
                  >
                    Any Query?
                  </label>
                </div>

                <button className="bg-red-600 text-white px-10 py-4 text-[10px] font-black uppercase tracking-[0.25em] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition w-full mt-4">
                  Submit Enquiry
                </button>
              </form>
            </div>

            {/* RIGHT COLUMN: INFO */}
            {/* RIGHT COLUMN: INFO */}
            <div className="bg-white dark:bg-[#050505] p-16 lg:p-24 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-zinc-900 flex flex-col justify-between transition-colors duration-300">
              <div>
                <h3 className="text-zinc-500 font-black tracking-[0.4em] text-[20px] mb-12 uppercase">
                  Contact Info
                </h3>

                <div className="space-y-12">
                  {/* LOCATION */}
                  <div>
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mb-2">
                      Location
                    </h4>
                    <p className="text-gray-500 dark:text-zinc-500 text-sm font-bold uppercase tracking-widest">
                      123 Iron Street, Muscle City, USA
                    </p>
                  </div>

                  {/* HOURS */}
                  <div>
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mb-2">
                      Hours
                    </h4>
                    <div className="text-gray-500 dark:text-zinc-500 text-sm font-bold uppercase tracking-widest leading-relaxed">
                      <p>Mon - Fri: 5am - 11pm</p>
                      <p>Sat - Sun: 7am - 9pm</p>
                    </div>
                  </div>

                  {/* CONTACT */}
                  <div>
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mb-2">
                      Contact
                    </h4>
                    <div className="text-gray-500 dark:text-zinc-500 text-sm font-bold uppercase tracking-widest leading-relaxed">
                      <p>+1 (555) 123-4567</p>
                      <p className="text-red-600 hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                        support@gympro.com
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FOOTER BRANDING */}
              <div className="mt-20 pt-10 border-t border-gray-200 dark:border-zinc-900 flex justify-between items-end">
                <div className="text-3xl font-black italic tracking-tighter text-gray-900 dark:text-white">
                  GYM<span className="text-red-600">PRO</span>
                </div>
                <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-800 font-black">
                  © 2026 GymPro Inc.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
