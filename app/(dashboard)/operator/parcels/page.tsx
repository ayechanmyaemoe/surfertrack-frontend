import { Suspense } from "react";
import { IncomingParcels } from "@/features/operator/components/incoming-parcels";
import { OperatorLoadingSkeleton } from "@/features/operator/components/operator-loading-skeleton";

export const instant = false;
export default function Page() {
  return (
    <Suspense
      fallback={
        <OperatorLoadingSkeleton
          variant="page"
          label="Loading incoming parcels"
        />
      }
    >
      <IncomingParcels />
    </Suspense>
  );
}
