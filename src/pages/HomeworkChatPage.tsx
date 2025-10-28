import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import ChatBot from "@/components/ChatBot";
import { useEffect } from "react";

const HomeworkChatPage = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };
  
  // Log environment variables to ensure they're loaded
  useEffect(() => {
    console.log("Checking environment variables...");
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      console.error("OPENAI API key is missing!");
    } else {
      console.log("OPENAI API key is available:", apiKey.substring(0, 10) + "...");
    }
  }, []);

  return (
    <div className="min-h-screen bg-[url('/lovable-uploads/55d328fb-e31d-4b4c-8e30-79954cb97046.png')] bg-cover bg-center p-4 page-transition flex flex-col">
      <button 
        onClick={handleGoBack}
        className="absolute top-4 left-4 p-3 rounded-full bg-[#4285F4]
          shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
        aria-label="Go back"
      >
        <ChevronLeft 
          size={28} 
          className="text-white" 
        />
      </button>
      
      <div className="max-w-4xl mx-auto mt-16 w-full flex-1 flex flex-col">
        <div className="animated-animal mb-4 flex justify-center">
          <img src="/placeholder.svg" alt="Animated Animal" className="w-28 h-28 hover:scale-110 transition-transform" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-8 font-roboto text-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
          <span className="bg-[#4285F4] text-white px-8 py-4 rounded-full inline-block transform -rotate-2">
            Homework Helper! 📚✏️
          </span>
        </h1>
        
        <div className="bg-white/10 backdrop-blur-sm rounded-3xl border-4 border-white/20 flex-1 overflow-hidden flex flex-col">
          <ChatBot 
            initialMessage="Hi there, learning explorer! 📚✨ I'm your homework helper! What would you like to learn about today?" 
            isKidMode={true}
          />
        </div>
      </div>
    </div>
  );
};

export default HomeworkChatPage;
