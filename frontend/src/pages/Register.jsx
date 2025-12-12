import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userAPI } from '../services/api';
import { motion } from 'framer-motion';
import { UserPlus, ArrowRight, Upload } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    username: '',
    password: '',
    avatar: null,
    coverImage: null,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Previews for file inputs
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (name === 'avatar') setAvatarPreview(ev.target.result);
        if (name === 'coverImage') setCoverPreview(ev.target.result);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await userAPI.register(formData);
      if (response.data.success) {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden w-full max-w-5xl flex flex-col md:flex-row border border-gray-100 dark:border-gray-700"
      >
        {/* Left Side: Branding */}
        <div className="md:w-5/12 bg-indigo-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
             <h2 className="text-3xl font-bold mb-4">Join Nulltube</h2>
             <p className="text-indigo-100 text-lg">
               Start your journey as a creator today.
             </p>
          </div>
          
          <div className="relative z-10 mt-12 space-y-6">
            <FeatureRow icon="🚀" text="Unlimited Uploads" />
            <FeatureRow icon="🎨" text="Customizable Profile" />
            <FeatureRow icon="🤝" text="Growing Community" />
          </div>

          <div className="relative z-10 mt-12">
            <p className="text-sm text-indigo-200">Already a member?</p>
             <Link to="/login" className="inline-block mt-2 font-bold hover:text-indigo-100 underline decoration-2 underline-offset-4">
               Sign in here
             </Link>
          </div>

          {/* Abstract blobs */}
          <div className="absolute top-[-20%] right-[-20%] w-[80%] h-[80%] bg-violet-500/30 rounded-full blur-3xl" />
          <div className="absolute bottom-[-20%] left-[-20%] w-[80%] h-[80%] bg-fuchsia-500/30 rounded-full blur-3xl" />
        </div>

        {/* Right Side: Form */}
        <div className="md:w-7/12 p-8 md:p-12 max-h-[85vh] overflow-y-auto custom-scrollbar">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h3>
          </div>
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 px-4 py-3 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputGroup label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} placeholder="John Doe" required />
              <InputGroup label="Username" name="username" value={formData.username} onChange={handleChange} placeholder="johndoe" required />
            </div>

            <InputGroup label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required />
            
            <InputGroup label="Password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" required />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               {/* Avatar Upload */}
               <div>
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Avatar</label>
                 <div className="relative group cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4 hover:border-indigo-500 transition-colors text-center bg-gray-50 dark:bg-gray-900/50">
                   <input type="file" name="avatar" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required />
                   {avatarPreview ? (
                     <img src={avatarPreview} alt="Avatar" className="w-16 h-16 rounded-full object-cover mx-auto" />
                   ) : (
                     <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
                       <UserPlus size={24} />
                     </div>
                   )}
                   <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Click to upload avatar</p>
                 </div>
               </div>

               {/* Cover Image Upload */}
               <div>
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cover Image</label>
                 <div className="relative group cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4 hover:border-indigo-500 transition-colors text-center bg-gray-50 dark:bg-gray-900/50">
                   <input type="file" name="coverImage" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                   {coverPreview ? (
                     <img src={coverPreview} alt="Cover" className="w-full h-16 rounded-lg object-cover mx-auto" />
                   ) : (
                     <div className="w-full h-16 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto text-gray-400">
                       <Upload size={24} />
                     </div>
                   )}
                   <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Click to upload cover</p>
                 </div>
               </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

const InputGroup = ({ label, type = "text", ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
    <input
      type={type}
      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
      {...props}
    />
  </div>
);

const FeatureRow = ({ icon, text }) => (
  <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
    <span className="text-xl">{icon}</span>
    <span className="font-medium text-indigo-50">{text}</span>
  </div>
);

export default Register;
