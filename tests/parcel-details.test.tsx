import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParcelDetailsContent } from "@/features/parcels/components/parcel-details-content";
import { ParcelDetailsView } from "@/features/parcels/components/parcel-details-view";
import { createParcelReceiptHtml } from "@/features/parcels/lib/parcel-receipt";

const orderId = "3d0f2b7c-8a51-4c62-9f10-5b6c7d8e9f00";
const orderCode = "POAABBCCDDEEFF0011";

const detailPayload = {
  success: true,
  data: {
    id: orderId,
    orderCode,
    ownerId: "550e8400-e29b-41d4-a716-446655440001",
    operatorId: "550e8400-e29b-41d4-a716-446655440099",
    destinationCity: "yangon",
    deliveryProviderId: "550e8400-e29b-41d4-a716-446655440098",
    deliveryProvider: { id: "550e8400-e29b-41d4-a716-446655440098", name: "Shwe Express" },
    deliveryFee: "3500.00",
    recipientName: "Aye Chan Myae Moe",
    phoneNumber: "092388",
    township: "Bahan",
    deliveryAddress: "Tower A Pin Lon Hteik Htar Condo",
    parcelWeight: "1.0",
    parcelWeightUnit: "kg",
    codAmount: "1000",
    paymentStatus: "COD",
    paidAmount: "0",
    amountDueOnDelivery: "4500",
    currency: "MMK",
    senderName: "May Boutique",
    deliveryInstructions: null,
    status: "CREATED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    owner: { id: "550e8400-e29b-41d4-a716-446655440001", fullName: "May Boutique", phone: "09123456789" },
    operator: { id: "550e8400-e29b-41d4-a716-446655440099", fullName: "Shwe Express", phone: "09123456789" },
  },
};

const statusPayload = {
  success: true,
  data: {
    id: orderId,
    orderCode,
    status: "CREATED",
    timeline: [
      { status: "CREATED", previousStatus: null, note: null, createdAt: new Date().toISOString() },
    ],
  },
};

const qrPayload = {
  success: true,
  data: {
    id: orderId,
    orderCode,
    qr: {
      identifier: "a".repeat(64),
      imageDataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
    },
  },
};

function stubParcelApi() {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.includes("/status")) {
      return new Response(JSON.stringify(statusPayload), { status: 200 });
    }
    if (url.endsWith("/qr")) {
      return new Response(JSON.stringify(qrPayload), { status: 200 });
    }
    return new Response(JSON.stringify(detailPayload), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Parcel details content", () => {
  it("renders the shipment overview, timeline, QR label and costs from props", () => {
    render(
      <ParcelDetailsContent
        orderCode="PKG-1050"
        orderReference="Order ORD-1050"
        createdAtLabel="Just now"
        statusLabel="Booked"
        estimatedDelivery="Tomorrow · 10 AM–2 PM"
        deliveryService="Shwe Express"
        pickupName="May Boutique"
        pickupAddress="May Boutique · No. 18, Bogyoke Aung San Road, Yangon"
        recipientName="Aye Chan Myae Moe"
        deliveryAddress="Tower A Pin Lon Hteik Htar Condo, Bahan, Yangon"
        deliveryPhone="092388"
        timeline={[{ id: "booked", title: "Booked", detail: "Just now · Bahan, Yangon", active: true }]}
        weight="1.0 kg"
        deliveryFee="3,500 MMK"
        codAmount="1,000 MMK"
        paymentStatus="PRE_PAID"
        paidAmount="2,000 MMK"
        amountDueOnDelivery="6,500 MMK"
        assignedRider="Unassigned"
      />,
    );

    expect(screen.getByRole("heading", { name: "PKG-1050" })).toBeTruthy();
    expect(screen.getByText(/Order ORD-1050 · Created Just now/)).toBeTruthy();
    expect(screen.getAllByText("Booked")).toHaveLength(2);
    expect(screen.getByText("Estimated delivery")).toBeTruthy();
    expect(screen.getByText("Delivery service")).toBeTruthy();
    expect(screen.getByText("Pickup")).toBeTruthy();
    expect(screen.getByText("Delivery address")).toBeTruthy();
    expect(screen.getByText("092388")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Tracking timeline" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Order QR label" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Parcel & costs" })).toBeTruthy();
    expect(screen.getByText("3,500 MMK")).toBeTruthy();
    expect(screen.getByText("Unassigned")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Preview public tracking/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Preview public tracking/ }).getAttribute("href"))
      .toBe("/seller/tracking?orderCode=PKG-1050");
  });

  it("copies the order code to the clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<ParcelDetailsContent orderCode="PKG-1050" />);

    await userEvent.click(screen.getByRole("button", { name: "Copy order code" }));
    expect(writeText).toHaveBeenCalledWith("PKG-1050");
  });

  it("downloads a printable PNG receipt with the parcel details", async () => {
    let downloadedBlob: Blob | undefined;
    const createObjectURL = vi.fn((blob: Blob) => {
      downloadedBlob = blob;
      return "blob:parcel-receipt";
    });
    const revokeObjectURL = vi.fn();
    const NativeURL = URL;
    class TestURL extends NativeURL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    }
    vi.stubGlobal("URL", TestURL);
    const gradient = { addColorStop: vi.fn() } as CanvasGradient;
    const drawnText: string[] = [];
    const canvasContext = {
      measureText: (text: string) => ({ width: text.length * 10 }),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      createLinearGradient: vi.fn(() => gradient),
      fillText: vi.fn((text: string) => drawnText.push(text)),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(canvasContext);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
      callback(new Blob(["receipt image"], { type: "image/png" }));
    });
    let downloadedFilename = "";
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloadedFilename = this.download;
    });

    render(
      <ParcelDetailsContent
        orderCode="PKG-1050"
        createdAt="2026-12-17T10:00:00.000Z"
        deliveryService="Shwe Express"
        pickupName="May Boutique"
        recipientName="Aye Chan"
        deliveryAddress="12 Main Street, Bahan"
        deliveryPhone="09123456789"
        paymentStatus="PRE_PAID"
        codAmount="1,000 MMK"
        paidAmount="200 MMK"
        deliveryFee="3,500 MMK"
        amountDueOnDelivery="4,300 MMK"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Download Receipt PNG" }));

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(downloadedFilename).toBe("PKG-1050-receipt.png");
    expect(downloadedBlob?.type).toBe("image/png");
    expect(drawnText).toContain("May Boutique");
    expect(drawnText).toContain("Order receipt");
    expect(drawnText).toContain("Total due on delivery");
    expect(drawnText).toContain("Aye Chan");
    expect(drawnText).toContain("1,000 MMK");
    expect(drawnText).toContain("Pre-paid");
    expect(drawnText).toContain("200 MMK");
    expect(drawnText).toContain("4,300 MMK");
    expect(drawnText).not.toContain("SURFERTRACK");
    expect(drawnText).toContain("3,500 MMK");
    expect(screen.getByRole("button", { name: "Download Receipt PNG" })).toBeTruthy();
  });

  it("downloads the parcel QR as a PNG named after the order code", async () => {
    let downloadedBlob: Blob | undefined;
    const createObjectURL = vi.fn((blob: Blob) => {
      downloadedBlob = blob;
      return "blob:parcel-qr";
    });
    const NativeURL = URL;
    class TestURL extends NativeURL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = vi.fn();
    }
    vi.stubGlobal("URL", TestURL);
    let downloadedFilename = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloadedFilename = this.download;
    });

    render(
      <ParcelDetailsContent
        orderCode="POAABBCCDDEEFF0011"
        qrImageDataUrl="data:image/png;base64,ZmFrZS1xci1jb2Rl"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Download QR" }));

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(downloadedFilename).toBe("POAABBCCDDEEFF0011.png");
    expect(downloadedBlob?.type).toBe("image/png");
    expect(downloadedBlob?.size).toBeGreaterThan(0);
  });

  it("renders an escaped customer order receipt without rider-only QR information", () => {
    const receiptHtml = createParcelReceiptHtml({
      orderCode: "<PKG-1050>",
      createdAt: "2026-12-17T10:00:00.000Z",
      deliveryService: "Shwe Express",
      senderName: "May Boutique",
      recipientName: "Aye Chan",
      deliveryAddress: "12 Main Street, Bahan",
      deliveryPhone: "09123456789",
      paymentStatus: "PRE_PAID",
      codAmount: "1,000 MMK",
      paidAmount: "200 MMK",
      deliveryFee: "3,500 MMK",
      amountDueOnDelivery: "4,300 MMK",
    });

    expect(receiptHtml).toContain("&lt;PKG-1050&gt;");
    expect(receiptHtml).toContain("May Boutique");
    expect(receiptHtml).toContain("Order receipt");
    expect(receiptHtml).toContain("Aye Chan");
    expect(receiptHtml).toContain("Total due on delivery");
    expect(receiptHtml).toContain("Pre-paid");
    expect(receiptHtml).toContain("4,300 MMK");
    expect(receiptHtml).not.toContain("SURFERTRACK");
    expect(receiptHtml).not.toContain("data:image/png;base64");
  });
});

describe("Parcel details view", () => {
  it("loads the parcel detail, status and QR code", async () => {
    const fetchMock = stubParcelApi();
    render(<ParcelDetailsView identifier={orderId} />);

    expect(await screen.findByRole("heading", { name: orderCode })).toBeTruthy();
    expect(screen.getByText("Aye Chan Myae Moe")).toBeTruthy();
    expect(screen.getByText("Shwe Express")).toBeTruthy();
    expect(screen.getByText("1.0 kg")).toBeTruthy();
    expect(screen.getByText("1,000 MMK")).toBeTruthy();

    const urls = fetchMock.mock.calls.map((call) => call[0] as string);
    expect(urls.some((url) => url.endsWith(`/api/session/orders/${orderId}`))).toBe(true);
    expect(urls.some((url) => url.endsWith(`/api/session/orders/${orderId}/status`))).toBe(true);
    expect(urls.some((url) => url.endsWith(`/api/session/orders/${orderId}/qr`))).toBe(true);
  });

  it("shows an error state when the parcel cannot be loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));
    render(<ParcelDetailsView identifier={orderId} />);

    expect(await screen.findByText("Parcel unavailable")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Try again/ })).toBeTruthy();
  });
});
