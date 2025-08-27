import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Sidebar } from "./Sidebar";
import { GameLobby } from "./GameLobby";
import { Store } from "./Store";
import { Friends } from "./Friends";
import { Profile } from "./Profile";
import { Leaderboard } from "./Leaderboard";
import { LevelTest } from "./LevelTest";

type ActivePage = "home" | "friends" | "store" | "profile" | "leaderboard" | "leveltest" | "game";

export function MainGame() {
  const [activePage, setActivePage] = useState<ActivePage>("home");
  const [gameRoomId, setGameRoomId] = useState<string | null>(null);
  const profile = useQuery(api.profiles.getProfile);
  const createProfile = useMutation(api.profiles.createProfile);

  useEffect(() => {
    if (profile === null) {
      createProfile();
    }
  }, [profile, createProfile]);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activePage) {
      case "friends":
        return <Friends />;
      case "store":
        return <Store />;
      case "profile":
        return <Profile />;
      case "leaderboard":
        return <Leaderboard />;
      case "leveltest":
        return <LevelTest />;
      case "game":
        return <GameLobby roomId={gameRoomId} onBack={() => setActivePage("home")} />;
      default:
        return <HomePage onStartGame={(roomId) => {
          setGameRoomId(roomId);
          setActivePage("game");
        }} />;
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center bg-no-repeat flex"
         style={{ backgroundImage: 'url(https://drive.google.com/uc?export=download&id=1ushqn4hmxIciMLBsNHUKYe1fwH0f4Bk8)' }}>
      <div className="min-h-screen bg-black bg-opacity-60 flex w-full">
        <Sidebar 
          activePage={activePage} 
          onPageChange={setActivePage}
          gems={profile.gems}
        />
        <div className="flex-1 p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

interface HomePageProps {
  onStartGame: (roomId: string | null) => void;
}

function HomePage({ onStartGame }: HomePageProps) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="bg-black bg-opacity-70 p-12 rounded-2xl border-2 border-red-500">
          <button
            onClick={() => onStartGame(null)}
            className="px-12 py-6 bg-red-600 hover:bg-red-700 text-white text-4xl font-bold rounded-xl transition-colors shadow-lg"
          >
            Start fight 🤺
          </button>
        </div>
      </div>
    </div>
  );
}
