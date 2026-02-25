import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, X, Check } from "lucide-react";
import { getProfiles, getBuckets, createBucket, updateBucket, deleteBucket } from "@/services/api";
import type { Profile, Bucket } from "@/types";

export function BucketSettings() {
  const [children, setChildren] = useState<Profile[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getProfiles().then((profiles) => {
      const kids = profiles.filter((p) => p.type === "CHILD");
      setChildren(kids);
      if (kids.length > 0) setSelectedChild(kids[0].id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    getBuckets(selectedChild).then(setBuckets);
  }, [selectedChild]);

  const loadBuckets = () => {
    if (selectedChild) getBuckets(selectedChild).then(setBuckets);
  };

  const handleCreate = async () => {
    if (!newName.trim() || !selectedChild) return;
    setError("");
    try {
      await createBucket(selectedChild, newName.trim());
      setNewName("");
      setShowCreate(false);
      loadBuckets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await updateBucket(id, { name: editName.trim() });
      setEditingId(null);
      loadBuckets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete bucket "${name}"? Balance must be zero.`)) return;
    setError("");
    try {
      await deleteBucket(id);
      loadBuckets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  };

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-green" /></div>;
  }

  if (children.length === 0) {
    return <p className="text-muted-text text-center py-8">Add a child profile first to manage buckets.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-main-text mb-1">Select Child</label>
        <select
          value={selectedChild}
          onChange={(e) => setSelectedChild(e.target.value)}
          className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
        >
          {children.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="bg-red-50 text-danger-red text-sm p-3 rounded-md">{error}</div>}

      {buckets.map((b) => (
        <div key={b.id} className="bg-white rounded-lg p-4 border border-border flex items-center justify-between">
          {editingId === b.id ? (
            <div className="flex items-center gap-2 flex-1">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="px-3 py-1.5 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-green/50"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleUpdate(b.id)}
              />
              <button onClick={() => handleUpdate(b.id)} className="p-1 text-success-green hover:bg-green-50 rounded">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={() => setEditingId(null)} className="p-1 text-muted-text hover:bg-gray-100 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <span className="font-semibold text-main-text">{b.name}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { setEditingId(b.id); setEditName(b.name); }}
                  className="p-2 hover:bg-gray-100 rounded-md text-muted-text"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(b.id, b.name)} className="p-2 hover:bg-red-50 rounded-md text-danger-red">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      ))}

      {showCreate ? (
        <div className="bg-white rounded-lg p-4 border border-border space-y-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Bucket name"
            className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
            autoFocus
          />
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
          Add New Bucket
        </button>
      )}
    </div>
  );
}
