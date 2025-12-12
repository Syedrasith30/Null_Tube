import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, videoAPI, subscriptionAPI } from '../services/api';
// lucide-react imports
import { 
  Camera, Upload, Settings, Edit3, Trash2, 
  Eye, EyeOff, Film, List, Grid, LogOut, Plus 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
  const navigate = useNavigate();
  // Auth & User State
  const [user, setUser] = useState(null);
  const [subscribers, setSubscribers] = useState(0);
  
  // Data State
  const [videos, setVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [allVideos, setAllVideos] = useState([]);

  // UI State
  const [activeTab, setActiveTab] = useState('videos'); // 'videos', 'playlists', 'about'
  const [activeModal, setActiveModal] = useState(null); // 'publish', 'update', 'editProfile', 'getAllVideos'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Forms
  const [publishForm, setPublishForm] = useState({
    title: '',
    description: '',
    videoFile: null,
    thumbnail: null,
  });

  const [updateForm, setUpdateForm] = useState({
    title: '',
    description: '',
    thumbnail: null,
  });

  const [selectedVideo, setSelectedVideo] = useState(null);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
  });

  useEffect(() => {
    loadUserProfile();
    handleGetMyVideos();
    handleGetMyPlaylists();
  }, []);

  const loadUserProfile = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
          setUser(userData);
          setProfileForm({
              fullName: userData.fullName || '',
              email: userData.email || '',
          });
          
          if (userData._id) {
            try {
                const response = await subscriptionAPI.getChannelSubscribers(userData._id);
                setSubscribers(response.data.data?.length || 0);
            } catch (e) { console.warn("Failed to load subs", e); }
          }
      }
    } catch (err) {
      setError('Failed to load profile');
    }
  };

  const handleGetMyVideos = async () => {
    try {
      const response = await videoAPI.getMyVideos({ page: 1, limit: 100 });
      setVideos(response.data.data?.docs || response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGetMyPlaylists = async () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData?._id) return;
    try {
        const response = await import('../services/api').then(m => m.playlistAPI.getUserPlaylists(userData._id));
        setPlaylists(response.data.data || []);
    } catch (err) {
        console.warn("Failed to load playlists", err);
    }
  };

  const handleGetAllVideos = async () => {
    setLoading(true);
    setActiveModal('getAllVideos');
    try {
      const response = await videoAPI.getAllVideos({ page: 1, limit: 100, sortBy: 'createdAt', sortType: 'desc' });
      setAllVideos(response.data.data?.docs || response.data.data || []);
    } catch (err) {
      setError('Failed to fetch all videos');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setPublishForm((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setPublishForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePublishVideo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await videoAPI.publishVideo(publishForm);
      if (response.data.success) {
        setSuccess('Video published successfully!');
        setPublishForm({ title: '', description: '', videoFile: null, thumbnail: null });
        setActiveModal(null);
        handleGetMyVideos();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish video');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setUpdateForm((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setUpdateForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();
    if (!selectedVideo) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await videoAPI.updateVideo(selectedVideo._id, updateForm);
      if (response.data.success) {
        setSuccess('Video updated successfully!');
        setSelectedVideo(response.data.data);
        setActiveModal(null);
        handleGetMyVideos();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update video');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError(''); 
      setSuccess('');
      
      try {
          const response = await userAPI.updateAccount(profileForm);
          if (response.data.success) {
              setSuccess("Profile updated successfully");
              setUser(prev => ({ ...prev, ...profileForm }));
              localStorage.setItem('user', JSON.stringify({ ...user, ...profileForm }));
              setActiveModal(null);
          }
      } catch (err) {
          setError(err.response?.data?.message || "Failed to update profile");
      } finally {
          setLoading(false);
      }
  };

  const handleTogglePublish = async (id) => {
    try {
      const response = await videoAPI.togglePublishStatus(id);
      if (response.data.success) {
        handleGetMyVideos();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    try {
      await videoAPI.deleteVideo(id);
      handleGetMyVideos();
    } catch (err) {
      alert('Failed to delete video');
    }
  };

  const handleLogout = async () => {
     try {
       await userAPI.logout();
     } catch (err) { 
        console.error("Logout backend failed", err);
     }
     localStorage.clear();
     navigate('/login');
  };

  if (!user) {
    return <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white pb-20">
      
      {/* Banner Area */}
      <div className="h-48 md:h-64 relative bg-gray-200 dark:bg-gray-800 overflow-hidden group">
         {user.coverImage ? (
             <img src={user.coverImage} alt="Cover" className="w-full h-full object-cover" />
         ) : (
             <div className="w-full h-full bg-linear-to-r from-indigo-500 to-purple-600" />
         )}
         <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         {/* Profile Header Info */}
         <div className="relative -mt-16 mb-8 flex flex-col md:flex-row items-end md:items-center gap-6">
            <div className="relative">
               <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-950 overflow-hidden bg-gray-100 dark:bg-gray-800 shadow-xl">
                  {user.avatar ? (
                      <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-400">
                          {user.username?.[0]?.toUpperCase()}
                      </div>
                  )}
               </div>
               <button className="absolute bottom-2 right-2 p-2 bg-gray-900/80 text-white rounded-full hover:bg-black transition-colors" title="Change Avatar">
                  <Camera size={16} />
               </button>
            </div>
            
            <div className="flex-1 pb-2">
               <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{user.fullName}</h1>
               <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400 text-sm">
                  <span>@{user.username}</span>
                  <span>•</span>
                  <span>{subscribers} subscribers</span>
                  <span>•</span>
                  <span>{videos.length} videos</span>
               </div>
            </div>

            <div className="pb-2 flex gap-3">
               <button 
                  onClick={() => setActiveModal('publish')}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20"
               >
                  <Plus size={18} />
                  <span>Create</span>
               </button>
               <button 
                  onClick={handleLogout}
                  className="p-2.5 text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition rounded-full"
                  title="Logout"
               >
                  <LogOut size={20} />
               </button>
            </div>
         </div>

         {/* Navigation Tabs */}
         <div className="flex items-center gap-8 border-b border-gray-200 dark:border-gray-800 mb-8 overflow-x-auto">
             <TabButton active={activeTab === 'videos'} onClick={() => setActiveTab('videos')} icon={<Film size={18} />} label="Videos" />
             <TabButton active={activeTab === 'playlists'} onClick={() => { setActiveTab('playlists'); handleGetMyPlaylists(); }} icon={<List size={18} />} label="Playlists" />
             <TabButton active={activeTab === 'about'} onClick={() => setActiveTab('about')} icon={<Settings size={18} />} label="About" />
         </div>

         {/* Content Area */}
         <div className="min-h-[400px]">
            {activeTab === 'videos' && (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <div 
                    onClick={() => setActiveModal('publish')}
                    className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center p-6 text-gray-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors cursor-pointer min-h-[280px]"
                  >
                     <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                        <Upload size={24} />
                     </div>
                     <span className="font-medium">Upload Video</span>
                  </div>

                  <div 
                    onClick={handleGetAllVideos}
                    className="border-2 border-dashed border-indigo-300 dark:border-indigo-800/50 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl flex flex-col items-center justify-center p-6 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:scale-[1.02] transition-all cursor-pointer min-h-[280px]"
                  >
                     <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-3 shadow-sm">
                        <Film size={24} />
                     </div>
                     <span className="font-bold text-lg">Get All Videos</span>
                     <span className="text-xs text-center mt-2 opacity-70 max-w-[150px]">Fetch all community videos from database</span>
                  </div>

                 {videos.map((video) => (
                    <div key={video._id} className="group bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-800">
                       <div className="relative aspect-video bg-gray-200 dark:bg-gray-800">
                          <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                             <button 
                                onClick={() => navigate(`/watch/${video._id}`)}
                                className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition"
                             >
                                <Eye size={18} />
                             </button>
                             <button 
                                onClick={() => { setSelectedVideo(video); setUpdateForm({ title: video.title, description: video.description }); setActiveModal('update'); }}
                                className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-blue-500 transition"
                             >
                                <Edit3 size={18} />
                             </button>
                             <button
                                onClick={() => handleDeleteVideo(video._id)}
                                className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-red-500 transition"
                             >
                                <Trash2 size={18} />
                             </button>
                          </div>
                          
                          <div className="absolute top-2 right-2">
                             {video.isPublished ? (
                                <span className="px-2 py-1 text-xs font-bold bg-green-500/80 text-white rounded backdrop-blur-sm">Published</span>
                             ) : (
                                <span className="px-2 py-1 text-xs font-bold bg-yellow-500/80 text-white rounded backdrop-blur-sm">Private</span>
                             )}
                          </div>
                       </div>
                       
                       <div className="p-4">
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 line-clamp-1 mb-1">{video.title}</h3>
                          <div className="flex justify-between items-center text-xs text-gray-500">
                             <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                             <button 
                               onClick={() => handleTogglePublish(video._id)}
                               className="hover:text-indigo-500"
                             >
                               {video.isPublished ? "Make Private" : "Publish"}
                             </button>
                          </div>
                       </div>
                    </div>
                 ))}
               </div>
            )}
            
            {activeTab === 'playlists' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <div 
                        onClick={async () => {
                            const name = prompt("Enter playlist name");
                            if (name) {
                                try {
                                    await import('../services/api').then(m => m.playlistAPI.createPlaylist(name, "User created playlist"));
                                    handleGetMyPlaylists();
                                } catch(e) { alert("Failed to create playlist"); }
                            }
                        }}
                        className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center p-6 text-gray-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors cursor-pointer min-h-[200px]"
                    >
                        <Plus size={32} />
                        <span className="font-medium mt-2">New Playlist</span>
                    </div>
                    {playlists.length === 0 && (
                        <div className="col-span-full text-center py-20 text-gray-500">
                            <p>No playlists found. Create one!</p>
                        </div>
                    )}
                    {playlists.map(pl => (
                        <div 
                            key={pl._id} 
                            onClick={() => navigate(`/playlist/${pl._id}`)}
                            className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 p-4 cursor-pointer hover:shadow-md transition-all"
                        >
                            <div className="aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg mb-4 flex items-center justify-center text-gray-400">
                                {pl.videos?.[0]?.thumbnail ? (
                                    <img src={pl.videos[0].thumbnail} alt={pl.name} className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                    <List size={32} />
                                )}
                            </div>
                            <h3 className="font-bold text-lg mb-1">{pl.name}</h3>
                            <p className="text-sm text-gray-500">{pl.videos?.length || 0} videos</p>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'about' && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-100 dark:border-gray-800">
                    <div className="flex justify-between items-start mb-6">
                        <h2 className="text-2xl font-bold">Channel Details</h2>
                        <button 
                            onClick={() => setActiveModal('editProfile')}
                            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition font-medium flex items-center gap-2"
                        >
                            <Edit3 size={16} /> Edit Profile
                        </button>
                    </div>
                    <div className="space-y-4 max-w-2xl text-gray-700 dark:text-gray-300">
                        <div>
                            <span className="block text-sm font-semibold text-gray-500 dark:text-gray-500">Full Name</span>
                            <p className="text-lg">{user.fullName}</p>
                        </div>
                        <div>
                            <span className="block text-sm font-semibold text-gray-500 dark:text-gray-500">Username</span>
                            <p className="text-lg">@{user.username}</p>
                        </div>
                        <div>
                            <span className="block text-sm font-semibold text-gray-500 dark:text-gray-500">Email</span>
                            <p className="text-lg">{user.email}</p>
                        </div>
                        <div>
                             <span className="block text-sm font-semibold text-gray-500 dark:text-gray-500">Joined</span>
                             <p className="text-lg">{new Date(user.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>
            )}
         </div>
      </div>

      {/* Modals using generic container */}
      <AnimatePresence>
        {(activeModal === 'publish' || activeModal === 'update' || activeModal === 'editProfile' || activeModal === 'getAllVideos') && (
            <Modal             
                onClose={() => setActiveModal(null)} 
                maxWidth={activeModal === 'getAllVideos' ? 'max-w-6xl' : 'max-w-lg'}
                title={
                    activeModal === 'publish' ? "Publish New Video" : 
                    activeModal === 'update' ? "Update Video" : 
                    activeModal === 'getAllVideos' ? "Community Videos" :
                    "Edit Profile"
                }
            >
                {activeModal === 'publish' && (
                  <form onSubmit={handlePublishVideo} className="space-y-4">
                     <Input label="Title" name="title" value={publishForm.title} onChange={handlePublishChange} required />
                     <TextArea label="Description" name="description" value={publishForm.description} onChange={handlePublishChange} required />
                     <FileInput label="Video File" name="videoFile" accept="video/*" onChange={handlePublishChange} required />
                     <FileInput label="Thumbnail" name="thumbnail" accept="image/*" onChange={handlePublishChange} required />
                     
                     <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                        <button type="submit" disabled={loading} className="px-6 py-2 bg-indigo-600 text-white rounded-lg">
                           {loading ? 'Uploading...' : 'Publish'}
                        </button>
                     </div>
                  </form>
                )}
                
                {activeModal === 'update' && (
                   <form onSubmit={handleUpdateVideo} className="space-y-4">
                      <Input label="Title" name="title" value={updateForm.title} onChange={handleUpdateChange} />
                      <TextArea label="Description" name="description" value={updateForm.description} onChange={handleUpdateChange} />
                      <FileInput label="New Thumbnail (Optional)" name="thumbnail" accept="image/*" onChange={handleUpdateChange} />
                      
                      <div className="flex justify-end gap-3 mt-6">
                         <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                         <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
                            {loading ? 'Saving...' : 'Save Changes'}
                         </button>
                      </div>
                   </form>
                )}

                {activeModal === 'editProfile' && (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                        <Input 
                            label="Full Name" 
                            value={profileForm.fullName} 
                            onChange={(e) => setProfileForm(p => ({ ...p, fullName: e.target.value }))} 
                            required 
                        />
                        <Input 
                            label="Email" 
                            type="email"
                            value={profileForm.email} 
                            onChange={(e) => setProfileForm(p => ({ ...p, email: e.target.value }))} 
                            required 
                        />
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-800 dark:text-yellow-200 text-sm rounded-lg">
                            Note: Profile picture updates are not yet supported in this quick edit mode.
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                            <button type="submit" disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded-lg">
                               {loading ? 'Updating...' : 'Save Profile'}
                            </button>
                         </div>
                    </form>
                )}

                {activeModal === 'getAllVideos' && (
                    <div className="space-y-6">
                        {loading ? (
                            <div className="flex justify-center py-20">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {allVideos.map((video) => (
                                    <div key={video._id} className="group bg-white dark:bg-black rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-800">
                                        <div className="relative aspect-video bg-gray-200 dark:bg-gray-800">
                                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button 
                                                    onClick={() => navigate(`/watch/${video._id}`)}
                                                    className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition transform hover:scale-110"
                                                >
                                                    <Eye size={24} />
                                                </button>
                                            </div>
                                            <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white text-[10px] rounded">
                                                {String(Math.floor(video.duration / 60)).padStart(2, '0')}:{String(Math.floor(video.duration % 60)).padStart(2, '0')}
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 line-clamp-2 mb-1 leading-snug">{video.title}</h3>
                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden">
                                                    {video.owner?.avatar ? <img src={video.owner.avatar} className="w-full h-full object-cover" /> : null}
                                                </div>
                                                <span className="truncate max-w-[100px]">{video.owner?.username}</span>
                                                <span>•</span>
                                                <span>{video.views} views</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {allVideos.length === 0 && (
                                     <div className="col-span-full text-center py-10 text-gray-500">
                                        No videos found in the community.
                                     </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        )}
      </AnimatePresence>

      
      {/* Toast/Notification area */}
      <AnimatePresence>
         {(error || success) && (
             <motion.div 
               initial={{ opacity: 0, y: 50 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 50 }}
               className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-xl border ${
                   error ? 'bg-red-100 border-red-200 text-red-600' : 'bg-green-100 border-green-200 text-green-600'
               }`}
             >
                {error || success}
             </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
};

// Sub-components
const TabButton = ({ active, onClick, icon, label }) => (
  <button
     onClick={onClick}
     className={`flex items-center gap-2 pb-4 border-b-2 transition-colors whitespace-nowrap ${
         active 
           ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' 
           : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
     }`}
  >
     {icon}
     <span className="font-medium">{label}</span>
  </button>
);

const Modal = ({ title, children, onClose, maxWidth = "max-w-lg" }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
     <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className={`bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden border border-gray-100 dark:border-gray-800 flex flex-col max-h-[90vh]`}
     >
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center flex-shrink-0">
           <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
           <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              <Settings className="rotate-45" size={20} />
           </button>
        </div>
        <div className="p-6 overflow-y-auto">
           {children}
        </div>
     </motion.div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div>
     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
     <input {...props} className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition" />
  </div>
);

const TextArea = ({ label, ...props }) => (
  <div>
     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
     <textarea rows={3} {...props} className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition" />
  </div>
);

const FileInput = ({ label, ...props }) => (
  <div>
     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
     <input type="file" {...props} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-900/30 dark:file:text-indigo-300" />
  </div>
);

export default Profile;
