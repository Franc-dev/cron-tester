export type JobCategory = "maintenance" | "data" | "notifications" | "other" | string;

export interface ExternalJob {
  id: string;
  name: string;
  description: string;
  category: JobCategory;
  url: string;
  token?: string;
}

export const externalJobs: ExternalJob[] = [
  {
    id: "db-backup",
    name: "Nightly DB Backup",
    description: "Runs the Postgres logical backup pipeline.",
    category: "maintenance",
    url: "https://example.com/api/jobs/db-backup",
  },
  {
    id: "billing-sync",
    name: "Billing Sync",
    description: "Syncs Stripe invoices back to the data warehouse.",
    category: "data",
    url: "https://example.com/api/jobs/billing-sync",
  },
];

