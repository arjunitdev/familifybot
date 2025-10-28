import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import belowFifteenAnimation from "@/assets/lottie/below-15.json";
import aboveFifteenAnimation from "@/assets/lottie/above-15.json";

const AgeGroupPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#40E0D0] p-8 flex items-center justify-center">
      <div className="max-w-4xl w-full flex flex-col items-center space-y-12">
        <h1 className="text-4xl font-bold text-white font-roboto">
          Who are we here with today ?!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          <button
            onClick={() => navigate("/young-user")}
            className="group bg-white/10 backdrop-blur-sm p-6 rounded-2xl hover:scale-105 
              transform transition-all duration-300 border-2 border-white/20"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-64 h-64">
                <Lottie 
                  animationData={belowFifteenAnimation} 
                  loop={true}
                  className="w-full h-full"
                />
              </div>
              <span className="font-roboto font-bold text-2xl text-white">Child</span>
            </div>
          </button>

          <button
            onClick={() => navigate("/adult-chat")}
            className="group bg-white/10 backdrop-blur-sm p-6 rounded-2xl hover:scale-105 
              transform transition-all duration-300 border-2 border-white/20"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-64 h-64">
                <Lottie 
                  animationData={aboveFifteenAnimation} 
                  loop={true}
                  className="w-full h-full"
                />
              </div>
              <span className="font-roboto font-bold text-2xl text-white">Parent</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgeGroupPage;
