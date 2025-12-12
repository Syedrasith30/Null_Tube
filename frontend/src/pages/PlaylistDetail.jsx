import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { playlistAPI } from '../services/api';
import { Play, Clock, MoreVertical, Trash2, ArrowLeft, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const PlaylistDetail = () => {
    const { playlistId } = useParams();
    const navigate = useNavigate();
    const [playlist, setPlaylist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadPlaylist();
    }, [playlistId]);

    const loadPlaylist = async () => {
        try {
            setLoading(true);
            const response = await playlistAPI.getPlaylistById(playlistId);
            setPlaylist(response.data.data);
        } catch (err) {
            setError('Failed to load playlist');
        } finally {
            setLoading(false);
        }
    };

    const handlePlayVideo = (videoId) => {
        navigate(`/watch/${videoId}`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !playlist) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">
                <h2 className="text-2xl font-bold mb-4">Playlist not found</h2>
                <button onClick={() => navigate(-1)} className="text-indigo-600 hover:underline">Go Back</button>
            </div>
        );
    }

    // Calculate total duration or stats if available, for now just basic counts
    const totalVideos = playlist.videos?.length || 0;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors"
                >
                    <ArrowLeft size={20} /> Back
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Sidebar: Playlist Info */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 sticky top-24">
                            <div className="aspect-video bg-gray-200 dark:bg-gray-800 rounded-xl mb-6 overflow-hidden relative group shadow-inner">
                                {playlist.videos?.[0]?.thumbnail ? (
                                    <img src={playlist.videos[0].thumbnail} alt={playlist.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-linear-to-br from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
                                        <Play size={48} className="opacity-20" />
                                    </div>
                                )}
                                
                                {/* Play All Overlay */}
                                {totalVideos > 0 && (
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={() => handlePlayVideo(playlist.videos[0]._id)}>
                                        <span className="flex items-center gap-2 text-white font-bold bg-white/20 backdrop-blur-md px-6 py-2 rounded-full hover:bg-white/30 transition">
                                            <Play size={20} fill="currentColor" /> Play All
                                        </span>
                                    </div>
                                )}
                            </div>

                            <h1 className="text-2xl font-bold mb-2">{playlist.name}</h1>
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
                                <span className="font-medium text-gray-900 dark:text-white">@{playlist.owner?.username}</span>
                                <span>•</span>
                                <span>{totalVideos} videos</span>
                                <span>•</span>
                                <span className="capitalize">{playlist.description === "User created playlist" ? "Private Collection" : "Public"}</span>
                            </div>

                            {playlist.description && (
                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-6">
                                    {playlist.description}
                                </p>
                            )}

                            <div className="flex gap-3">
                                <button 
                                    onClick={() => totalVideos > 0 && handlePlayVideo(playlist.videos[0]._id)}
                                    disabled={totalVideos === 0}
                                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Play size={18} fill="currentColor" /> Play All
                                </button>
                                {/* Shuffle? Share? Future features */}
                            </div>
                        </div>
                    </div>

                    {/* Right Content: Video List */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                            {totalVideos === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    <p>No videos in this playlist yet.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {playlist.videos.map((video, index) => (
                                        <motion.div 
                                            key={video._id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            onClick={() => handlePlayVideo(video._id)}
                                            className="group flex gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center text-gray-400 w-6 font-medium text-sm">
                                                {index + 1}
                                            </div>
                                            
                                            <div className="w-40 aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 relative">
                                                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1.5 rounded font-medium">
                                                    {Math.floor(video.duration / 60)}:{String(Math.floor(video.duration % 60)).padStart(2, '0')}
                                                </div>
                                            </div>

                                            <div className="flex-1 min-w-0 py-1">
                                                <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                    {video.title}
                                                </h3>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                                    <span>{video.owner?.username}</span>
                                                    <span>•</span>
                                                    <span>{video.views} views</span>
                                                    <span>•</span>
                                                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center">
                                                <button className="p-2 text-gray-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreVertical size={18} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlaylistDetail;
