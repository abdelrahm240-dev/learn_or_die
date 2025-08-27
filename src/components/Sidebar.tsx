import { SignOutButton } from "../SignOutButton";

interface SidebarProps {
  activePage: string;
  onPageChange: (page: any) => void;
  gems: number;
}

export function Sidebar({ activePage, onPageChange, gems }: SidebarProps) {
  const menuItems = [
    { id: "home", label: "🏠 Home", icon: "🏠" },
    { id: "friends", label: "👥 Friends", icon: "👥" },
    { id: "store", label: "🛒 Store", icon: "🛒" },
    { id: "profile", label: "👤 Profile", icon: "👤" },
    { id: "leaderboard", label: "🏆 Leaderboard", icon: "🏆" },
    { id: "leveltest", label: "📝 Level Test", icon: "📝" },
  ];

  return (
    <div className="w-80 bg-black bg-opacity-80 p-6 flex flex-col">
      {/* Gems Display */}
      <div className="mb-8 text-center">
        <div className="bg-blue-600 bg-opacity-80 p-4 rounded-lg">
          <span className="text-2xl">💎</span>
          <span className="text-white text-xl font-bold ml-2">{gems}</span>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 space-y-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`w-full p-4 text-left rounded-lg transition-colors ${
              activePage === item.id
                ? "bg-red-600 text-white"
                : "bg-gray-800 bg-opacity-60 text-gray-300 hover:bg-gray-700"
            }`}
          >
            <span className="text-xl mr-3">{item.icon}</span>
            {item.label.split(" ").slice(1).join(" ")}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="mt-8">
        <SignOutButton />
      </div>
    </div>
  );
}
