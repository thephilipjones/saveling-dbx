import { ShoppingCart, PiggyBank, HandHeart, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Bucket } from "@/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "shopping-cart": ShoppingCart,
  "piggy-bank": PiggyBank,
  "hand-heart": HandHeart,
};

export function BucketCard({ bucket }: { bucket: Bucket }) {
  const Icon = ICON_MAP[bucket.icon_id] || Wallet;

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-border">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-primary-green/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary-green" />
        </div>
        <span className="font-sans font-semibold text-main-text">{bucket.name}</span>
      </div>
      <p className="text-2xl font-sans font-bold text-main-text">
        {formatCurrency(bucket.balance)}
      </p>
    </div>
  );
}
