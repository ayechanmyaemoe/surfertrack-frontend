import Link from "next/link";
import { Button } from "@/components/ui/button";
import { OperatorLoadingSkeleton } from "./operator-loading-skeleton";
type LoadingVariant = "table" | "details" | "metrics";
export function ParcelRequestState({ loading, error, retry, loadingMessage = "Loading parcels…", loadingVariant = "table" }: { loading?: boolean; error?: string; retry: () => void; loadingMessage?: string; loadingVariant?: LoadingVariant }) {
  if (loading) return <OperatorLoadingSkeleton variant={loadingVariant} label={loadingMessage} />;
  if (error) return <div role="alert" className="space-y-3 rounded-xl border bg-card p-6"><p>{error}</p><div className="flex gap-3"><Button variant="outline" onClick={retry}>Try again</Button>{error.includes("Sign in") && <Link href="/login" className="text-sm underline">Sign in</Link>}</div></div>;
  return null;
}
