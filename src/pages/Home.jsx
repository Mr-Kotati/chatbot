import { useNavigate } from "react-router-dom"
import botImg from "../assets/bot.png"

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen items-center justify-center flex flex-col bg-gradient-to-br from-teal-50 to-amber-50">
      <div className="flex justify-center items-center pl-4">
        <div className="relative">
          <img
            src={botImg}
            alt="bot"
            className="h-72 w-96 sm:h-[450px] sm:w-[640px] object-contain floating"
          />
        </div>
      </div>

      <div className="flex flex-col justify-center items-center gap-3 px-14 sm:flex-row w-full sm:gap-4">
        <button
          onClick={() => navigate('/chat')}
          className="text-white bg-gradient-to-r from-teal-400 via-teal-500 to-teal-600 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-teal-300 dark:focus:ring-teal-800 font-medium rounded-4xl w-full sm:w-40 shadow-lg shadow-neutral-900/40 text-sm px-5 py-2.5 text-center me-2 mb-2"
        >
          Start Chatting
        </button>
        <button 
          onClick={() => navigate('/more')}
          className="text-white bg-gradient-to-r from-zinc-700 via-zinc-800 to-zinc-900 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-teal-300 dark:focus:ring-teal-800 font-medium rounded-4xl w-full sm:w-40 shadow-lg shadow-neutral-900/40 text-sm px-5 py-2.5 text-center me-2 mb-2"
        >
          Learn More
        </button>
      </div>

      {/* Floating animation styles */}
      <style>{`
        .floating {
          will-change: transform;
          animation: floatY 3.5s ease-in-out infinite;
        }
        @keyframes floatY {
          0%   { transform: translateY(0); }
          50%  { transform: translateY(-18px); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

