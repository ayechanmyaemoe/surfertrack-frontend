"use client";

import { useEffect, useState } from "react";
import { fetchDeliveryServices } from "../api/delivery.api";
import type { DeliveryServicesData } from "../schemas/delivery.schema";

export function useDeliveryServices(city: string | null, townshipId: string | null) {
  const [data, setData] = useState<DeliveryServicesData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolvedCity, setResolvedCity] = useState<string | null>(null);
  const [resolvedTownshipId, setResolvedTownshipId] = useState<string | null>(null);

  useEffect(() => {
    if (!city || !townshipId) return;
    let active = true;
    fetchDeliveryServices(city, townshipId)
      .then(result => {
        if (active) {
          setData(result);
          setError(null);
          setResolvedCity(city);
          setResolvedTownshipId(townshipId);
          setIsLoading(false);
        }
      })
      .catch(err => {
        if (active) {
          setError(err instanceof Error ? err.message : "FAILED");
          setResolvedCity(city);
          setResolvedTownshipId(townshipId);
          setIsLoading(false);
        }
      })
      ;
    return () => {
      active = false;
    };
  }, [city, townshipId]);

  return {
    data: city && townshipId && resolvedCity === city && resolvedTownshipId === townshipId ? data : null,
    isLoading: Boolean(city && townshipId && (resolvedCity !== city || resolvedTownshipId !== townshipId)) || isLoading,
    error: city && townshipId && resolvedCity === city && resolvedTownshipId === townshipId ? error : null,
  };
}
