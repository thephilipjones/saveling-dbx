import { DollarSign, LogOut, Settings, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

export function Header() {
  const { activeProfile, familyName, logout, clearProfile } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSwitchProfile = () => {
    clearProfile();
    navigate("/auth/profile-picker");
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-9 h-9 bg-primary-green rounded-full flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-sans font-bold text-main-text">Saveling</span>
        </button>

        {activeProfile && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-text hidden sm:inline">
              {familyName} &middot; {activeProfile.name}
            </span>
            {activeProfile.type === "ADULT" && (
              <button
                onClick={() => navigate("/settings")}
                className="p-2 rounded-md hover:bg-gray-100 text-muted-text"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={handleSwitchProfile}
              className="p-2 rounded-md hover:bg-gray-100 text-muted-text"
              title="Switch Profile"
            >
              <Users className="w-5 h-5" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-md hover:bg-gray-100 text-muted-text"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
