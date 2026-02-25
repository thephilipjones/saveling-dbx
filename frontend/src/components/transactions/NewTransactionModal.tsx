import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { createTransaction } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import type { ChildSummary, TransactionType } from "@/types";

interface Props {
  children: ChildSummary[];
  onClose: () => void;
  onSuccess: () => void;
}

export function NewTransactionModal({ children, onClose, onSuccess }: Props) {
  const [type, setType] = useState<TransactionType>("DEPOSIT");
  const [childId, setChildId] = useState(children[0]?.id || "");
  const [bucketId, setBucketId] = useState(children[0]?.buckets[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedChild = children.find((c) => c.id === childId);
  const buckets = selectedChild?.buckets || [];

  const handleChildChange = (newChildId: string) => {
    setChildId(newChildId);
    const child = children.find((c) => c.id === newChildId);
    if (child?.buckets.length) setBucketId(child.buckets[0].id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cents = Math.round(parseFloat(amount) * 100);
    if (isNaN(cents) || cents <= 0) {
      setError("Enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      await createTransaction({
        bucket_id: bucketId,
        type,
        amount: cents,
        date: new Date(date).toISOString(),
        note: note || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-sans font-bold">New Transaction</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-danger-red text-sm p-3 rounded-md">{error}</div>
          )}

          <div className="flex gap-2">
            {(["DEPOSIT", "WITHDRAWAL"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`flex-1 py-2.5 rounded-lg font-sans font-semibold text-sm transition-colors ${
                  type === t
                    ? t === "DEPOSIT"
                      ? "bg-success-green text-white"
                      : "bg-danger-red text-white"
                    : "bg-gray-100 text-muted-text hover:bg-gray-200"
                }`}
              >
                {t === "DEPOSIT" ? "Deposit" : "Withdrawal"}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Child</label>
            <select
              value={childId}
              onChange={(e) => handleChildChange(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
            >
              {children.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Bucket</label>
            <select
              value={bucketId}
              onChange={(e) => setBucketId(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
            >
              {buckets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({formatCurrency(b.balance)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-main-text mb-1">Note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-green/50 resize-none"
              rows={2}
              maxLength={500}
              placeholder="e.g. Weekly allowance"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-border rounded-lg font-sans font-semibold text-muted-text hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-primary-green text-white font-sans font-semibold rounded-lg hover:bg-primary-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
