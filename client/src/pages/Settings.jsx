import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaCamera, FaSave, FaLock, FaUserEdit, FaWeight, FaRulerVertical, FaBirthdayCake } from 'react-icons/fa';

const Settings = () => {
  const { user, updateUser, loading } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    height: user?.height || '',
    weight: user?.weight || '',
    bloodGroup: user?.bloodGroup || '',
    dob: user?.dob ? user.dob.split('T')[0] : '',
    age: user?.age || '',
    password: '',
    confirmPassword: ''
  });

  const [photo, setPhoto] = useState(user?.photo || null);
  const [photoPreview, setPhotoPreview] = useState(user?.photo || null);
  const [activeTab, setActiveTab] = useState('profile');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return toast.error("File is too large. Max 5MB.");
      }
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare base data
    let dataToSend = {
      name: formData.name,
      height: formData.height,
      weight: formData.weight,
      dob: formData.dob,
      bloodGroup: formData.bloodGroup,
      age: formData.age
    };

    if (formData.password) {
      if (formData.password !== formData.confirmPassword) {
        return toast.error("Passwords do not match");
      }
      dataToSend.password = formData.password;
    }

    // CRITICAL: Attach the photo string
    if (photoPreview && photoPreview !== user.photo) {
      dataToSend.photo = photoPreview;
    }

    const result = await updateUser(dataToSend);
    if (result.success) {
      toast.success("Profile updated successfully!");
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    }
  };

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-10 font-sans transition-colors duration-300">
      <div className="max-w-4xl mx-auto animate-fade-in">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-8 flex items-center gap-3 uppercase tracking-tighter italic">
          <FaUserEdit className="text-red-600" /> Account Settings
        </h1>

        <div className="bg-white dark:bg-[#121212] rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-2xl dark:shadow-none overflow-hidden transition-colors duration-300">

          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50">
            <button
              type="button"
              className={`flex-1 py-5 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'profile' ? 'text-red-600 border-b-2 border-red-600 bg-gray-100 dark:bg-black/20' : 'text-gray-500 dark:text-zinc-500 hover:text-gray-900 dark:hover:text-white'}`}
              onClick={() => setActiveTab('profile')}
            >
              <FaUserEdit /> Edit Profile
            </button>
            <button
              type="button"
              className={`flex-1 py-5 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'security' ? 'text-red-600 border-b-2 border-red-600 bg-gray-100 dark:bg-black/20' : 'text-gray-500 dark:text-zinc-500 hover:text-gray-900 dark:hover:text-white'}`}
              onClick={() => setActiveTab('security')}
            >
              <FaLock /> Security
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12">

            {/* --- PROFILE TAB --- */}
            {activeTab === 'profile' && (
              <div className="space-y-10 animate-fade-in">
                {/* Photo Upload */}
                <div className="flex flex-col items-center">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full border-4 border-gray-200 dark:border-zinc-800 overflow-hidden shadow-2xl bg-gray-100 dark:bg-black">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full text-gray-400 dark:text-zinc-700 flex items-center justify-center text-4xl font-black">
                          {initials}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="absolute bottom-0 right-0 bg-red-600 text-white p-3 rounded-full hover:bg-red-700 transition shadow-lg group-hover:scale-110 border-4 border-white dark:border-zinc-900"
                    >
                      <FaCamera size={14} />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                  </div>
                </div>

                {/* General Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Full Name</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Email (Read Only)</label>
                    <input
                      type="email"
                      className="w-full bg-gray-100 dark:bg-zinc-800/30 border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-500 dark:text-zinc-500 text-sm outline-none cursor-not-allowed"
                      value={user?.email || ''}
                      disabled
                    />
                  </div>
                </div>

                {/* --- PHYSICAL METRICS SECTION --- */}
                <div className="pt-6 border-t border-gray-200 dark:border-zinc-800">
                  <h3 className="text-xs font-black text-red-600 uppercase tracking-[0.2em] mb-6">Physical Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Age</label>
                      <input
                        type="number"
                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Height (cm)</label>
                      <div className="relative">
                        <FaRulerVertical className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-600" />
                        <input
                          type="number"
                          className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 pl-12 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                          value={formData.height}
                          onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Weight (kg)</label>
                      <div className="relative">
                        <FaWeight className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-600" />
                        <input
                          type="number"
                          className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 pl-12 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                          value={formData.weight}
                          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Blood Group</label>
                      <input
                        type="text"
                        placeholder="e.g. O+"
                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 uppercase transition"
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Date of Birth</label>
                      <div className="relative">
                        <FaBirthdayCake className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-600" />
                        <input
                          type="date"
                          className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 pl-12 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                          value={formData.dob}
                          onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- SECURITY TAB --- */}
            {activeTab === 'security' && (
              <div className="space-y-8 animate-fade-in max-w-lg mx-auto py-10">
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase italic">Update Password</h3>
                  <p className="text-gray-500 dark:text-zinc-500 text-xs">Ensure your account stays secure with a strong password.</p>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">New Password</label>
                    <input
                      type="password"
                      className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest ml-1">Confirm New Password</label>
                    <input
                      type="password"
                      className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 text-gray-900 dark:text-white text-sm outline-none focus:border-red-600 transition"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-12 flex justify-end gap-4 border-t border-gray-200 dark:border-zinc-800 pt-8">
              <button
                type="submit"
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs transition-all flex items-center gap-2 shadow-xl shadow-red-600/20 disabled:bg-gray-200 dark:disabled:bg-zinc-800 disabled:text-gray-400 dark:disabled:text-zinc-600"
              >
                <FaSave /> {loading ? 'Processing...' : 'Save Changes'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;