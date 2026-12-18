import { Suspense } from "react";
import { WarehouseManagement } from "@/features/operator/components/warehouse-management";
import { OperatorLoadingSkeleton } from "@/features/operator/components/operator-loading-skeleton";
export const instant = false;
export default function Page() {
  return (
    <Suspense
      fallback={
        <OperatorLoadingSkeleton variant="page" label="Loading warehouse" />
      }
    >
      <WarehouseManagement />
    </Suspense>
  );
}
