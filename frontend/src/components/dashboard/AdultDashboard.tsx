import { useEffect, useState } from "react";
import { Loader2, Plus, DollarSign } from "lucide-react";
import { getAdultDashboard } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { PageLayout } from "@/components/layout/PageLayout";
import { BucketCard } from "./BucketCard";
import { TransactionTable } from "./TransactionTable";
import { NewTransactionModal } from "@/components/transactions/NewTransactionModal";
import type { DashboardData } from "@/types";

export function AdultDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTxnModal, setShowTxnModal] = useState(false);

  const loadDashboard = () => {
    setLoading(true);
    getAdultDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadDashboard(); }, []);

  if (loading || !data) {
    return (
      <PageLayout>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary-green" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Family Dashboard</h1>
          <div className="flex items-center gap-2 mt-2">
            <DollarSign className="w-5 h-5 text-primary-green" />
            <span className="text-xl font-sans font-semibold text-primary-green">
              {formatCurrency(data.family_total)}
            </span>
            <span className="text-muted-text">total across all children</span>
          </div>
        </div>
        <button
          onClick={() => setShowTxnModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-green text-white font-sans font-semibold rounded-lg hover:bg-primary-green-dark transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </button>
      </div>

      {data.children.length === 0 ? (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-border text-center">
          <p className="text-muted-text text-lg">No children added yet.</p>
          <p className="text-muted-text mt-2">Go to Settings to add child profiles.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {data.children.map((child) => (
            <div key={child.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{child.name}</h2>
                <span className="text-muted-text font-sans">
                  Total: {formatCurrency(child.total_balance)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {child.buckets.map((bucket) => (
                  <BucketCard key={bucket.id} bucket={bucket} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
        <div className="bg-white rounded-xl shadow-sm border border-border">
          <TransactionTable transactions={data.recent_transactions} showChild />
        </div>
      </div>

      {showTxnModal && (
        <NewTransactionModal
          children={data.children}
          onClose={() => setShowTxnModal(false)}
          onSuccess={loadDashboard}
        />
      )}
    </PageLayout>
  );
}
