import { useEffect, useState } from "react";
import { User, Baby, Plus, Pencil, Trash2, Loader2, X, Check } from "lucide-react";
import { getProfiles, createProfile, updateProfile, deleteProfile } from "@/services/api";
import type { Profile, UserType } from "@/types";

export function ProfileSettings() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<UserType>("CHILD");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    getProfiles().then(setProfiles).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setError("");
    try {
      await createProfile(newName.trim(), newType);
      setNewName("");
      setShowCreate(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await updateProfile(id, editName.trim());
      setEditingId(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete profile "${name}"? This action cannot be undone.`)) return;
    try {
      await deleteProfile(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-green" /></div>;
  }

  return (
    <div className="space-y-4">
      {error && <div className="bg-red-50 text-danger-red text-sm p-3 rounded-md">{error}</div>}

      {profiles.map((p) => (
        <div key={p.id} className="bg-white rounded-lg p-4 border border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-green/10 flex items-center justify-center">
              {p.type === "ADULT" ? <User className="w-5 h-5 text-primary-green" /> : <Baby className="w-5 h-5 text-primary-green" />}
            </div>
            {editingId === p.id ? (
              <div className="flex items-center gap-2">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="px-3 py-1.5 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-green/50"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleUpdate(p.id)}
                />
                <button onClick={() => handleUpdate(p.id)} className="p-1 text-success-green hover:bg-green-50 rounded">
                  <Check className="w-4 h-4" />
                </button>
                <button onClick={() => setEditingId(null)} className="p-1 text-muted-text hover:bg-gray-100 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <span className="font-semibold text-main-text">{p.name}</span>
                <span className="text-xs text-muted-text ml-2 capitalize">{p.type.toLowerCase()}</span>
              </div>
            )}
          </div>
          {editingId !== p.id && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setEditingId(p.id); setEditName(p.name); }}
                className="p-2 hover:bg-gray-100 rounded-md text-muted-text"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(p.id, p.name)} className="p-2 hover:bg-red-50 rounded-md text-danger-red">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ))}

      {showCreate ? (
        <div className="bg-white rounded-lg p-4 border border-border space-y-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Profile name"
            className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
            autoFocus
          />
          <div className="flex gap-2">
            {(["ADULT", "CHILD"] as UserType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setNewType(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  newType === t ? "bg-primary-green text-white" : "bg-gray-100 text-muted-text"
                }`}
              >
                {t === "ADULT" ? "Adult" : "Child"}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowCreate(false)} className="flex-1 py-2 border border-border rounded-lg text-muted-text hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleCreate} className="flex-1 py-2 bg-primary-green text-white rounded-lg hover:bg-primary-green-dark font-semibold">
              Add
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          className="w-full py-3 border-2 border-dashed border-border rounded-lg text-muted-text hover:border-primary-green hover:text-primary-green transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add New Profile
        </button>
      )}
    </div>
  );
}
