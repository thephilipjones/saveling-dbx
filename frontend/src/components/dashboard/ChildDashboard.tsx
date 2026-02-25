import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getChildDashboard } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { PageLayout } from "@/components/layout/PageLayout";
import { BucketCard } from "./BucketCard";
import { TransactionTable } from "./TransactionTable";
import type { ChildDashboardData } from "@/types";

export function ChildDashboard() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ChildDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getChildDashboard(id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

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
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Hi, {data.name}!</h1>
          <p className="text-muted-text mt-1">
            You have {formatCurrency(data.total_balance)} saved up
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {data.buckets.map((bucket) => (
            <BucketCard key={bucket.id} bucket={bucket} />
          ))}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">What's New?</h2>
          <div className="bg-white rounded-xl shadow-sm border border-border">
            <TransactionTable transactions={data.recent_transactions} />
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
