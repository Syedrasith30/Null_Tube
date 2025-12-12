import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { videoAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Play, Upload, Users, Search, TrendingUp, Clock, Filter } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('newest'); // newest, popular, oldest
  const [page, setPage] = useState(1);
  
  // Use a more robust auth check in real app, but for now:
  const isAuthenticated = !!localStorage.getItem('token');

  useEffect(() => {
    if (isAuthenticated) {
      loadVideos();
    }
  }, [page, activeFilter, searchQuery, isAuthenticated]);

  const loadVideos = async () => {
    setLoading(true);
    setError('');
    
    let sortBy = 'createdAt';
    let sortType = 'desc';
    
    if (activeFilter === 'popular') {
      sortBy = 'views';
      sortType = 'desc';
    } else if (activeFilter === 'oldest') {
      sortType = 'asc';
    }

    try {
      const response = await videoAPI.getAllVideos({
        page,
        limit: 12,
        query: searchQuery,
        sortBy,
        sortType,
      });

      const data = response.data.data;
      setVideos(Array.isArray(data) ? data : data?.docs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  const handleWatchClick = (videoId) => {
    navigate(`/watch/${videoId}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    // Trigger load via effect dependency
  };

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // Authenticated Feed View
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search & Filter Header */}
      <div className="mb-12 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
            Discover
          </h1>
          
          <form onSubmit={handleSearch} className="relative w-full md:w-96 group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
            />
            <Search className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
          </form>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <FilterPill 
            active={activeFilter === 'newest'} 
            onClick={() => setActiveFilter('newest')}
            icon={<Clock size={16} />}
            label="Newest"
          />
          <FilterPill 
            active={activeFilter === 'popular'} 
            onClick={() => setActiveFilter('popular')}
            icon={<TrendingUp size={16} />}
            label="Popular"
          />
          <FilterPill 
            active={activeFilter === 'oldest'} 
            onClick={() => setActiveFilter('oldest')}
            icon={<Filter size={16} />}
            label="Oldest"
          />
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 dark:bg-gray-800 aspect-video rounded-xl mb-3" />
              <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 text-red-500 bg-red-50 dark:bg-red-900/10 rounded-2xl">
          {error}
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {videos.length > 0 ? (
            videos.map((video) => (
              <VideoCard key={video._id} video={video} onClick={() => handleWatchClick(video._id)} />
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-gray-400" />
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-lg">No videos found. Try a different search!</p>
            </div>
          )}
        </motion.div>
      )}
      
      {/* Pagination (Simple) */}
      {!loading && videos.length > 0 && (
        <div className="flex justify-center mt-12 gap-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-6 py-2 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            Previous
          </button>
          <button
            onClick={() => setPage(p => p + 1)}
            className="px-6 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
          >
            Next Page
          </button>
        </div>
      )}
    </div>
  );
};

const FilterPill = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 scale-105' 
        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
    }`}
  >
    {icon}
    {label}
  </button>
);

const VideoCard = ({ video, onClick }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5 }}
    onClick={onClick}
    className="group cursor-pointer"
  >
    <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-gray-900 shadow-md group-hover:shadow-xl transition-shadow">
      <img
        src={video.thumbnail}
        alt={video.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
      <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-xs font-medium px-2 py-1 rounded">
        {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
      </div>
    </div>
    
    <div className="flex gap-3">
      <div className="flex-shrink-0">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 ring-2 ring-transparent group-hover:ring-indigo-500 transition-all">
          {video.owner?.avatar ? (
            <img src={video.owner.avatar} alt={video.owner.username} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">
              {video.owner?.username?.[0] || 'U'}
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 leading-tight mb-1 line-clamp-2">
          {video.title}
        </h3>
        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          {video.owner?.username}
        </p>
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-500 mt-1">
          <span>{video.views} views</span>
          <span className="mx-1">•</span>
          <span>{new Date(video.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  </motion.div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 py-20 text-center relative z-10">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <span className="inline-block px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 font-semibold text-sm mb-6 border border-indigo-100 dark:border-indigo-800">
             New Generation of Video Sharing 
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-gray-900 dark:text-white">
            Share Your World <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
               With Nulltube 
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed">
            Experience the future of video content. High-quality streaming, creator-first tools, and a community that matters.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <button 
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              Start Creating <TrendingUp size={20} />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-full font-bold text-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
            >
              Watch Videos <Play size={20} />
            </button>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div 
           initial={{ opacity: 0, y: 40 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2, duration: 0.8 }}
           className="grid md:grid-cols-3 gap-8 text-left max-w-5xl mx-auto"
        >
          <FeatureCard 
            icon={<Upload className="w-8 h-8 text-indigo-500" />}
            title="Fast Uploads"
            description="Share your videos in seconds with our optimized upload pipeline and processing."
          />
          <FeatureCard 
            icon={<Users className="w-8 h-8 text-violet-500" />}
            title="Community First"
            description="Engage with your audience through comments, likes, and customized profiles."
          />
          <FeatureCard 
            icon={<Play className="w-8 h-8 text-fuchsia-500" />}
            title="4K Streaming"
            description="Experience crystal clear playback with our adaptive bitrate streaming technology."
          />
        </motion.div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="p-8 rounded-3xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-100 dark:border-gray-700 hover:transform hover:-translate-y-1 transition-all duration-300 shadow-xl dark:shadow-none">
    <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-2xl w-fit">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
      {description}
    </p>
  </div>
);

export default Home;
