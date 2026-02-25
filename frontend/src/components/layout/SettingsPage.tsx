import { useState } from "react";
import { PageLayout } from "./PageLayout";
import { ProfileSettings } from "@/components/profiles/ProfileSettings";
import { BucketSettings } from "@/components/buckets/BucketSettings";

type Tab = "profiles" | "buckets";

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profiles");

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>

        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6">
          {([
            { id: "profiles" as Tab, label: "Profiles" },
            { id: "buckets" as Tab, label: "Buckets" },
          ]).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 rounded-md font-sans font-semibold text-sm transition-colors ${
                tab === t.id
                  ? "bg-white text-main-text shadow-sm"
                  : "text-muted-text hover:text-main-text"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "profiles" ? <ProfileSettings /> : <BucketSettings />}
      </div>
    </PageLayout>
  );
}
