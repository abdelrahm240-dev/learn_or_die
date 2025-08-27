import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function Store() {
  const storeItems = useQuery(api.store.getStoreItems);
  const profile = useQuery(api.profiles.getProfile);
  const purchaseItem = useMutation(api.store.purchaseItem);

  const handlePurchase = async (itemType: any, quantity: number = 1) => {
    try {
      await purchaseItem({ itemType, quantity });
      toast.success("Purchase successful!");
    } catch (error) {
      toast.error("Purchase failed: " + (error as Error).message);
    }
  };

  if (!storeItems || !profile) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">🛒 Store</h1>
        <div className="bg-blue-600 bg-opacity-80 p-4 rounded-lg inline-block">
          <span className="text-2xl">💎</span>
          <span className="text-white text-xl font-bold ml-2">{profile.gems} Gems</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {storeItems.map((item) => (
          <div key={item.id} className="bg-black bg-opacity-70 p-6 rounded-xl border-2 border-gray-600">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">
                {item.id === "gray_shield" && "🛡️"}
                {item.id === "gold_shield" && "🏆"}
                {item.id === "revive_card" && "💊"}
                {item.id === "helper" && "💡"}
              </div>
              <h3 className="text-2xl font-bold text-white">{item.name}</h3>
              <p className="text-gray-300 mt-2">{item.description}</p>
            </div>

            <div className="text-center">
              <div className="text-xl font-bold text-yellow-400 mb-4">
                💎 {item.price} Gems
              </div>
              <button
                onClick={() => handlePurchase(item.id)}
                disabled={profile.gems < item.price}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
              >
                {profile.gems >= item.price ? "Purchase" : "Not enough gems"}
              </button>
            </div>

            {/* Show current inventory */}
            <div className="mt-4 text-center text-sm text-gray-400">
              You have: {
                item.id === "gray_shield" ? profile.shields.gray :
                item.id === "gold_shield" ? profile.shields.gold :
                item.id === "revive_card" ? profile.reviveCards :
                item.id === "helper" ? profile.helpers : 0
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
