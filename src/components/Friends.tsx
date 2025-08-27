import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function Friends() {
  const [searchId, setSearchId] = useState("");
  const [activeTab, setActiveTab] = useState<"friends" | "requests" | "search">("friends");

  const friends = useQuery(api.friends.getFriends);
  const pendingRequests = useQuery(api.friends.getPendingRequests);
  const searchResult = useQuery(api.friends.searchUserById, 
    searchId.length > 0 ? { searchId } : "skip"
  );

  const sendFriendRequest = useMutation(api.friends.sendFriendRequest);
  const acceptFriendRequest = useMutation(api.friends.acceptFriendRequest);

  const handleSendRequest = async (friendId: string) => {
    try {
      await sendFriendRequest({ friendId: friendId as any });
      toast.success("Friend request sent!");
    } catch (error) {
      toast.error("Failed to send request: " + (error as Error).message);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await acceptFriendRequest({ requestId: requestId as any });
      toast.success("Friend request accepted!");
    } catch (error) {
      toast.error("Failed to accept request");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">👥 Friends</h1>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-black bg-opacity-70 p-2 rounded-lg flex gap-2">
          {[
            { id: "friends", label: "Friends", count: friends?.length || 0 },
            { id: "requests", label: "Requests", count: pendingRequests?.length || 0 },
            { id: "search", label: "Search", count: 0 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-lg font-bold ${
                activeTab === tab.id
                  ? "bg-red-600 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {tab.label} {tab.count > 0 && `(${tab.count})`}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="bg-black bg-opacity-70 p-6 rounded-xl">
        {activeTab === "search" && (
          <div>
            <div className="mb-6">
              <input
                type="text"
                placeholder="Enter User ID to search..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full p-3 bg-gray-700 text-white rounded-lg"
              />
            </div>

            {searchResult && (
              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-white font-bold">{searchResult.username}</h3>
                    <p className="text-gray-400">Level: {searchResult.level}</p>
                    <p className="text-gray-400 text-sm">{searchResult.email}</p>
                  </div>
                  <button
                    onClick={() => handleSendRequest(searchResult.id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                  >
                    Add Friend
                  </button>
                </div>
              </div>
            )}

            {searchId && !searchResult && (
              <div className="text-center text-gray-400">
                No user found with that ID
              </div>
            )}
          </div>
        )}

        {activeTab === "friends" && (
          <div className="space-y-4">
            {friends && friends.length > 0 ? (
              friends.map((friend) => (
                <div key={friend.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <h3 className="text-white font-bold">{friend.username}</h3>
                    <p className="text-gray-400">Level: {friend.level}</p>
                    <span className={`text-sm ${friend.online ? "text-green-400" : "text-gray-500"}`}>
                      {friend.online ? "🟢 Online" : "⚫ Offline"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">
                      💬 Chat
                    </button>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                      🎮 Invite
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400">
                No friends yet. Search for users to add them!
              </div>
            )}
          </div>
        )}

        {activeTab === "requests" && (
          <div className="space-y-4">
            {pendingRequests && pendingRequests.length > 0 ? (
              pendingRequests.map((request) => (
                <div key={request.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <h3 className="text-white font-bold">{request.username}</h3>
                    <p className="text-gray-400">Level: {request.level}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcceptRequest(request.id)}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                    >
                      Accept
                    </button>
                    <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">
                      Decline
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400">
                No pending friend requests
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
