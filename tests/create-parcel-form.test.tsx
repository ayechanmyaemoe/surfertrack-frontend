import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateParcelForm } from "@/features/orders/components/create-parcel-form";
import { useAuthStore } from "@/stores/auth.store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const locationIds = {
  yangon: "990e8400-e29b-41d4-a716-446655440000",
  bahan: "aa0e8400-e29b-41d4-a716-446655440000",
  tamwe: "bb0e8400-e29b-41d4-a716-446655440000",
  mandalay: "cc0e8400-e29b-41d4-a716-446655440000",
  amarapura: "dd0e8400-e29b-41d4-a716-446655440000",
};

const locations = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    name: "yangon",
    townships: [
      { id: locationIds.bahan, name: "Bahan" },
      { id: locationIds.tamwe, name: "Tamwe" },
    ],
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440000",
    name: "mandalay",
    townships: [{ id: locationIds.amarapura, name: "Amarapura" }],
  },
];

function jsonResponse(data: unknown) {
  return new Response(JSON.stringify({ success: true, data }), { status: 200 });
}

describe("create parcel location selectors", () => {
  beforeEach(() => {
    useAuthStore.getState().setUser({
      id: "770e8400-e29b-41d4-a716-446655440000",
      role: "SME",
      fullName: "Test Shop",
      phone: null,
    });
    vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/delivery/cities")) {
        return Promise.resolve(jsonResponse({ cities: locations }));
      }
      if (url.includes("/delivery/services")) {
        const query = new URL(url, "http://localhost").searchParams;
        const city = query.get("city") ?? "";
        const townshipId = query.get("townshipId");
        const name = townshipId === locationIds.bahan
          ? "Bahan Express"
          : townshipId === locationIds.amarapura
            ? "Amarapura Express"
            : null;
        const services = name ? [{
          id: "ee0e8400-e29b-41d4-a716-446655440000",
          name,
          city,
          fee: "3000",
          currency: "MMK",
        }] : [];
        return Promise.resolve(jsonResponse({ city, services }));
      }
      throw new Error(`Unexpected request: ${url}`);
    }));
  });

  afterEach(() => {
    cleanup();
    useAuthStore.getState().clearUser();
    vi.unstubAllGlobals();
  });

  it("loads township options for the selected city and clears them when the city changes", async () => {
    const user = userEvent.setup();
    render(<CreateParcelForm />);

    const citySelect = screen.getByLabelText("Destination city");
    const townshipSelect = screen.getByLabelText("Township");
    await waitFor(() => expect((citySelect as HTMLSelectElement).value).toBe("Yangon"));
    expect(within(townshipSelect).getByRole("option", { name: "Bahan" })).toBeTruthy();

    await user.selectOptions(townshipSelect, "Bahan");
    expect(await screen.findByText("Bahan Express")).toBeTruthy();

    await user.selectOptions(citySelect, "Mandalay");
    expect(within(townshipSelect).getByRole("option", { name: "Amarapura" })).toBeTruthy();
    expect(within(townshipSelect).queryByRole("option", { name: "Bahan" })).toBeNull();
    expect(screen.queryByText("Select township.")).toBeNull();

    await user.selectOptions(townshipSelect, "Amarapura");
    expect(await screen.findByText("Amarapura Express")).toBeTruthy();
    expect(screen.queryByText("Bahan Express")).toBeNull();

    await user.selectOptions(citySelect, "Yangon");
    expect((townshipSelect as HTMLSelectElement).value).toBe("");
    expect(screen.queryByText("Select township.")).toBeNull();
    expect(within(townshipSelect).getByRole("option", { name: "Tamwe" })).toBeTruthy();
  });
});
