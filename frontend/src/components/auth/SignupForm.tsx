import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { DollarSign, Loader2 } from "lucide-react";
import { register } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";

export function SignupForm() {
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [adultName, setAdultName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await register({
        handle,
        display_name: displayName,
        password,
        adult_name: adultName,
      });
      setAuth(res.token, res.family_id, res.family_display_name);
      navigate("/auth/profile-picker");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-beige flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-green rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-sans font-bold text-main-text">Create Your Family Vault</h1>
          <p className="text-muted-text mt-2">Start teaching financial literacy today</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 space-y-5">
          {error && (
            <div className="bg-red-50 text-danger-red text-sm p-3 rounded-md">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Family Handle</label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50 focus:border-primary-green"
              placeholder="e.g. smiths"
              required
              minLength={3}
              maxLength={30}
            />
            <p className="text-xs text-muted-text mt-1">Lowercase letters, numbers, and hyphens only</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Family Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50 focus:border-primary-green"
              placeholder="e.g. The Smiths"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Your Name</label>
            <input
              type="text"
              value={adultName}
              onChange={(e) => setAdultName(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50 focus:border-primary-green"
              placeholder="e.g. Philip"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Family Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50 focus:border-primary-green"
              required
              minLength={4}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-green text-white font-sans font-semibold rounded-lg hover:bg-primary-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Family Vault
          </button>
        </form>

        <p className="text-center mt-6 text-muted-text">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-primary-green font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
