import { ChevronLeft, Calendar, LineChart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { format, parseISO, subDays } from "date-fns";

// Type definition for child mood
interface ChildMood {
  id: string;
  user_id: string;
  mood: string;
  created_at: string;
}

const AdultUserPage = () => {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [moodHistory, setMoodHistory] = useState<ChildMood[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const handleGoBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const fetchMoodHistory = async () => {
      if (!user && !isGuest) return;
      
      try {
        setLoading(true);
        
        // Don't show anything for guest users
        if (isGuest) {
          setMoodHistory([]);
          return;
        }
        
        if (!user) return;
        
        const { data, error } = await supabase
          .from('child_mood')
          .select('*')
          .eq('user_id', String(user.id))
          .maybeSingle();
          
        if (error) {
          console.error('Error fetching mood:', error);
          setError('Failed to load mood data');
          return;
        }
        
        // Set mood history to an array with the single mood if it exists
        setMoodHistory(data ? [data] : []);
      } catch (err) {
        console.error('Error fetching mood data:', err);
        setError('An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    
    fetchMoodHistory();
  }, [user, isGuest]);

  // Get mood emoji
  const getMoodEmoji = (mood: string) => {
    switch (mood) {
      case 'happy': return '😊';
      case 'normal': return '😐';
      case 'sad': return '😔';
      default: return '❓';
    }
  };
  
  // Get mood color
  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'happy': return 'bg-yellow-300';
      case 'normal': return 'bg-blue-300';
      case 'sad': return 'bg-purple-300';
      default: return 'bg-gray-300';
    }
  };

  // Calculate stats - now simply checking if user has a current mood
  const getMoodStats = () => {
    if (moodHistory.length === 0) return { happy: 0, normal: 0, sad: 0 };
    
    // Just set 1 for the current mood
    const stats = { happy: 0, normal: 0, sad: 0 };
    const mood = moodHistory[0].mood as 'happy' | 'normal' | 'sad';
    stats[mood] = 1;
    return stats;
  };

  const moodStats = getMoodStats();

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-500 to-purple-600 p-8 relative">
      <button 
        onClick={handleGoBack}
        className="absolute top-4 left-4 p-3 rounded-full bg-gradient-to-r from-[#9b87f5] to-[#D6BCFA] 
          shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 
          group z-10"
        aria-label="Go back"
      >
        <ChevronLeft 
          size={28} 
          className="text-white group-hover:translate-x-[-4px] transition-transform" 
        />
      </button>

      <div className="max-w-4xl mx-auto pt-16">
        <h1 className="text-4xl font-bold text-white font-roboto mb-8 text-center">
          Child Mood Tracker
        </h1>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="loader"></div>
          </div>
        ) : error ? (
          <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border-2 border-white/20 text-white">
            <p className="text-center">{error}</p>
          </div>
        ) : (
          <>
            {/* Mood Stats */}
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border-2 border-white/20 mb-8">
              <h2 className="text-2xl font-bold text-white font-roboto mb-4 flex items-center">
                <LineChart className="mr-2" /> Mood Overview
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-yellow-300/20 p-4 rounded-xl text-center">
                  <div className="text-4xl mb-2">😊</div>
                  <div className="text-xl font-semibold text-white">{moodStats.happy}</div>
                  <div className="text-sm text-white/70">Happy</div>
                </div>
                <div className="bg-blue-300/20 p-4 rounded-xl text-center">
                  <div className="text-4xl mb-2">😐</div>
                  <div className="text-xl font-semibold text-white">{moodStats.normal}</div>
                  <div className="text-sm text-white/70">Normal</div>
                </div>
                <div className="bg-purple-300/20 p-4 rounded-xl text-center">
                  <div className="text-4xl mb-2">😔</div>
                  <div className="text-xl font-semibold text-white">{moodStats.sad}</div>
                  <div className="text-sm text-white/70">Sad</div>
                </div>
              </div>
            </div>

            {/* Mood History */}
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border-2 border-white/20">
              <h2 className="text-2xl font-bold text-white font-roboto mb-4 flex items-center">
                <Calendar className="mr-2" /> Current Mood
              </h2>
              
              {moodHistory.length === 0 ? (
                <p className="text-white text-center py-8">No mood data recorded yet.</p>
              ) : (
                <div className="p-6 flex flex-col items-center justify-center">
                  <div className={`w-24 h-24 flex items-center justify-center rounded-full mb-4 ${getMoodColor(moodHistory[0].mood)}`}>
                    <span className="text-5xl">{getMoodEmoji(moodHistory[0].mood)}</span>
                  </div>
                  <div className="text-xl font-semibold text-white capitalize text-center">
                    {moodHistory[0].mood}
                  </div>
                  <div className="text-sm text-white/70 mt-2">
                    Last updated: {format(parseISO(moodHistory[0].created_at), 'MMMM d, yyyy • h:mm a')}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        .loader {
          border: 5px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top: 5px solid white;
          width: 50px;
          height: 50px;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AdultUserPage; 