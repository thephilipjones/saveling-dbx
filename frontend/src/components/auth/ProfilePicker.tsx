import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Baby, Loader2 } from "lucide-react";
import { getProfiles } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import type { Profile } from "@/types";

export function ProfilePicker() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const { setActiveProfile, familyName } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    getProfiles()
      .then(setProfiles)
      .catch(() => navigate("/auth/login"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleSelect = (profile: Profile) => {
    setActiveProfile(profile);
    if (profile.type === "ADULT") {
      navigate("/dashboard");
    } else {
      navigate(`/dashboard/child/${profile.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-beige flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-green" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-beige flex items-center justify-center px-4">
      <div className="w-full max-w-lg text-center">
        <h1 className="text-3xl font-sans font-bold text-main-text mb-2">
          Who's using Saveling?
        </h1>
        <p className="text-muted-text mb-8">{familyName}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              onClick={() => handleSelect(profile)}
              className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl hover:scale-105 transition-all flex flex-col items-center gap-3 group"
            >
              <div className="w-16 h-16 rounded-full bg-primary-green/10 flex items-center justify-center group-hover:bg-primary-green/20 transition-colors">
                {profile.type === "ADULT" ? (
                  <User className="w-8 h-8 text-primary-green" />
                ) : (
                  <Baby className="w-8 h-8 text-primary-green" />
                )}
              </div>
              <span className="font-sans font-semibold text-main-text">{profile.name}</span>
              <span className="text-xs text-muted-text capitalize">{profile.type.toLowerCase()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
