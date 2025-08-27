import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Leaderboard() {
  const leaderboard = useQuery(api.profiles.getLeaderboard);

  if (!leaderboard) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">🏆 Global Leaderboard</h1>
        <p className="text-gray-300">Top players worldwide</p>
      </div>

      <div className="bg-black bg-opacity-70 p-6 rounded-xl">
        <div className="space-y-4">
          {leaderboard.map((player, index) => (
            <div
              key={player._id}
              className={`p-4 rounded-lg flex items-center justify-between ${
                index < 3
                  ? "bg-gradient-to-r from-yellow-600 to-yellow-800"
                  : "bg-gray-800"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="text-2xl font-bold text-white w-8">
                  {index === 0 && "🥇"}
                  {index === 1 && "🥈"}
                  {index === 2 && "🥉"}
                  {index > 2 && `#${index + 1}`}
                </div>
                
                <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center text-xl">
                  👤
                </div>
                
                <div>
                  <h3 className="text-white font-bold text-lg">{player.username}</h3>
                  <p className="text-gray-300 text-sm">Level {player.level}</p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-white font-bold">
                  {player.gamesWon} wins
                </div>
                <div className="text-gray-300 text-sm">
                  {player.gamesPlayed > 0 
                    ? `${((player.gamesWon / player.gamesPlayed) * 100).toFixed(1)}% win rate`
                    : "No games played"
                  }
                </div>
                <div className="text-yellow-400 text-sm">
                  💎 {player.gems} gems
                </div>
              </div>
            </div>
          ))}

          {leaderboard.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              No players on the leaderboard yet. Be the first!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
