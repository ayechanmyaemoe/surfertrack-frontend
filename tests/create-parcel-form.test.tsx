import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateParcelForm } from "@/features/orders/components/create-parcel-form";
import { useAuthStore } from "@/stores/auth.store";

const { createOrderMock } = vi.hoisted(() => ({ createOrderMock: vi.fn() }));
vi.mock("@/features/orders/api/orders.api", () => ({ createOrder: createOrderMock }));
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
    createOrderMock.mockReset();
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

  it("shows loading feedback while providers are fetched for the selected township", async () => {
    let resolveServices!: (response: Response) => void;
    vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/delivery/cities")) {
        return Promise.resolve(jsonResponse({ cities: locations }));
      }
      if (url.includes("/delivery/services")) {
        return new Promise<Response>(resolve => {
          resolveServices = resolve;
        });
      }
      throw new Error(`Unexpected request: ${url}`);
    }));

    const user = userEvent.setup();
    render(<CreateParcelForm />);
    const townshipSelect = screen.getByLabelText("Township");
    await waitFor(() => expect(within(townshipSelect).getByRole("option", { name: "Bahan" })).toBeTruthy());
    await user.selectOptions(townshipSelect, "Bahan");

    const loadingMessage = await screen.findByText("Loading delivery providers…");
    expect(loadingMessage.closest('[role="status"]')).toBeTruthy();
    resolveServices(jsonResponse({ city: "yangon", services: [] }));
    expect(await screen.findByText(/No providers with an assigned operator/)).toBeTruthy();
  });

  it("shows parcel creation errors in an accessible dialog", async () => {
    const user = userEvent.setup();
    createOrderMock.mockRejectedValueOnce(new Error("Please try again."));
    render(<CreateParcelForm />);

    await user.type(screen.getByLabelText("Recipient name"), "Test recipient");
    await user.type(screen.getByLabelText("Phone number"), "09123456789");
    await user.selectOptions(screen.getByLabelText("Township"), "Bahan");
    await screen.findByText("Bahan Express");
    await user.type(screen.getByLabelText("Delivery address"), "Test address");
    await user.click(screen.getByRole("button", { name: "Create parcel" }));

    const dialog = await screen.findByRole("dialog", { name: "Couldn’t create parcel" });
    expect(within(dialog).getByText("Please try again.")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Got it" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("submits a pre-paid amount and displays the actual amount due at delivery", async () => {
    const user = userEvent.setup();
    createOrderMock.mockResolvedValueOnce({ data: { id: "order-id" } });
    render(<CreateParcelForm />);

    await user.type(screen.getByLabelText("Recipient name"), "Test recipient");
    await user.type(screen.getByLabelText("Phone number"), "09123456789");
    await user.selectOptions(screen.getByLabelText("Township"), "Bahan");
    await screen.findByText("Bahan Express");
    await user.type(screen.getByLabelText("Delivery address"), "Test address");
    await user.clear(screen.getByLabelText("Order amount"));
    await user.type(screen.getByLabelText("Order amount"), "5000");
    await user.click(screen.getByRole("radio", { name: /Pre-paid/ }));
    await user.type(screen.getByLabelText("Amount already paid"), "2000");

    expect(screen.getByText("6,000 MMK")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Create parcel" }));

    await waitFor(() => expect(createOrderMock).toHaveBeenCalledWith(expect.objectContaining({
      codAmount: "5000.00",
      paymentStatus: "PRE_PAID",
      paidAmount: "2000.00",
    })));
  });

  it("uses only the delivery fee as due when the order is fully paid", async () => {
    const user = userEvent.setup();
    createOrderMock.mockResolvedValueOnce({ data: { id: "order-id" } });
    render(<CreateParcelForm />);

    await user.type(screen.getByLabelText("Recipient name"), "Test recipient");
    await user.type(screen.getByLabelText("Phone number"), "09123456789");
    await user.selectOptions(screen.getByLabelText("Township"), "Bahan");
    await screen.findByText("Bahan Express");
    await user.type(screen.getByLabelText("Delivery address"), "Test address");
    await user.clear(screen.getByLabelText("Order amount"));
    await user.type(screen.getByLabelText("Order amount"), "5000");
    await user.click(screen.getByRole("radio", { name: /Fully paid/ }));

    expect(screen.getAllByText("3,000 MMK").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Create parcel" }));
    await waitFor(() => expect(createOrderMock).toHaveBeenCalledWith(expect.objectContaining({
      codAmount: "5000.00",
      paymentStatus: "FULL_PAID",
    })));
    expect(createOrderMock.mock.calls[0][0]).not.toHaveProperty("paidAmount");
  });
});
