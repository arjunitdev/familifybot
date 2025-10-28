import { useNavigate } from "react-router-dom";
import { ChevronLeft, Star } from "lucide-react";
import Lottie from "lottie-react";
import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import homeworkAnimation from "../assets/lottie/homework.json";
import brainAnimation from "../assets/lottie/brain.json";
import { useAuth } from "../context/AuthContext";

const YoungUserPage = () => {
  const navigate = useNavigate();
  const [currentMood, setCurrentMood] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { user, isGuest } = useAuth();

  const handleGoBack = () => {
    navigate(-1);
  };

  // Load existing mood when page loads
  useEffect(() => {
    const fetchCurrentMood = async () => {
      if (!user && !isGuest) return;
      
      console.log('Fetching current mood');
      console.log('User info:', { 
        isGuest, 
        user: user ? {
          id: user.id,
          email: user.email,
          type: typeof user.id
        } : null 
      });
      
      try {
        // For guest users, we don't fetch from the database
        if (isGuest) return;
        
        if (!user) return;
        
        const { data, error } = await supabase
          .from('child_mood')
          .select('mood')
          .eq('user_id', String(user.id))
          .maybeSingle();
          
        if (error) {
          console.error('Error fetching mood:', error);
          return;
        }
        
        if (data) {
          setCurrentMood(data.mood);
        }
      } catch (err) {
        console.error('Error fetching mood data:', err);
      }
    };
    
    fetchCurrentMood();
  }, [user, isGuest]);

  const handleMoodSelect = async (mood: string) => {
    setIsSaving(true);
    setCurrentMood(mood);
    
    console.log('Mood selected:', mood);
    console.log('User state:', { isGuest, userId: user?.id });
    
    try {
      // Don't save mood for guest users
      if (isGuest) {
        console.log('Guest user, not saving to DB');
        setIsSaving(false);
        return;
      }
      
      if (!user) {
        console.log('No user found, not saving to DB');
        setIsSaving(false);
        return;
      }
      
      console.log('Saving mood for user:', user.id);
      
      // Upsert the mood - this will update if exists or insert if not
      const { data, error } = await supabase
        .from('child_mood')
        .upsert(
          { 
            user_id: String(user.id), 
            mood: mood
          },
          { 
            onConflict: 'user_id',
            ignoreDuplicates: false
          }
        )
        .select();
        
      console.log('Upsert response:', { data, error });
        
      if (error) {
        console.error('Error saving mood:', error);
      }
    } catch (err) {
      console.error('Error saving mood data:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FF0000] p-8 relative overflow-hidden">
      {/* Animated stars */}
      <div className="absolute inset-0 pointer-events-none">
        <Star className="absolute text-blue-500 w-8 h-8 animate-pulse left-[10%] top-[20%]" />
        <Star className="absolute text-yellow-400 w-6 h-6 animate-[pulse_2s_infinite] right-[20%] top-[15%]" />
        <Star className="absolute text-blue-500 w-10 h-10 animate-[pulse_3s_infinite] left-[30%] top-[40%]" />
        <Star className="absolute text-yellow-400 w-8 h-8 animate-[pulse_2.5s_infinite] right-[35%] top-[30%]" />
        <Star className="absolute text-blue-500 w-6 h-6 animate-pulse left-[15%] top-[60%]" />
        <Star className="absolute text-yellow-400 w-10 h-10 animate-[pulse_2s_infinite] right-[15%] top-[50%]" />
      </div>

      {/* Back Button */}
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

      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <h1 className="text-4xl font-bold text-white font-roboto mb-12">
          Welcome Young Explorer!
        </h1>
        
        {/* Mood Selection */}
        <div className="w-full max-w-2xl mb-12">
          <h2 className="text-2xl font-bold text-white font-roboto mb-4 text-center">
            How are you feeling today?
          </h2>
          <div className="flex justify-center space-x-6">
            <button
              onClick={() => handleMoodSelect('happy')}
              disabled={isSaving}
              className={`p-4 rounded-full hover:scale-110 transition-transform ${
                currentMood === 'happy' ? 'bg-yellow-300 scale-110' : 'bg-white/20'
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl">😊</span>
                <span className="text-white font-medium mt-2">Happy</span>
              </div>
            </button>
            <button
              onClick={() => handleMoodSelect('normal')}
              disabled={isSaving}
              className={`p-4 rounded-full hover:scale-110 transition-transform ${
                currentMood === 'normal' ? 'bg-blue-300 scale-110' : 'bg-white/20'
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl">😐</span>
                <span className="text-white font-medium mt-2">Normal</span>
              </div>
            </button>
            <button
              onClick={() => handleMoodSelect('sad')}
              disabled={isSaving}
              className={`p-4 rounded-full hover:scale-110 transition-transform ${
                currentMood === 'sad' ? 'bg-purple-300 scale-110' : 'bg-white/20'
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl">😔</span>
                <span className="text-white font-medium mt-2">Sad</span>
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
          <button
            onClick={() => navigate("/homework-chat")}
            className="group bg-white/10 backdrop-blur-sm p-6 rounded-2xl hover:scale-105 
              transform transition-all duration-300 border-2 border-white/20"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-64 h-64">
                <Lottie 
                  animationData={homeworkAnimation} 
                  loop={true}
                  className="w-full h-full"
                />
              </div>
              <span className="font-roboto font-bold text-2xl text-white">Let's Learn Together!</span>
            </div>
          </button>

          <button
            onClick={() => navigate("/quiz")}
            className="group bg-white/10 backdrop-blur-sm p-6 rounded-2xl hover:scale-105 
              transform transition-all duration-300 border-2 border-white/20"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-64 h-64">
                <Lottie 
                  animationData={brainAnimation} 
                  loop={true}
                  className="w-full h-full"
                />
              </div>
              <span className="font-roboto font-bold text-2xl text-white">Fun Quiz Time!</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default YoungUserPage;
