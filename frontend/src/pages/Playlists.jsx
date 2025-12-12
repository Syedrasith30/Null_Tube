import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { playlistAPI, videoAPI } from '../services/api';
import { Plus, Play, MoreVertical, Trash2, Edit2, X, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Playlists = () => {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // 'create', 'update', 'view'
  
  const [createForm, setCreateForm] = useState({ name: '', description: '' });
  const [updateForm, setUpdateForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [allVideos, setAllVideos] = useState([]);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadPlaylists();
    loadAllVideos();
  }, []);

  const loadPlaylists = async () => {
    try {
      const response = await playlistAPI.getUserPlaylists(user._id);
      setPlaylists(response.data.data || []);
    } catch (err) {
      setError('Failed to load playlists');
    }
  };

  const loadAllVideos = async () => {
    try {
      const response = await videoAPI.getAllVideos({ limit: 100 });
      setAllVideos(response.data.data?.docs || response.data.data || []);
    } catch (err) {
      console.error('Failed to load videos');
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await playlistAPI.createPlaylist(
        createForm.name,
        createForm.description
      );
      if (response.data.success) {
        setSuccess('Playlist created!');
        setCreateForm({ name: '', description: '' });
        setActiveModal(null);
        loadPlaylists();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create playlist');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePlaylist = async (e) => {
    e.preventDefault();
    if (!selectedPlaylist) return;

    setLoading(true);
    try {
      const response = await playlistAPI.updatePlaylist(
        selectedPlaylist._id,
        updateForm.name || selectedPlaylist.name,
        updateForm.description || selectedPlaylist.description
      );
      if (response.data.success) {
        setSuccess('Playlist updated!');
        loadPlaylists();
        setActiveModal(null);
        setSelectedPlaylist(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update playlist');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    if (!window.confirm('Delete this playlist?')) return;

    setLoading(true);
    try {
      const response = await playlistAPI.deletePlaylist(playlistId);
      if (response.data.success) {
        setSuccess('Playlist deleted!');
        loadPlaylists();
      }
    } catch (err) {
      setError('Failed to delete playlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveVideoFromPlaylist = async (videoId) => {
    if (!selectedPlaylist) return;
    setLoading(true);
    try {
      const response = await playlistAPI.removeVideoFromPlaylist(
        selectedPlaylist._id,
        videoId
      );
      if (response.data.success) {
        setSuccess('Video removed!');
        setSelectedPlaylist(response.data.data);
         // Refresh list
        loadPlaylists();
      }
    } catch (err) {
      setError('Failed to remove video');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideoToPlaylist = async (videoId) => {
    if (!selectedPlaylist) return;
    setLoading(true);
    try {
      const response = await playlistAPI.addVideoToPlaylist(
        selectedPlaylist._id,
        videoId
      );
      if (response.data.success) {
        setSuccess('Video added!');
        setSelectedPlaylist(response.data.data);
        // Refresh list
        loadPlaylists();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add video');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (playlist, e) => {
    e.stopPropagation();
    setSelectedPlaylist(playlist);
    setUpdateForm({ name: playlist.name, description: playlist.description });
    setActiveModal('update');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
           <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400">
                My Playlists
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Curate your personal video collections</p>
           </div>
           
           <button 
             onClick={() => setActiveModal('create')}
             className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-600/20 transition-all hover:scale-105"
           >
              <Plus size={20} />
              <span>New Playlist</span>
           </button>
        </div>

        {/* Playlists Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {/* Create New Card (Optional) */}
           <motion.div 
             whileHover={{ scale: 1.02 }}
             onClick={() => setActiveModal('create')}
             className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center p-8 text-gray-400 hover:text-purple-600 hover:border-purple-600 dark:hover:text-purple-400 dark:hover:border-purple-400 transition-colors cursor-pointer min-h-[250px] bg-gray-50/50 dark:bg-gray-900/50"
           >
              <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center mb-4">
                 <Plus size={32} />
              </div>
              <span className="font-semibold text-lg">Create New</span>
           </motion.div>

           {playlists.map((playlist) => (
              <motion.div 
                key={playlist._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-purple-900/10 transition-all border border-gray-100 dark:border-gray-800 cursor-pointer"
                onClick={() => {
                  setSelectedPlaylist(playlist);
                  setActiveModal('view');
                }}
              >
                 {/* Cover Image Area */}
                 <div className="aspect-video bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                    {playlist.videos?.[0]?.thumbnail ? (
                       <img src={playlist.videos[0].thumbnail} alt={playlist.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 text-gray-400">
                          <Music size={40} className="opacity-50" />
                       </div>
                    )}
                    
                    {/* Overlay info */}
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent pt-12">
                       <span className="text-white text-xs font-medium px-2 py-1 bg-black/40 backdrop-blur-md rounded-lg border border-white/10">
                          {playlist.videos?.length || 0} videos
                       </span>
                    </div>

                    {/* Hover Actions */}
                    <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button 
                         onClick={(e) => openUpdateModal(playlist, e)}
                         className="p-2 bg-white/90 dark:bg-black/80 backdrop-blur-sm rounded-full text-gray-700 dark:text-gray-300 hover:text-blue-500"
                         title="Edit Playlist"
                       >
                          <Edit2 size={16} />
                       </button>
                       <button
                         onClick={(e) => { e.stopPropagation(); handleDeletePlaylist(playlist._id); }}
                         className="p-2 bg-white/90 dark:bg-black/80 backdrop-blur-sm rounded-full text-gray-700 dark:text-gray-300 hover:text-red-500"
                         title="Delete Playlist"
                       >
                          <Trash2 size={16} />
                       </button>
                    </div>
                 </div>

                 <div className="p-5">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-1 line-clamp-1">{playlist.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 min-h-[2.5em]">{playlist.description || "No description"}</p>
                 </div>
              </motion.div>
           ))}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
         {/* Create/Update Modal */}
         {(activeModal === 'create' || activeModal === 'update') && (
            <Modal title={`${activeModal === 'create' ? 'Create' : 'Update'} Playlist`} onClose={() => { setActiveModal(null); setSelectedPlaylist(null); }}>
               <form onSubmit={activeModal === 'create' ? handleCreatePlaylist : handleUpdatePlaylist} className="space-y-4">
                  <Input 
                    label="Playlist Name" 
                    value={activeModal === 'create' ? createForm.name : updateForm.name} 
                    onChange={(e) => {
                       const val = e.target.value;
                       activeModal === 'create' ? setCreateForm(p => ({...p, name: val})) : setUpdateForm(p => ({...p, name: val}));
                    }} 
                    required 
                  />
                  <TextArea 
                    label="Description" 
                    value={activeModal === 'create' ? createForm.description : updateForm.description} 
                    onChange={(e) => {
                       const val = e.target.value;
                       activeModal === 'create' ? setCreateForm(p => ({...p, description: val})) : setUpdateForm(p => ({...p, description: val}));
                    }} 
                  />
                  
                  <div className="flex justify-end gap-3 mt-6">
                    <button 
                      type="button" 
                      onClick={() => setActiveModal(null)}
                      className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Playlist'}
                    </button>
                  </div>
               </form>
            </Modal>
         )}

         {/* View Playlist Modal */}
         {activeModal === 'view' && selectedPlaylist && (
            <Modal title={selectedPlaylist.name} onClose={() => { setActiveModal(null); setSelectedPlaylist(null); }} maxWidth="max-w-4xl">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[60vh]">
                  {/* Left: Playlist Info & Add Video */}
                  <div className="flex flex-col h-full">
                     <div className="mb-6">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">{selectedPlaylist.description}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                           <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-2 py-1 rounded">
                              {selectedPlaylist.videos?.length || 0} Videos
                           </span>
                           <span>• Created 2024</span>
                        </div>
                     </div>

                     <div className="flex-1 overflow-hidden flex flex-col">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Add Videos to Playlist</h4>
                        <div className="overflow-y-auto flex-1 pr-2 space-y-2">
                           {allVideos
                              .filter(v => !selectedPlaylist.videos?.some(pv => pv._id === v._id))
                              .map((video) => (
                                 <div key={video._id} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg group transition">
                                    <div className="w-16 h-9 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden flex-shrink-0">
                                       {video.thumbnail && <img src={video.thumbnail} className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                       <p className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate">{video.title}</p>
                                    </div>
                                    <button 
                                      onClick={() => handleAddVideoToPlaylist(video._id)}
                                      className="p-1.5 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                       <Plus size={16} />
                                    </button>
                                 </div>
                              ))
                           }
                           {allVideos.length === 0 && <p className="text-sm text-gray-500">No videos available to add.</p>}
                        </div>
                     </div>
                  </div>

                  {/* Right: Video List */}
                  <div className="border-l border-gray-100 dark:border-gray-800 pl-0 md:pl-8 flex flex-col h-full">
                     <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Playlist Videos</h4>
                     <div className="overflow-y-auto flex-1 pr-2 space-y-3 custom-scrollbar">
                        {selectedPlaylist.videos?.length > 0 ? (
                           selectedPlaylist.videos.map((video, idx) => (
                              <div key={video._id} className="flex gap-3 group">
                                 <span className="text-gray-400 text-sm w-4 pt-1">{idx + 1}</span>
                                 <div className="w-24 aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 relative">
                                    {video.thumbnail && <img src={video.thumbnail} className="w-full h-full object-cover" />}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                       <Play size={12} className="text-white fill-white" />
                                    </div>
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 md:line-clamp-1">{video.title}</p>
                                    <p className="text-xs text-gray-500 mt-1">{video.owner?.username}</p>
                                 </div>
                                 <button 
                                    onClick={() => handleRemoveVideoFromPlaylist(video._id)}
                                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity self-start p-1"
                                 >
                                    <X size={16} />
                                 </button>
                              </div>
                           ))
                        ) : (
                           <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                              <Music size={32} className="mb-2 opacity-50" />
                              <p>No videos in this playlist yet.</p>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
            </Modal>
         )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
         {(error || success) && (
             <motion.div 
               initial={{ opacity: 0, y: 50 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 50 }}
               className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-xl border z-50 ${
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

// Reusable Components
const Modal = ({ title, children, onClose, maxWidth="max-w-lg" }) => (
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
               <X size={20} />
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
      <input {...props} className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition text-gray-900 dark:text-white" />
   </div>
);

const TextArea = ({ label, ...props }) => (
   <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <textarea rows={3} {...props} className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition text-gray-900 dark:text-white" />
   </div>
);

export default Playlists;
