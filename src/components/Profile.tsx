import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";

export function Profile() {
  const profile = useQuery(api.profiles.getProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const updateProfile = useMutation(api.profiles.updateProfile);

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return;
    
    try {
      await updateProfile({ username: newUsername });
      toast.success("Username updated!");
      setIsEditing(false);
      setNewUsername("");
    } catch (error) {
      toast.error("Failed to update username");
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const winRate = profile.gamesPlayed > 0 ? (profile.gamesWon / profile.gamesPlayed * 100).toFixed(1) : "0";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">👤 Profile</h1>
      </div>

      <div className="bg-black bg-opacity-70 p-8 rounded-xl">
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-gray-600 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl">
            👤
          </div>
          
          {isEditing ? (
            <div className="flex gap-2 justify-center items-center">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder={profile.username}
                className="px-3 py-2 bg-gray-700 text-white rounded-lg"
              />
              <button
                onClick={handleUpdateUsername}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setNewUsername("");
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-2xl font-bold text-white">{profile.username}</h2>
              <button
                onClick={() => setIsEditing(true)}
                className="text-gray-400 hover:text-white"
              >
                ✏️
              </button>
            </div>
          )}
          
          <p className="text-gray-400">ID: {profile.userId}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-400">{profile.level}</div>
            <div className="text-gray-400 text-sm">Level</div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-400">{profile.gems}</div>
            <div className="text-gray-400 text-sm">💎 Gems</div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-400">{profile.gamesWon}</div>
            <div className="text-gray-400 text-sm">🏆 Wins</div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-red-400">{winRate}%</div>
            <div className="text-gray-400 text-sm">Win Rate</div>
          </div>
        </div>

        {/* Inventory */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4">🎒 Inventory</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🛡️</div>
              <div className="text-white font-bold">{profile.shields.gray}</div>
              <div className="text-gray-400 text-sm">Gray Shields</div>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🏆</div>
              <div className="text-white font-bold">{profile.shields.gold}</div>
              <div className="text-gray-400 text-sm">Gold Shields</div>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">💊</div>
              <div className="text-white font-bold">{profile.reviveCards}</div>
              <div className="text-gray-400 text-sm">Revive Cards</div>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">💡</div>
              <div className="text-white font-bold">{profile.helpers}</div>
              <div className="text-gray-400 text-sm">Helpers</div>
            </div>
          </div>
        </div>

        {/* Game Stats */}
        <div>
          <h3 className="text-xl font-bold text-white mb-4">📊 Game Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
              <span className="text-gray-300">Games Played</span>
              <span className="text-white font-bold">{profile.gamesPlayed}</span>
            </div>
            <div className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
              <span className="text-gray-300">Games Won</span>
              <span className="text-white font-bold">{profile.gamesWon}</span>
            </div>
            <div className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
              <span className="text-gray-300">Likes Received</span>
              <span className="text-white font-bold">{profile.likes}</span>
            </div>
            <div className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
              <span className="text-gray-300">Global Ranking</span>
              <span className="text-white font-bold">#{profile.ranking || "Unranked"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
