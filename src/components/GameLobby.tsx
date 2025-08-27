import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface GameLobbyProps {
  roomId: string | null;
  onBack: () => void;
}

interface InvitedFriend {
  id: string;
  username: string;
  level: string;
}

export function GameLobby({ roomId, onBack }: GameLobbyProps) {
  const [showOptions, setShowOptions] = useState(!roomId);
  const [selectedPlayers, setSelectedPlayers] = useState<number>(2);
  const [roomPassword, setRoomPassword] = useState("");
  const [joinRoomId, setJoinRoomId] = useState("");
  const [joinPassword, setJoinPassword] = useState("");
  const [friendId, setFriendId] = useState("");
  const [invitedFriends, setInvitedFriends] = useState<InvitedFriend[]>([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);

  const createRoom = useMutation(api.games.createRoom);
  const joinRoom = useMutation(api.games.joinRoom);
  const findRandomMatch = useMutation(api.games.findRandomMatch);
  const searchUser = useQuery(api.friends.searchUserById, 
    friendId.length > 0 ? { searchId: friendId } : "skip"
  );
  const currentProfile = useQuery(api.profiles.getProfile);

  const handleCreateRoom = async () => {
    try {
      const result = await createRoom({
        maxPlayers: selectedPlayers,
        password: roomPassword || undefined,
      });
      toast.success(`Room created: ${result.roomId}`);
      setShowOptions(false);
    } catch (error) {
      toast.error("Failed to create room");
    }
  };

  const handleJoinRoom = async () => {
    try {
      await joinRoom({
        roomId: joinRoomId,
        password: joinPassword || undefined,
      });
      toast.success("Joined room successfully");
      setShowOptions(false);
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  const handleRandomMatch = async () => {
    try {
      const result = await findRandomMatch({ maxPlayers: selectedPlayers });
      if (result.joined) {
        toast.success(`Joined room: ${result.roomId}`);
      } else {
        toast.success(`Created room: ${result.roomId}`);
      }
      setShowOptions(false);
    } catch (error) {
      toast.error("Failed to find match");
    }
  };

  const handleAddFriend = () => {
    if (!friendId.trim()) {
      toast.error("Please enter a friend ID");
      return;
    }

    if (!searchUser) {
      toast.error("ID غير صحيح");
      return;
    }

    // Check if friend is already invited
    if (invitedFriends.some(friend => friend.id === searchUser.id)) {
      toast.error("Friend already added to room");
      return;
    }

    // Check if trying to add themselves
    if (currentProfile && searchUser.id === currentProfile.userId) {
      toast.error("Cannot add yourself to the room");
      return;
    }

    const newFriend: InvitedFriend = {
      id: searchUser.id,
      username: searchUser.username,
      level: searchUser.level,
    };

    setInvitedFriends([...invitedFriends, newFriend]);
    setFriendId("");
    toast.success("تمت إضافة صديقك بنجاح ✅");
  };

  const handleRemoveFriend = (friendId: string) => {
    setInvitedFriends(invitedFriends.filter(friend => friend.id !== friendId));
    toast.success("Friend removed from room");
  };

  const handleStartGameWithFriends = async () => {
    try {
      const totalPlayers = invitedFriends.length + 1; // +1 for current user
      const result = await createRoom({
        maxPlayers: Math.max(totalPlayers, 2),
        password: roomPassword || undefined,
      });
      
      // TODO: Send invitations to friends (this would require additional backend logic)
      toast.success(`Room created: ${result.roomId}. Share this ID with your friends!`);
      setShowOptions(false);
    } catch (error) {
      toast.error("Failed to create room");
    }
  };

  if (showCreateRoom) {
    return (
      <div className="min-h-full bg-cover bg-center bg-no-repeat flex items-center justify-center"
           style={{ backgroundImage: 'url(https://drive.google.com/uc?export=download&id=1ushqn4hmxIciMLBsNHUKYe1fwH0f4Bk8)' }}>
        <div className="bg-black bg-opacity-80 p-8 rounded-2xl max-w-2xl w-full">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-white mb-4">Create Room with Friends</h2>
            <button
              onClick={() => setShowCreateRoom(false)}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
            >
              ← Back
            </button>
          </div>

          {/* User ID Display */}
          {currentProfile && (
            <div className="mb-6 text-center">
              <div className="bg-blue-600 bg-opacity-80 p-4 rounded-lg">
                <p className="text-white text-sm mb-2">يمكنك مشاركة ID الخاص بك لدعوة أصدقائك</p>
                <p className="text-white font-bold text-lg">Your ID: {currentProfile.userId}</p>
              </div>
            </div>
          )}

          {/* Add Friend Section */}
          <div className="mb-6">
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Invite Friends</h3>
              
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="أدخل ID صديقك"
                  value={friendId}
                  onChange={(e) => setFriendId(e.target.value)}
                  className="flex-1 p-3 bg-gray-700 text-white rounded-lg"
                />
                <button
                  onClick={handleAddFriend}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg whitespace-nowrap"
                >
                  Add Friend to Room
                </button>
              </div>

              {/* Friend Preview */}
              {friendId && searchUser && (
                <div className="bg-gray-700 p-3 rounded-lg mb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-bold">{searchUser.username}</p>
                      <p className="text-gray-400 text-sm">Level: {searchUser.level}</p>
                    </div>
                    <span className="text-green-400">✓ Found</span>
                  </div>
                </div>
              )}

              {friendId && !searchUser && friendId.length > 0 && (
                <div className="bg-red-600 bg-opacity-20 p-3 rounded-lg mb-4">
                  <p className="text-red-400">ID غير صحيح</p>
                </div>
              )}
            </div>
          </div>

          {/* Invited Friends List */}
          {invitedFriends.length > 0 && (
            <div className="mb-6">
              <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-white mb-4">
                  Invited Friends ({invitedFriends.length})
                </h3>
                <div className="space-y-3">
                  {invitedFriends.map((friend) => (
                    <div key={friend.id} className="bg-gray-700 p-3 rounded-lg flex items-center justify-between">
                      <div>
                        <p className="text-white font-bold">{friend.username}</p>
                        <p className="text-gray-400 text-sm">Level: {friend.level}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveFriend(friend.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Room Settings */}
          <div className="mb-6">
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Room Settings</h3>
              
              <div className="mb-4">
                <label className="block text-white mb-2">Room Password (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter password"
                  value={roomPassword}
                  onChange={(e) => setRoomPassword(e.target.value)}
                  className="w-full p-3 bg-gray-700 text-white rounded-lg"
                />
              </div>

              <div className="mb-4">
                <label className="block text-white mb-2">Max Players</label>
                <div className="flex gap-2">
                  {[2, 4, 7].map((count) => (
                    <button
                      key={count}
                      onClick={() => setSelectedPlayers(count)}
                      className={`px-4 py-2 rounded-lg font-bold ${
                        selectedPlayers === count
                          ? "bg-red-600 text-white"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Start Game Button */}
          <div className="text-center">
            <button
              onClick={handleStartGameWithFriends}
              className="w-full px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-xl font-bold rounded-lg"
            >
              Start Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showOptions) {
    return (
      <div className="min-h-full bg-cover bg-center bg-no-repeat flex items-center justify-center"
           style={{ backgroundImage: 'url(https://drive.google.com/uc?export=download&id=1IwTQR4Qi_4eVzogu26jeta37ES-AZPjl)' }}>
        <div className="bg-black bg-opacity-80 p-8 rounded-2xl max-w-2xl w-full">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-white mb-4">Choose Game Mode</h2>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
            >
              ← Back
            </button>
          </div>

          {/* Player Count Selection */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white mb-4">Number of Players</h3>
            <div className="flex gap-4 justify-center">
              {[2, 4, 7].map((count) => (
                <button
                  key={count}
                  onClick={() => setSelectedPlayers(count)}
                  className={`px-6 py-3 rounded-lg font-bold text-xl ${
                    selectedPlayers === count
                      ? "bg-red-600 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  {count} Players
                </button>
              ))}
            </div>
          </div>

          {/* Game Options */}
          <div className="space-y-6">
            {/* Create Room with Friends */}
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Create Room with Friends</h3>
              <p className="text-gray-300 mb-4">Invite your friends to play together</p>
              <button
                onClick={() => setShowCreateRoom(true)}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg"
              >
                Create Room with Friends
              </button>
            </div>

            {/* Create Room */}
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Create Public Room</h3>
              <input
                type="text"
                placeholder="Room Password (optional)"
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                className="w-full p-3 bg-gray-700 text-white rounded-lg mb-4"
              />
              <button
                onClick={handleCreateRoom}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg"
              >
                Create Room
              </button>
            </div>

            {/* Join Room */}
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Join Room</h3>
              <input
                type="text"
                placeholder="Room ID"
                value={joinRoomId}
                onChange={(e) => setJoinRoomId(e.target.value)}
                className="w-full p-3 bg-gray-700 text-white rounded-lg mb-4"
              />
              <input
                type="text"
                placeholder="Password (if required)"
                value={joinPassword}
                onChange={(e) => setJoinPassword(e.target.value)}
                className="w-full p-3 bg-gray-700 text-white rounded-lg mb-4"
              />
              <button
                onClick={handleJoinRoom}
                className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg"
              >
                Join Room
              </button>
            </div>

            {/* Random Match */}
            <div className="bg-gray-800 bg-opacity-60 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-4">Random Match</h3>
              <button
                onClick={handleRandomMatch}
                className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg"
              >
                Find Random Match
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex items-center justify-center">
      <div className="bg-black bg-opacity-80 p-8 rounded-2xl">
        <h2 className="text-3xl font-bold text-white text-center mb-8">
          Waiting for players...
        </h2>
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
      </div>
    </div>
  );
}
