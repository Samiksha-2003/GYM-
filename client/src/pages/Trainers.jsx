import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  FaUserPlus, FaIdCard, FaTimes, FaUser, FaEnvelope,
  FaLock, FaVenusMars, FaCertificate, FaFileAlt,
  FaGraduationCap, FaBriefcase, FaMoneyBillWave,
  FaCheckCircle, FaArrowRight, FaArrowLeft, FaPhone, FaMapMarkerAlt
} from 'react-icons/fa';

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // WIZARD STATE
  const [currentStep, setCurrentStep] = useState(1);
  const TOTAL_STEPS = 4;

  const initialFormState = {
    // 1. Personal & Identity
    name: '', email: '', password: '',
    dob: '', age: '', gender: 'Male', phone: '', address: '',
    idProof: '', photo: '', // Photo URL or Base64 placeholder
    memberId: '',

    // 2. Qualifications
    highestEducation: '', certifications: '', specializations: '', validity: '',
    skills: '',

    // 3. Experience & Work
    totalYears: '', previousWorkplaces: '', clientTypes: 'Beginners',
    workType: 'Full-time', timings: 'Morning',
    expectedSalary: '', perSessionCharge: '',

    // 4. Documents & Agreement
    resume: '', bankDetails: '',
    codeOfConduct: false, confidentiality: false, medicalFit: false,
    trainerSignature: '', managerSignature: 'Gym Admin',
    agreementDate: new Date().toISOString().split('T')[0]
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    fetchTrainers();
  }, []);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/trainers');
      setTrainers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // toast.error("Failed to load trainers");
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

  // --- WIZARD HANDLERS ---
  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.name || !formData.email || !formData.phone) return toast.warning("Please fill required personal details");
      if (!formData.password) return toast.warning("Password is required");
    }
    if (currentStep < TOTAL_STEPS) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleOpenModal = () => {
    const uniqueId = `TRN-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData({ ...initialFormState, memberId: uniqueId });
    setCurrentStep(1);
    setShowAddModal(true);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    // --- FINAL VALIDATION ---
    if (!formData.name || !formData.email || !formData.phone || !formData.dob) {
      return toast.warn("Please complete Personal Details (Step 1)");
    }
    if (!formData.password) {
      return toast.warn("Password is required (Step 1)");
    }
    if (!formData.codeOfConduct || !formData.confidentiality || !formData.medicalFit) {
      return toast.warn("Please accept all Agreements (Step 4)");
    }
    if (!formData.trainerSignature) {
      return toast.warn("Signature is required (Step 4)");
    }

    try {
      // Construct Payload
      const payload = {
        ...formData,
        // Helper to split comma separated strings into arrays
        trainerDetails: {
          qualifications: {
            highestEducation: formData.highestEducation,
            certifications: formData.certifications.split(',').map(s => s.trim()),
            specializations: formData.specializations.split(',').map(s => s.trim()),
            validity: formData.validity || null
          },
          experience: {
            totalYears: formData.totalYears,
            previousWorkplaces: formData.previousWorkplaces,
            clientTypes: formData.clientTypes
          },
          skills: formData.skills.split(',').map(s => s.trim()),
          workPreferences: {
            type: formData.workType,
            timings: formData.timings,
            expectedSalary: formData.expectedSalary,
            perSessionCharge: formData.perSessionCharge
          },
          documents: {
            resume: formData.resume,
            bankDetails: formData.bankDetails
          }
        },
        // Legacy fields for backward compatibility or simple display
        specialization: formData.specializations // taking the whole string 
      };

      await api.post('/admin/trainers', payload);
      toast.success('Trainer Added Successfully');
      setShowAddModal(false);
      fetchTrainers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  if (loading) return <div className="h-screen bg-white dark:bg-black flex items-center justify-center text-red-600 font-black italic uppercase tracking-widest">Loading Staff Data...</div>;

  return (
    <div className="p-8 bg-gray-50 dark:bg-black min-h-screen text-gray-900 dark:text-white transition-colors duration-300">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white">Trainer <span className="text-red-600">Staff</span></h1>
          <p className="text-gray-500 dark:text-zinc-500 font-medium text-sm">Manage your elite coaching team.</p>
        </div>
        <button onClick={handleOpenModal} className="flex items-center gap-3 p-4 bg-[#E50914] rounded-2xl hover:bg-red-700 transition shadow-lg shadow-red-900/20 text-white">
          <FaUserPlus />
          <span className="font-bold uppercase text-xs tracking-widest">Add Trainer</span>
        </button>
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.length > 0 ? (
          trainers.map((t) => (
            <div key={t._id} className="bg-white dark:bg-[#121212] p-6 rounded-[2rem] border border-gray-200 dark:border-zinc-800 relative group hover:border-gray-300 dark:hover:border-zinc-600 transition shadow-xl dark:shadow-none">
              {/* Trainer Card Content (Same as before but styled) */}
              <div className="absolute top-6 right-6">
                <span className="text-[10px] font-black text-[#E50914] bg-red-100 dark:bg-red-900/10 px-2 py-1 rounded border border-red-200 dark:border-red-900/20">
                  {t.memberId}
                </span>
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="h-14 w-14 rounded-2xl bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-xl font-black text-red-600 dark:text-white border border-gray-200 dark:border-zinc-800 uppercase">
                  {t.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold uppercase tracking-tight text-lg text-gray-900 dark:text-white">{t.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-zinc-500 font-medium truncate max-w-[150px]">
                    {t.trainerDetails?.qualifications?.specializations?.[0] || t.specialization || 'General Trainer'}
                  </p>
                </div>
              </div>
              <div className="space-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-zinc-800/50">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600 dark:text-zinc-600 font-bold uppercase">Email</span>
                  <span className="text-gray-400 dark:text-zinc-400">{t.email}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600 dark:text-zinc-600 font-bold uppercase">Phone</span>
                  <span className="text-gray-400 dark:text-zinc-400">{t.phone || 'N/A'}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center text-gray-400 dark:text-zinc-600 py-20 font-mono text-sm uppercase">
            No trainers found. Click "Add Trainer" to recruit.
          </div>
        )}
      </div>

      {/* MULTI-STEP WIZARD MODAL */}
      {showAddModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#0f0f0f] w-full max-w-4xl rounded-[3rem] border border-gray-200 dark:border-zinc-800 p-8 md:p-12 shadow-2xl overflow-hidden flex flex-col h-[90vh]">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-gray-900 dark:text-white italic uppercase tracking-tighter flex items-center gap-3">
                <FaIdCard className="text-red-600" /> Staff Recruit Form
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-white transition"><FaTimes size={24} /></button>
            </div>

            {/* STEPPER */}
            <div className="flex items-center justify-between mb-8 px-4 relative">
              {[1, 2, 3, 4].map(step => (
                <div key={step} className={`z-10 flex flex-col items-center gap-2 ${step <= currentStep ? 'text-red-600' : 'text-gray-300 dark:text-zinc-800'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all ${step <= currentStep ? 'bg-red-600 text-white border-red-600' : 'bg-transparent border-gray-300 dark:border-zinc-800'}`}>
                    {step < currentStep ? <FaCheckCircle /> : step}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">
                    {step === 1 && 'Identity'}
                    {step === 2 && 'Quals'}
                    {step === 3 && 'Work'}
                    {step === 4 && 'Legal'}
                  </span>
                </div>
              ))}
              <div className="absolute top-5 left-0 w-full h-1 bg-gray-100 dark:bg-zinc-800 -z-0">
                <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${(currentStep - 1) * 33}%` }}></div>
              </div>
            </div>

            {/* FORM CONTENT */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-2">
              <form id="trainerForm" onSubmit={handleSubmit} className="space-y-6">

                {/* STEP 1: PERSONAL & IDENTITY */}
                {currentStep === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2">1. Personal Details</div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Full Name *</label>
                      <input required name="name" value={formData.name} onChange={handleChange} className="input-field" placeholder="Trainer Name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Email Address *</label>
                      <input required type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Phone Number *</label>
                      <input required name="phone" value={formData.phone} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Gender</label>
                      <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Date of Birth *</label>
                      <input required type="date" name="dob" value={formData.dob} onChange={handleDobChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Age</label>
                      <input readOnly value={formData.age} className="input-field bg-gray-100 dark:bg-zinc-900 cursor-not-allowed" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Address</label>
                      <textarea name="address" value={formData.address} onChange={handleChange} className="input-field h-20 resize-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">ID Proof (Aadhaar/PAN)</label>
                      <input name="idProof" value={formData.idProof} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2"><FaLock size={10} /> Password</label>
                      <input required type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" />
                    </div>
                  </div>
                )}

                {/* STEP 2: QUALIFICATIONS */}
                {currentStep === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaGraduationCap className="inline mr-2" /> 2. Qualifications & Skills</div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Highest Education</label>
                      <input name="highestEducation" value={formData.highestEducation} onChange={handleChange} className="input-field" placeholder="e.g. B.Sc Sports Science" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Certifications (comma separated)</label>
                      <textarea name="certifications" value={formData.certifications} onChange={handleChange} className="input-field h-20" placeholder="ACE, ISSA, NSCA..." />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Specializations (comma separated)</label>
                      <textarea name="specializations" value={formData.specializations} onChange={handleChange} className="input-field h-20" placeholder="Weight Loss, CrossFit..." />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Cert Validity</label>
                      <input type="date" name="validity" value={formData.validity} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Key Skills (comma separated)</label>
                      <input name="skills" value={formData.skills} onChange={handleChange} className="input-field" placeholder="CPR, First Aid, Diet Planning..." />
                    </div>
                  </div>
                )}

                {/* STEP 3: EXPERIENCE & WORK */}
                {currentStep === 3 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaBriefcase className="inline mr-2" /> 3. Work Experience</div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Total Experience (Years)</label>
                      <input type="number" name="totalYears" value={formData.totalYears} onChange={handleChange} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Work Type</label>
                      <select name="workType" value={formData.workType} onChange={handleChange} className="input-field">
                        <option>Full-time</option><option>Part-time</option>
                      </select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Previous Workplaces</label>
                      <input name="previousWorkplaces" value={formData.previousWorkplaces} onChange={handleChange} className="input-field" />
                    </div>

                    <div className="md:col-span-2 text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2 mt-4"><FaMoneyBillWave className="inline mr-2" /> Work Preferences</div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Available Timings</label>
                      <select name="timings" value={formData.timings} onChange={handleChange} className="input-field">
                        <option>Morning</option><option>Evening</option><option>Both</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Expected Salary</label>
                      <input type="number" name="expectedSalary" value={formData.expectedSalary} onChange={handleChange} className="input-field" />
                    </div>
                  </div>
                )}

                {/* STEP 4: LEGAL & DOCS */}
                {currentStep === 4 && (
                  <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="text-xs font-black uppercase text-red-600 tracking-widest border-b border-gray-200 dark:border-zinc-800 pb-2 mb-2"><FaFileAlt className="inline mr-2" /> 4. Agreements & Docs</div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Resume Link</label>
                        <input name="resume" value={formData.resume} onChange={handleChange} className="input-field" placeholder="Google Drive / LinkedIn URL" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Bank Details</label>
                        <input name="bankDetails" value={formData.bankDetails} onChange={handleChange} className="input-field" placeholder="Account No, IFSC" />
                      </div>
                    </div>

                    <div className="p-6 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 text-xs text-gray-600 dark:text-gray-400 leading-relaxed mt-4">
                      <p className="font-bold mb-2 text-black dark:text-white">CODE OF CONDUCT</p>
                      <ul className="list-disc pl-4 space-y-1 mb-4">
                        <li>Trainers must maintain professionalism and punctuality.</li>
                        <li>Confidentiality of client data must be strictly observed.</li>
                        <li>Any form of harassment or misconduct will lead to immediate termination.</li>
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-zinc-800 rounded-xl">
                        <input type="checkbox" name="codeOfConduct" checked={formData.codeOfConduct} onChange={handleChange} className="mt-1 w-5 h-5 accent-red-600" required />
                        <label className="text-xs text-gray-700 dark:text-gray-300">I agree to the Code of Conduct.</label>
                      </div>
                      <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-zinc-800 rounded-xl">
                        <input type="checkbox" name="confidentiality" checked={formData.confidentiality} onChange={handleChange} className="mt-1 w-5 h-5 accent-red-600" required />
                        <label className="text-xs text-gray-700 dark:text-gray-300">I agree to the Confidentiality Policy.</label>
                      </div>
                      <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-zinc-800 rounded-xl">
                        <input type="checkbox" name="medicalFit" checked={formData.medicalFit} onChange={handleChange} className="mt-1 w-5 h-5 accent-red-600" required />
                        <label className="text-xs text-gray-700 dark:text-gray-300">I declare that I am medically fit to train clients.</label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mt-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-widest">Trainer Signature</label>
                        <input required name="trainerSignature" value={formData.trainerSignature} onChange={handleChange} className="input-field font-script text-xl" placeholder="Sign here..." />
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
                <button onClick={nextStep} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                  Next Step <FaArrowRight />
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-xl font-black uppercase text-xs shadow-xl transition">
                  Finalize Recruit <FaCheckCircle />
                </button>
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

export default Trainers;