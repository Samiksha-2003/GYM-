import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  FaUserEdit, FaSearch, FaTimes, FaUserShield,
  FaUserTie, FaUser, FaIdCard, FaPlus, FaFilter,
  FaLock, FaCalendarAlt, FaBullseye, FaHeartbeat,
  FaFileContract, FaDumbbell, FaMoneyCheckAlt,
  FaArrowRight, FaArrowLeft, FaCheckCircle, FaEye
} from 'react-icons/fa';

const Members = () => {
  // --- STATES ---
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isViewOnly, setIsViewOnly] = useState(false); // New State
  const [selectedUser, setSelectedUser] = useState(null);

  // WIZARD STATE
  const [currentStep, setCurrentStep] = useState(1);
  const TOTAL_STEPS = 4;

  const [filters, setFilters] = useState({ goal: 'All', role: 'All' });

  // INITIAL FORM STATE
  const initialFormState = {
    // 1. Personal
    name: '', email: '', password: '', confirmPassword: '',
    dob: '', age: '', gender: 'Male', phone: '', address: '',
    role: 'member', memberId: '',

    // 2. Emergency
    emergencyName: '', emergencyRelation: '', emergencyPhone: '',

    // 3. Health
    height: '', weight: '', conditions: '', surgeries: '',
    medications: '', doctorClearance: false,

    // 4. Goals
    goal: 'General Fitness', detailedGoals: [],

    // 5. Membership
    plan: 'Monthly', startDate: '', endDate: '', amount: '',
    paymentMode: 'Cash', receiptNumber: '',

    // 6. Training & Extras
    trainingType: 'General', batchTiming: 'Morning',
    lockerNumber: '', trainerAssigned: '',

    // 7. Agreement
    rulesAgreed: false, liabilityWaiver: false,
    memberSignature: '', authoritySignature: 'Gym Admin',
    agreementDate: new Date().toISOString().split('T')[0]
  };

  const [formData, setFormData] = useState(initialFormState);

  const [availablePlans, setAvailablePlans] = useState([]);

  // --- DATA FETCHING ---
  useEffect(() => {
    fetchAllUsers();
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans');
      setAvailablePlans(res.data);
      // Set default plan if available and not already set
      if (res.data.length > 0 && !formData.plan) {
        setFormData(prev => ({ ...prev, plan: res.data[0].name }));
      }
    } catch (err) { console.error("Failed to fetch plans", err); }
  };

  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to connect to Command Center.');
    } finally {
      setLoading(false);
    }
  };

  // --- HELPERS ---
  const calculateAge = (dobString) => {
    if (!dobString) return '';
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const handleDobChange = (e) => {
    const dob = e.target.value;
    const age = calculateAge(dob);
    setFormData({ ...formData, dob, age });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePlanChange = (e) => {
    const selectedPlanName = e.target.value;
    const selectedPlan = availablePlans.find(p => p.name === selectedPlanName);
    const price = selectedPlan ? selectedPlan.price : 0;

    // Optional: Auto-calculate End Date if Start Date exists
    let newEndDate = formData.endDate;
    if (formData.startDate && selectedPlan) {
      const start = new Date(formData.startDate);
      const durationDays = selectedPlan.duration || 30; // Default to 30 if undefined
      start.setDate(start.getDate() + durationDays);
      newEndDate = start.toISOString().split('T')[0];
    }

    setFormData(prev => ({
      ...prev,
      plan: selectedPlanName,
      amount: price,
      endDate: newEndDate
    }));
  };

  // --- WIZARD HANDLERS ---
  const nextStep = () => {
    // Simple validation per step
    if (!isViewOnly && currentStep === 1) {
      if (!formData.name || !formData.email || !formData.phone) return toast.warning("Please fill required personal details");
      if (!isEditing && !formData.password) return toast.warning("Password is required");
    }
    if (currentStep < TOTAL_STEPS) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  // --- MODAL HANDLERS ---
  // --- MODAL HANDLERS ---
  const populateForm = (user) => {
    setFormData({
      ...initialFormState,
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'member',
      memberId: user.memberId || '',
      goal: user.goal || 'General Fitness',
      dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : '',
      age: user.age || '',
      phone: user.phone || '',
      address: user.address || '',
      gender: user.gender || 'Male',

      // Emergency
      emergencyName: user.emergencyContact?.name || '',
      emergencyRelation: user.emergencyContact?.relationship || '',
      emergencyPhone: user.emergencyContact?.phone || '',

      // Health
      height: user.healthInfo?.height || '',
      weight: user.healthInfo?.weight || '',
      conditions: user.healthInfo?.conditions || '',
      surgeries: user.healthInfo?.surgeries || '',
      medications: user.healthInfo?.medications || '',
      doctorClearance: user.healthInfo?.doctorClearance || false,

      // Membership
      plan: user.membershipDetails?.plan || 'Monthly',
      startDate: user.membershipDetails?.startDate ? new Date(user.membershipDetails.startDate).toISOString().split('T')[0] : '',
      endDate: user.membershipDetails?.endDate ? new Date(user.membershipDetails.endDate).toISOString().split('T')[0] : '',
      amount: user.membershipDetails?.amount || '',
      paymentMode: user.membershipDetails?.paymentMode || 'Cash',
      receiptNumber: user.membershipDetails?.receiptNumber || '',

      // Training
      trainingType: user.trainingPreference?.type || 'General',
      batchTiming: user.trainingPreference?.batchTiming || 'Morning',
      lockerNumber: user.lockerNumber || '',

      // Agreement
      rulesAgreed: user.agreements?.rulesAgreed || false,
      liabilityWaiver: user.agreements?.liabilityWaiver || false,
      memberSignature: user.agreements?.memberSignature || '',
      agreementDate: user.agreements?.date ? new Date(user.agreements.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    });
  };

  const handleAddClick = () => {
    setIsEditing(false);
    setIsViewOnly(false);
    setFormData(initialFormState);
    setCurrentStep(1);
    setShowModal(true);
  };

  const handleEditClick = (user) => {
    setIsEditing(true);
    setIsViewOnly(false);
    setSelectedUser(user);
    populateForm(user);
    setCurrentStep(1);
    setShowModal(true);
  };

  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false); // New State

  // ... (handleViewClick)

  const simulatePayment = () => {
    if (!formData.amount) return toast.warn("Please enter a Fee Amount first.");
    setIsPaymentProcessing(true);

    // Simulate Gateway Delay
    setTimeout(() => {
      const mockTxnId = `PAY_${formData.paymentMode.toUpperCase()}_${Date.now().toString().slice(-6)}`;
      setFormData(prev => ({ ...prev, receiptNumber: mockTxnId }));
      setIsPaymentProcessing(false);
      toast.success("Payment Successful! Transaction Recorded.");
    }, 2000);
  };

  const handleViewClick = (user) => {
    setIsEditing(false);
    setIsViewOnly(true);
    setSelectedUser(user);
    populateForm(user);
    setCurrentStep(1);
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    if (e) e.preventDefault();

    // --- FINAL VALIDATION ---
    // 1. Personal
    // For new registrations: Strict check.
    // For updates: Only Name/Email are strictly required to identify record. Partial updates allowed.
    if (!isEditing && (!formData.name || !formData.email || !formData.phone || !formData.dob)) {
      return toast.warn("Please complete Personal Details (Step 1)");
    }
    if (isEditing && (!formData.name || !formData.email)) {
      return toast.warn("Name and Email are required to update profile.");
    }

    // 2. Password (New User Only)
    if (!isEditing && (!formData.password || formData.password !== formData.confirmPassword)) {
      return toast.warn("Passwords do not match or are missing");
    }
    // 3. Agreement (Strict only for New Registrations)
    if (!isEditing) {
      if (!formData.rulesAgreed || !formData.liabilityWaiver) {
        return toast.warn("Please accept the Agreements (Step 4)");
      }
      if (!formData.memberSignature) {
        return toast.warn("Member Signature is required (Step 4)");
      }
    }

    try {
      // Construction payload for backend (nesting data)
      const payload = {
        ...formData,
        emergencyContact: {
          name: formData.emergencyName,
          relationship: formData.emergencyRelation,
          phone: formData.emergencyPhone
        },
        healthInfo: {
          height: formData.height,
          weight: formData.weight,
          conditions: formData.conditions,
          surgeries: formData.surgeries,
          medications: formData.medications,
          doctorClearance: formData.doctorClearance
        },
        membershipDetails: {
          plan: formData.plan,
          startDate: formData.startDate,
          endDate: formData.endDate,
          amount: formData.amount,
          paymentMode: formData.paymentMode,
          receiptNumber: formData.receiptNumber
        },
        trainingPreference: {
          type: formData.trainingType,
          batchTiming: formData.batchTiming
        },
        agreements: {
          rulesAgreed: formData.rulesAgreed,
          liabilityWaiver: formData.liabilityWaiver,
          memberSignature: formData.memberSignature,
          authoritySignature: formData.authoritySignature,
          date: formData.agreementDate
        }
      };

      // Remove trainerAssigned if empty to prevent CastError
      if (!payload.trainerAssigned) {
        delete payload.trainerAssigned;
      }

      if (isEditing) {
        await api.put(`/users/${selectedUser._id}`, payload);
        toast.success("Identity Updated in System");
      } else {
        await api.post('/auth/register', payload);
        toast.success("New Member Registered Successfully!");
      }

      fetchAllUsers();
      setShowModal(false);
    } catch (err) {
      const message = err.response?.data?.message || "Internal System Error";
      toast.error(message);
    }
  };

  // --- FILTER LOGIC ---
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.memberId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filters.role === 'All' || u.role === filters.role.toLowerCase();
    const matchesGoal = filters.goal === 'All' || u.goal === filters.goal;
    return matchesSearch && matchesRole && matchesGoal;
  });

  const getRoleIcon = (role) => {
    if (role === 'admin') return <FaUserShield className="text-red-500" />;
    if (role === 'trainer') return <FaUserTie className="text-blue-500" />;
    return <FaUser className="text-gray-400 dark:text-zinc-500" />;
  };

  if (loading) return <div className="h-screen bg-white dark:bg-black flex items-center justify-center text-red-600 font-black italic uppercase tracking-widest">Syncing with User Database...</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-10 font-sans transition-colors duration-300">
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white">User <span className="text-red-600">Management</span></h1>
          <p className="text-gray-500 dark:text-zinc-500 font-medium">Monitor member identities and transformation goals.</p>
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={handleAddClick} className="flex-1 md:flex-none bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition shadow-lg shadow-red-600/20">
            <FaPlus /> Add New Member
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className={`p-4 rounded-2xl border transition ${showFilters ? 'bg-white dark:bg-white text-black border-gray-200' : 'bg-gray-100 dark:bg-transparent border-gray-200 dark:border-zinc-800 text-gray-500 dark:text-zinc-500 hover:text-red-600'}`}>
            <FaFilter />
          </button>
        </div>
      </div>

      {/* 2. Filters */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 p-8 bg-white dark:bg-zinc-900/30 border border-gray-200 dark:border-zinc-800 rounded-[2rem] animate-in fade-in zoom-in-95 shadow-xl dark:shadow-none">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Role</label>
            <select className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 p-4 rounded-xl outline-none focus:border-red-600 text-gray-900 dark:text-white transition" value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
              <option value="All">All Roles</option>
              <option value="Member">Member</option>
              <option value="Trainer">Trainer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Goal</label>
            <select className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 p-4 rounded-xl outline-none focus:border-red-600 text-gray-900 dark:text-white transition" value={filters.goal} onChange={(e) => setFilters({ ...filters, goal: e.target.value })}>
              <option value="All">All Goals</option>
              <option value="Weight Loss">Weight Loss</option>
              <option value="Muscle Gain">Muscle Gain</option>
              <option value="General Fitness">General Fitness</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2"><FaSearch size={10} /> Search Identity</label>
            <input type="text" placeholder="Name or System ID..." className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 p-4 rounded-xl outline-none focus:border-red-600 text-gray-900 dark:text-white transition" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
      )}

      {/* 3. Table */}
      <div className="bg-white dark:bg-[#121212] rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 overflow-hidden shadow-2xl dark:shadow-none">
        <table className="w-full text-left">
          <thead className="bg-gray-100 dark:bg-zinc-900/50 text-gray-400 dark:text-zinc-500 uppercase text-[10px] font-black tracking-widest border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th className="p-6">System ID</th>
              <th className="p-6">User Identity</th>
              <th className="p-6">Account Role</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/50">
            {filteredUsers.length > 0 ? filteredUsers.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition group">
                <td className="p-6">
                  <span className="text-xs font-mono font-black text-gray-500 dark:text-zinc-400 bg-gray-100 dark:bg-black px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-800">
                    {u.memberId || 'PENDING'}
                  </span>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-zinc-800 flex items-center justify-center text-red-600 font-black border border-gray-200 dark:border-zinc-700 uppercase">
                      {u.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white uppercase tracking-tighter leading-none mb-1">{u.name}</p>
                      <p className="text-[10px] text-gray-500 dark:text-zinc-600 font-bold uppercase tracking-tight">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-400">
                    {getRoleIcon(u.role)} {u.role}
                  </span>
                </td>
                <td className="p-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleViewClick(u)} className="p-3 rounded-xl bg-gray-100 dark:bg-zinc-900 text-gray-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition">
                      <FaEye />
                    </button>
                    <button onClick={() => handleEditClick(u)} className="p-3 rounded-xl bg-gray-100 dark:bg-zinc-900 text-gray-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-red-600 transition">
                      <FaUserEdit />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" className="p-10 text-center text-gray-400 dark:text-zinc-600 uppercase font-black text-xs italic tracking-widest">No users found in database</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. MULTI-STEP REGISTRATION WIZARD (PORTAL) */}
      {showModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-4xl rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-8 md:p-12 shadow-2xl overflow-hidden flex flex-col h-[90vh]">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-gray-900 dark:text-white italic uppercase tracking-tighter flex items-center gap-3">
                <FaIdCard className="text-red-600" /> {isViewOnly ? 'Member Details' : isEditing ? 'Edit Profile' : 'New Member Registration'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-white transition"><FaTimes size={24} /></button>
            </div>

            {/* STEPPER */}
            <div className="flex items-center justify-between mb-8 px-4 relative">
              {[1, 2, 3, 4].map(step => (
                <div key={step} className={`z-10 flex flex-col items-center gap-2 ${step <= currentStep ? 'text-red-600' : 'text-gray-300 dark:text-zinc-800'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all ${step <= currentStep ? 'bg-red-600 text-white border-red-600' : 'bg-transparent border-gray-300 dark:border-zinc-800'}`}>
                    {step < currentStep ? <FaCheckCircle /> : step}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">
                    {step === 1 && 'Personal'}
                    {step === 2 && 'Health'}
                    {step === 3 && 'Membership'}
                    {step === 4 && 'Agreement'}
                  </span>
                </div>
              ))}
              {/* Progress Line */}
              <div className="absolute top-5 left-0 w-full h-1 bg-gray-100 dark:bg-zinc-800 -z-0">
                <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${(currentStep - 1) * 33}%` }}></div>
              </div>
            </div>

            {/* FORM CONTENT (SCROLLABLE) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-2">
              <form id="memberForm" onSubmit={handleFormSubmit} className="space-y-6">

                {/* STEP 1: PERSONAL & EMERGENCY */}
                {currentStep === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2">1. Personal Identity</div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Full Name *</label>
                      <input required disabled={isViewOnly || isEditing} name="name" value={formData.name} onChange={handleChange} className="input-field" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Email Address *</label>
                      <input required disabled={isViewOnly} type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" placeholder="john@example.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Phone Number *</label>
                      <input required disabled={isViewOnly} name="phone" value={formData.phone} onChange={handleChange} className="input-field" placeholder="+91 98765 43210" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Gender</label>
                      <select disabled={isViewOnly || isEditing} name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Date of Birth *</label>
                      <input required disabled={isViewOnly || isEditing} type="date" name="dob" value={formData.dob} onChange={handleDobChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Age</label>
                      <input readOnly value={formData.age} className="input-field bg-gray-100 dark:bg-zinc-900 cursor-not-allowed text-gray-500" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Address</label>
                      <textarea disabled={isViewOnly} name="address" value={formData.address} onChange={handleChange} className="input-field h-20 resize-none" placeholder="Full residential address" />
                    </div>

                    {!isEditing && !isViewOnly && (
                      <>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2"><FaLock size={10} /> Password</label>
                          <input required type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2"><FaLock size={10} /> Confirm Pass</label>
                          <input required type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input-field" />
                        </div>
                      </>
                    )}

                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2 mt-4">2. Emergency Contact</div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Contact Name</label>
                      <input disabled={isViewOnly} name="emergencyName" value={formData.emergencyName} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Relationship</label>
                      <input disabled={isViewOnly} name="emergencyRelation" value={formData.emergencyRelation} onChange={handleChange} className="input-field" placeholder="e.g. Father, Spouse" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Emergency Phone</label>
                      <input disabled={isViewOnly} name="emergencyPhone" value={formData.emergencyPhone} onChange={handleChange} className="input-field" />
                    </div>
                  </div>
                )}

                {/* STEP 2: HEALTH & GOALS */}
                {currentStep === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaHeartbeat className="inline mr-2" /> 3. Health Information</div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Height (cm)</label>
                      <input disabled={isViewOnly} type="number" name="height" value={formData.height} onChange={handleChange} className="input-field" placeholder="175" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Weight (kg)</label>
                      <input disabled={isViewOnly} type="number" name="weight" value={formData.weight} onChange={handleChange} className="input-field" placeholder="70" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Medical Conditions</label>
                      <textarea disabled={isViewOnly} name="conditions" value={formData.conditions} onChange={handleChange} className="input-field h-16" placeholder="BP, Diabetes, Asthma, Injuries..." />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Past Surgeries / Meds</label>
                      <textarea disabled={isViewOnly} name="surgeries" value={formData.surgeries} onChange={handleChange} className="input-field h-16" placeholder="Any past surgeries or current medications..." />
                    </div>
                    <div className="md:col-span-2 flex items-center gap-4 bg-gray-50 dark:bg-zinc-900 p-4 rounded-xl border border-gray-200 dark:border-zinc-800">
                      <input disabled={isViewOnly} type="checkbox" name="doctorClearance" checked={formData.doctorClearance} onChange={handleChange} className="w-5 h-5 accent-red-600" />
                      <label className="text-xs font-bold text-gray-700 dark:text-gray-300">I have doctor’s clearance to exercise.</label>
                    </div>

                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2 mt-4"><FaBullseye className="inline mr-2" /> 4. Fitness Goals</div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Primary Goal</label>
                      <select disabled={isViewOnly} name="goal" value={formData.goal} onChange={handleChange} className="input-field">
                        <option>General Fitness</option>
                        <option>Weight Loss</option>
                        <option>Muscle Gain</option>
                        <option>Strength Training</option>
                        <option>Body Recomposition</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* STEP 3: MEMBERSHIP & TRAINING */}
                {currentStep === 3 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaMoneyCheckAlt className="inline mr-2" /> 5. Membership Details</div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Plan Duration</label>
                      <select disabled={isViewOnly} name="plan" value={formData.plan} onChange={handlePlanChange} className="input-field">
                        <option value="">Select Plan</option>
                        {availablePlans.map(p => (
                          <option key={p._id} value={p.name}>{p.name} - ₹{p.price}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Start Date</label>
                      <input disabled={isViewOnly} type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Fee Amount</label>
                      <input disabled={isViewOnly} type="number" name="amount" value={formData.amount} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Payment Mode</label>
                      <select disabled={isViewOnly} name="paymentMode" value={formData.paymentMode} onChange={handleChange} className="input-field">
                        <option>Cash</option><option>UPI</option><option>Card</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Payment Status</label>
                      {formData.receiptNumber ? (
                        <div className="flex items-center gap-3 p-4 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-900">
                          <FaCheckCircle size={20} />
                          <div>
                            <p className="font-bold text-xs uppercase">Payment Verified</p>
                            <p className="text-[10px] font-mono">TXN: {formData.receiptNumber}</p>
                          </div>
                          {!isViewOnly && (
                            <button type="button" onClick={() => setFormData(prev => ({ ...prev, receiptNumber: '' }))} className="ml-auto text-xs underline text-red-500 hover:text-red-700">Clear</button>
                          )}
                        </div>
                      ) : (
                        <div className="flex gap-4">
                          {formData.paymentMode === 'Cash' ? (
                            <input disabled={isViewOnly} name="receiptNumber" value={formData.receiptNumber} onChange={handleChange} className="input-field" placeholder="Enter Receipt No. (Manual)" />
                          ) : (
                            <button
                              type="button"
                              onClick={simulatePayment}
                              disabled={isPaymentProcessing || isViewOnly}
                              className={`w-full py-3 rounded-xl font-bold uppercase text-xs flex items-center justify-center gap-2 transition ${isPaymentProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20'}`}
                            >
                              {isPaymentProcessing ? 'Processing...' : `Pay ₹${formData.amount || 0} via ${formData.paymentMode}`} <FaMoneyCheckAlt />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2 mt-4"><FaDumbbell className="inline mr-2" /> 6. Training & Extras</div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Training Type</label>
                      <select disabled={isViewOnly} name="trainingType" value={formData.trainingType} onChange={handleChange} className="input-field">
                        <option>General</option><option>Personal Training</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Batch Timing</label>
                      <select disabled={isViewOnly} name="batchTiming" value={formData.batchTiming} onChange={handleChange} className="input-field">
                        <option>Morning</option><option>Evening</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Locker Number</label>
                      <input disabled={isViewOnly} name="lockerNumber" value={formData.lockerNumber} onChange={handleChange} className="input-field" placeholder="Optional" />
                    </div>
                  </div>
                )}

                {/* STEP 4: AGREEMENT */}
                {currentStep === 4 && (
                  <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaFileContract className="inline mr-2" /> 7. Guidelines & Declaration</div>

                    <div className="p-6 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 text-xs text-gray-600 dark:text-gray-400 leading-relaxed h-48 overflow-y-auto custom-scrollbar mb-4">
                      <p className="font-bold mb-2 text-black dark:text-white">GYM RULES & REGULATIONS</p>
                      <ul className="list-disc pl-4 space-y-1 mb-4">
                        <li>Members must carry a towel and wear appropriate gym attire at all times.</li>
                        <li>Re-rack weights after use. Failure to do so may result in penalties.</li>
                        <li>No ego lifting. Ask for a spotter if attempting PRs.</li>
                        <li>Respect other members and staff. Harassment of any kind will not be tolerated.</li>
                      </ul>
                      <p className="font-bold mb-2 text-black dark:text-white">LIABILITY DISCLAIMER</p>
                      <p>I hereby declare that I am voluntarily participating in physical exercise. I understand that there are risks of injury. I release GymPro and its staff from any liability for injuries or potential health issues arising from my workouts.</p>
                    </div>

                    <div className="flex items-start gap-4 p-4 border border-gray-200 dark:border-zinc-800 rounded-xl">
                      <input disabled={isViewOnly || isEditing} type="checkbox" name="rulesAgreed" checked={formData.rulesAgreed} onChange={handleChange} className="mt-1 w-5 h-5 accent-red-600" required />
                      <label className="text-xs text-gray-700 dark:text-gray-300">I agree to the Gym Rules & Regulations listed above.</label>
                    </div>
                    <div className="flex items-start gap-4 p-4 border border-gray-200 dark:border-zinc-800 rounded-xl">
                      <input disabled={isViewOnly || isEditing} type="checkbox" name="liabilityWaiver" checked={formData.liabilityWaiver} onChange={handleChange} className="mt-1 w-5 h-5 accent-red-600" required />
                      <label className="text-xs text-gray-700 dark:text-gray-300">I have read and accepted the Liability Disclaimer.</label>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mt-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Member Signature (Type Name)</label>
                        <input required disabled={isViewOnly || isEditing} name="memberSignature" value={formData.memberSignature} onChange={handleChange} className="input-field font-script text-xl" placeholder="Sign here..." />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Date</label>
                        <input readOnly value={formData.agreementDate} className="input-field bg-gray-100 dark:bg-zinc-900 cursor-not-allowed" />
                      </div>
                    </div>
                  </div>
                )}

              </form>
            </div>

            {/* FOOTER ACTIONS */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-zinc-800 mt-4">
              {currentStep > 1 ? (
                <button onClick={prevStep} className="flex items-center gap-2 px-8 py-4 rounded-xl font-black uppercase text-xs text-gray-500 hover:text-black dark:text-zinc-500 dark:hover:text-white transition">
                  <FaArrowLeft /> Back
                </button>
              ) : (
                <div></div>
              )}

              {currentStep < TOTAL_STEPS ? (
                <div className="flex gap-4">
                  {isEditing && !isViewOnly && (
                    <button type="button" onClick={handleFormSubmit} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                      Update <FaCheckCircle />
                    </button>
                  )}
                  <button onClick={nextStep} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                    Next Step <FaArrowRight />
                  </button>
                </div>
              ) : (
                <>
                  {!isViewOnly ? (
                    <button type="button" onClick={handleFormSubmit} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                      {isEditing ? 'Update Profile' : 'Finalize Registration'} <FaCheckCircle />
                    </button>
                  ) : (
                    <div className="flex gap-4">
                      <button type="button" onClick={() => { setIsViewOnly(false); setIsEditing(true); }} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                        Edit Profile <FaUserEdit />
                      </button>
                      <button type="button" onClick={() => setShowModal(false)} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                        Close Details <FaTimes />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

          </div>
          <style>{`
            .input-field {
              width: 100%;
              background-color: transparent;
              border: 1px solid #e5e7eb;
              border-radius: 0.75rem;
              padding: 1rem;
              font-weight: 600;
              font-size: 0.875rem;
              outline: none;
              transition: all 0.2s;
            }
            .dark .input-field {
              border-color: #27272a;
              color: white;
            }
            .input-field:focus {
              border-color: #dc2626;
            }
          `}</style>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Members;