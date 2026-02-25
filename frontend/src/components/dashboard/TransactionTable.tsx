import { formatCurrency, formatDate } from "@/lib/utils";
import type { Transaction } from "@/types";

interface Props {
  transactions: Transaction[];
  showChild?: boolean;
}

export function TransactionTable({ transactions, showChild = false }: Props) {
  if (transactions.length === 0) {
    return <p className="text-muted-text text-center py-8">No transactions yet</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border text-left">
            {showChild && <th className="py-3 px-4 text-sm font-sans font-semibold text-muted-text">Child</th>}
            <th className="py-3 px-4 text-sm font-sans font-semibold text-muted-text">Bucket</th>
            <th className="py-3 px-4 text-sm font-sans font-semibold text-muted-text">Note</th>
            <th className="py-3 px-4 text-sm font-sans font-semibold text-muted-text">Date</th>
            <th className="py-3 px-4 text-sm font-sans font-semibold text-muted-text text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((txn) => (
            <tr key={txn.id} className="border-b border-border/50 hover:bg-gray-50">
              {showChild && (
                <td className="py-3 px-4 text-sm">{txn.child_name || "—"}</td>
              )}
              <td className="py-3 px-4 text-sm">{txn.bucket_name || "—"}</td>
              <td className="py-3 px-4 text-sm text-muted-text">{txn.note || "—"}</td>
              <td className="py-3 px-4 text-sm text-muted-text">{formatDate(txn.date)}</td>
              <td
                className={`py-3 px-4 text-sm font-semibold text-right ${
                  txn.type === "DEPOSIT" ? "text-success-green" : "text-danger-red"
                }`}
              >
                {txn.type === "DEPOSIT" ? "+" : "−"}
                {formatCurrency(txn.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
