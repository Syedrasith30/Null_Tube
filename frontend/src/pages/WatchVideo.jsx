import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { videoAPI, commentAPI, likeAPI, playlistAPI, subscriptionAPI } from '../services/api';
import { ThumbsUp, PlusSquare, Trash2, Send, MessageSquare, ListPlus, X, Check, Lock, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WatchVideo = () => {
  const { videoId } = useParams();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [playlists, setPlaylists] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadVideoDetails();
    loadComments();
    if (user?._id) {
      loadPlaylists();
    }
  }, [videoId]);

  const loadVideoDetails = async () => {
    try {
      const response = await videoAPI.getVideoById(videoId);
      const videoData = response.data.data;
      setVideo(videoData);
      setLikeCount(videoData.likesCount || 0);
      setIsLiked(videoData.isLiked || false);
      setSubscribersCount(videoData.owner?.subscribersCount || 0);
      setIsSubscribed(videoData.owner?.isSubscribed || false);
    } catch (err) {
      setError('Failed to load video');
    }
  };

  const loadComments = async () => {
    try {
      const response = await commentAPI.getVideoComments(videoId, { page: 1, limit: 10 });
      setComments(response.data.data?.docs || response.data.data || []);
    } catch (err) {
      console.error('Failed to load comments');
    }
  };

  const loadPlaylists = async () => {
    if (!user?._id) return;
    try {
      const response = await playlistAPI.getUserPlaylists(user._id);
      setPlaylists(response.data.data || []);
    } catch (err) {
      console.error('Failed to load playlists');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await commentAPI.addComment(videoId, newComment);
      if (response.data.success) {
        setSuccess('Comment added!');
        setNewComment('');
        loadComments();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLike = async () => {
    // Optimistic UI
    const previousLikeState = isLiked;
    const previousCount = likeCount;
    
    setIsLiked(!isLiked);
    setLikeCount(prev => !previousLikeState ? prev + 1 : prev - 1);

    try {
      const response = await likeAPI.toggleVideoLike(videoId);
      if (!response.data.success) {
         throw new Error('Failed to toggle like');
      }
    } catch (err) {
      // Revert on error
      setIsLiked(previousLikeState);
      setLikeCount(previousCount);
      setError('Failed to toggle like');
    }
  };

  const handleToggleSubscribe = async () => {
    if (!video?.owner?._id) return;

    // Optimistic UI
    const previousSubState = isSubscribed;
    const previousSubCount = subscribersCount;

    setIsSubscribed(!isSubscribed);
    setSubscribersCount(prev => !previousSubState ? prev + 1 : prev - 1);

    try {
      const response = await subscriptionAPI.toggleSubscription(video.owner._id);
      if (!response.data.success) {
        throw new Error('Failed to toggle subscription');
      }
    } catch (err) {
      // Revert on error
      setIsSubscribed(previousSubState);
      setSubscribersCount(previousSubCount);
      setError('Failed to toggle subscription');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    setLoading(true);
    try {
      const response = await commentAPI.deleteComment(commentId);
      if (response.data.success) {
        setSuccess('Comment deleted!');
        loadComments();
      }
    } catch (err) {
      setError('Failed to delete comment');
    } finally {
      setLoading(false);
    }
  };

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white pb-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content: Video & Info */}
          <div className="lg:col-span-2 space-y-6">
             {/* Video Player */}
             <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
               <video
                 key={video._id}
                 src={video.videoFile}
                 controls
                 controlsList="nodownload"
                 preload="metadata"
                 className="w-full h-full"
               />
             </div>

             {/* Video Title & Actions */}
             <div>
                <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{video.title}</h1>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-b border-gray-200 dark:border-gray-800">
                   {/* Author Info */}
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 overflow-hidden">
                        {video.owner?.avatar ? (
                          <img src={video.owner.avatar} alt={video.owner.username} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-indigo-600">
                             {video.owner?.username?.[0]}
                          </div>
                        )}
                      </div>
                      <div>
                         <h3 className="font-semibold text-sm md:text-base">{video.owner?.username}</h3>
                         <p className="text-xs text-gray-500 dark:text-gray-400">{subscribersCount} subscribers</p>
                      </div>
                      <button 
                        onClick={handleToggleSubscribe}
                        className={`ml-4 px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                          isSubscribed 
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200' 
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                         {isSubscribed ? 'Subscribed' : 'Subscribe'}
                      </button>
                   </div>

                   {/* Actions */}
                   <div className="flex items-center gap-2">
                      <button 
                        onClick={handleToggleLike}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                           isLiked 
                             ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400' 
                             : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                         <ThumbsUp size={18} className={isLiked ? 'fill-current' : ''} />
                         {likeCount}
                      </button>
                      
                      <button
                        onClick={() => setShowPlaylistModal(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                       >
                         <ListPlus size={18} />
                         Save
                       </button>
                   </div>
                </div>

                {/* Description Box */}
                <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800/50 rounded-xl text-sm text-gray-700 dark:text-gray-300">
                   <div className="flex gap-4 font-semibold text-gray-900 dark:text-white mb-2">
                      <span>{video.views} views</span>
                      <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                   </div>
                   <p className="whitespace-pre-wrap leading-relaxed">{video.description}</p>
                </div>
             </div>
             
             {/* Comments */}
             <div className="pt-6">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                   {comments.length} Comments <MessageSquare size={20} className="text-gray-400" />
                </h3>
                
                {/* Add Comment */}
                <div className="flex gap-4 mb-8">
                   <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 overflow-hidden">
                       {user?.avatar && <img src={user.avatar} className="w-full h-full object-cover" />}
                   </div>
                   <form onSubmit={handleAddComment} className="flex-1">
                      <div className="relative">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Add a comment..."
                          className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-2 focus:border-indigo-600 dark:focus:border-indigo-500 outline-none transition-colors resize-none min-h-[40px] text-sm"
                        />
                        <div className="absolute right-0 bottom-2 flex gap-2">
                           <button 
                             type="submit"
                             disabled={!newComment.trim() || loading}
                             className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition disabled:opacity-50 disabled:bg-gray-400"
                           >
                              <Send size={16} />
                           </button>
                        </div>
                      </div>
                   </form>
                </div>

                {/* Comments List */}
                <div className="space-y-6">
                   {comments.map((comment) => (
                      <div key={comment._id} className="flex gap-4 group">
                         <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 overflow-hidden">
                            {comment.ownerDetails?.avatar ? (
                               <img src={comment.ownerDetails.avatar} className="w-full h-full object-cover" />
                            ) : (
                               <div className="w-full h-full flex items-center justify-center font-bold text-gray-500 text-xs">
                                  {comment.ownerDetails?.username?.[0]}
                               </div>
                            )}
                         </div>
                         <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                               <span className="font-semibold text-sm text-gray-900 dark:text-white">
                                  @{comment.ownerDetails?.username}
                               </span>
                               <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                               </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                               {comment.content}
                            </p>
                            <div className="flex items-center gap-4 mt-2">
                               <button className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">Reply</button>
                               {comment.owner === user._id && (
                                   <button 
                                     onClick={() => handleDeleteComment(comment._id)}
                                     className="text-xs font-semibold text-red-500 dark:text-red-400 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                   >
                                      Delete
                                   </button>
                               )}
                            </div>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </div>

          {/* Sidebar (Recommendations Placeholder) */}
          <div className="hidden lg:block space-y-4">
             <h3 className="font-bold text-gray-900 dark:text-white mb-4">Up Next</h3>
             {[1,2,3,4,5].map((i) => (
                <div key={i} className="flex gap-3 group cursor-pointer">
                   <div className="w-40 aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden relative">
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                            <i className="fas fa-play text-xs"></i>
                         </div>
                      </div>
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
                         Recommended Video Title {i}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Channel Name</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">14K views • 2 days ago</p>
                   </div>
                </div>
             ))}
          </div>

        </div>
      </div>
      
      {/* Save to Playlist Modal */}
      <AnimatePresence>
        {showPlaylistModal && (
            <SaveToPlaylistModal
                playlists={playlists}
                videoId={videoId}
                onClose={() => setShowPlaylistModal(false)}
                onUpdate={loadPlaylists}
            />
        )}
      </AnimatePresence>

      
      {/* Global Toast */}
      <AnimatePresence>
         {(error || success) && (
             <motion.div 
               initial={{ opacity: 0, y: 50 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 50 }}
               className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-xl z-50 border ${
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

// Internal component for Playlist Modal
const SaveToPlaylistModal = ({ playlists, videoId, onClose, onUpdate }) => {
    const [createMode, setCreateMode] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [loading, setLoading] = useState(false);

    const isVideoInPlaylist = (playlist) => {
        // Handle both populated objects and ID strings
        return playlist.videos?.some(v => 
            (typeof v === 'string' && v === videoId) || 
            (v._id && v._id === videoId)
        );
    };

    const handleTogglePlaylist = async (playlistId, isPresent) => {
        try {
            if (isPresent) {
                await playlistAPI.removeVideoFromPlaylist(playlistId, videoId);
            } else {
                await playlistAPI.addVideoToPlaylist(playlistId, videoId);
            }
            onUpdate(); // refresh lists
        } catch (error) {
            console.error("Playlist update failed", error);
        }
    };

    const handleCreatePlaylist = async (e) => {
        e.preventDefault();
        if (!newPlaylistName.trim()) return;
        setLoading(true);
        try {
            // FIXED: Backend requires description. Passing default desc.
            const res = await playlistAPI.createPlaylist(newPlaylistName, "User created playlist");
            if (res.data.success) {
                // Auto add current video to new playlist
                await playlistAPI.addVideoToPlaylist(res.data.data._id, videoId);
                setNewPlaylistName('');
                setCreateMode(false);
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to create playlist", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 dark:border-gray-800"
            >
                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <h3 className="text-md font-bold text-gray-900 dark:text-white">Save to playlist</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-2 max-h-[60vh] overflow-y-auto">
                    {playlists.map(pl => {
                        const isPresent = isVideoInPlaylist(pl);
                        return (
                            <label key={pl._id} className="flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                    isPresent ? 'bg-indigo-600 border-indigo-600' : 'border-gray-400 dark:border-gray-600'
                                }`}>
                                    {isPresent && <Check size={14} className="text-white" />}
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={!!isPresent}
                                    onChange={() => handleTogglePlaylist(pl._id, isPresent)}
                                    className="hidden" 
                                />
                                <div className="flex-1">
                                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{pl.name}</p>
                                    <p className="text-xs text-gray-500">{pl.owner?.isPublished === false && <Lock size={10} className="inline mr-1" />}</p>
                                </div>
                            </label>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800">
                    {!createMode ? (
                        <button 
                            onClick={() => setCreateMode(true)}
                            className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-semibold hover:text-indigo-700 hover:underline"
                        >
                            <PlusSquare size={18} /> Create new playlist
                        </button>
                    ) : (
                        <form onSubmit={handleCreatePlaylist} className="mt-2">
                             <label className="text-xs font-semibold text-gray-500 uppercase">Name</label>
                             <input 
                                autoFocus
                                value={newPlaylistName}
                                onChange={(e) => setNewPlaylistName(e.target.value)}
                                placeholder="Enter playlist name..."
                                className="w-full mt-1 px-3 py-2 bg-gray-100 dark:bg-gray-800 border-b-2 border-indigo-500 outline-none text-sm"
                             />
                             <div className="flex justify-end gap-3 mt-4">
                                 <button 
                                    type="button" 
                                    onClick={() => setCreateMode(false)}
                                    className="text-xs font-bold text-gray-500 hover:text-gray-700"
                                 >
                                    CANCEL
                                 </button>
                                 <button 
                                    type="submit" 
                                    disabled={!newPlaylistName.trim() || loading}
                                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                                 >
                                    CREATE
                                 </button>
                             </div>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default WatchVideo;
