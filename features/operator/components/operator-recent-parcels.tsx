"use client";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOperatorOrders } from "../hooks/use-operator-orders";
import { IncomingParcelsTable } from "./incoming-parcels-table";
import { ParcelRequestState } from "./parcel-request-state";
import { ReceiptFeedback } from "./receipt-feedback";
import { Button } from "@/components/ui/button";

export function OperatorRecentParcels() {
  const { data, error, isLoading, retry } = useOperatorOrders({
    page: 1,
    pageSize: 5,
  });
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Recent Incoming Parcels</CardTitle>
          <Button className="h-auto gap-2 rounded-full bg-[#3D51A3] px-5 py-2.5 text-body-md font-semibold transition-colors hover:bg-[#2F3F82]">
            <Link
            href="/operator/parcels"
            className="text-sm font-medium text-white"
          >
            View all parcels →
          </Link>
          </Button>
        </div>
        <CardDescription>
          Latest SME orders across all statuses.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ReceiptFeedback />
        <ParcelRequestState loading={isLoading} error={error} retry={retry} />
        {data && (
          <>
            {data.orders.length ? (
              <IncomingParcelsTable orders={data.orders} />
            ) : (
              <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                No parcels have been submitted yet.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
