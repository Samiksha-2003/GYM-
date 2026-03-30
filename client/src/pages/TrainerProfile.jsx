import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FaArrowLeft, FaEnvelope, FaCertificate, FaDumbbell } from 'react-icons/fa';

const TrainerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrainer = async () => {
      try {
        const res = await api.get(`/trainers/${id}`);
        setTrainer(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load trainer', err);
        setLoading(false);
      }
    };
    fetchTrainer();
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-black text-red-600 font-black animate-pulse uppercase tracking-widest">Loading Profile...</div>;
  if (!trainer) return <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-black text-gray-400 dark:text-zinc-600 font-bold">Trainer not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-6 md:p-12 transition-colors duration-300">
      <button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-gray-500 dark:text-zinc-500 hover:text-red-600 transition font-bold uppercase text-xs tracking-widest">
        <FaArrowLeft /> Back to Staff
      </button>

      <div className="bg-white dark:bg-[#121212] rounded-[3rem] p-8 md:p-12 border border-gray-200 dark:border-zinc-800 shadow-2xl dark:shadow-none max-w-4xl mx-auto flex flex-col md:flex-row gap-12 items-start">
        {/* Avatar */}
        <div className="relative">
          {trainer.avatar ? (
            <img src={trainer.avatar} className="w-48 h-48 rounded-[2rem] object-cover border-2 border-gray-100 dark:border-zinc-800 shadow-xl" alt={trainer.name} />
          ) : (
            <div className="w-48 h-48 rounded-[2rem] bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-4xl font-black text-red-600 border border-gray-200 dark:border-zinc-800 shadow-xl">
              {trainer.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="absolute -bottom-4 -right-4 bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg">
            {trainer.role || 'TRAINER'}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 space-y-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white leading-none mb-2">{trainer.name}</h1>
            <p className="text-gray-500 dark:text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-2">
              <FaDumbbell className="text-red-600" /> {trainer.specialization || 'Fitness Expert'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-100 dark:border-zinc-900">
              <span className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-600 tracking-widest block mb-1">Contact Email</span>
              <div className="flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-zinc-300">
                <FaEnvelope className="text-gray-400 dark:text-zinc-600" /> {trainer.email}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-100 dark:border-zinc-900">
              <span className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-600 tracking-widest block mb-1">Details</span>
              <div className="flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-zinc-300">
                {trainer.gender || 'N/A'}, {trainer.age ? `${trainer.age} Years` : 'N/A'}
              </div>
            </div>
          </div>

          {(trainer.certificateUrl || trainer.idProof) && (
            <div className="bg-gray-50 dark:bg-black p-6 rounded-2xl border border-gray-100 dark:border-zinc-900">
              <h3 className="text-xs font-black uppercase text-gray-900 dark:text-white tracking-widest mb-4 flex items-center gap-2">
                <FaCertificate className="text-red-600" /> Qualifications & Proof
              </h3>
              <div className="space-y-3">
                {trainer.certificateUrl && <p className="text-xs text-gray-600 dark:text-zinc-400 truncate">Cert: {trainer.certificateUrl}</p>}
                {trainer.idProof && <p className="text-xs text-gray-600 dark:text-zinc-400 truncate">ID: {trainer.idProof}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainerProfile;
