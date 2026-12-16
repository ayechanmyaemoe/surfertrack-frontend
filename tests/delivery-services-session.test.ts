// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
vi.mock("server-only", () => ({}));
const { currentProfile, expressAuth } = vi.hoisted(() => ({ currentProfile: vi.fn(), expressAuth: vi.fn() }));
vi.mock("@/features/auth/server/express-auth", async original => ({ ...await original<object>(), currentProfile, expressAuth }));
import { deliveryServicesSession } from "@/features/auth/server/session";

const accessToken = "a".repeat(43);
const townshipId = "aa0e8400-e29b-41d4-a716-446655440000";
function request(query: string) {
  return new NextRequest(`http://localhost:3000/api/session/delivery/services${query}`, {
    headers: { Cookie: `parcelops_access=${accessToken}`, Origin: "http://localhost:3000" },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  currentProfile.mockResolvedValue({
    id: "770e8400-e29b-41d4-a716-446655440000",
    role: "SME",
    fullName: "Test Shop",
    phone: null,
  });
  expressAuth.mockResolvedValue({ success: true, data: { city: "yangon", services: [] } });
});

it("forwards the selected township with the city to provider discovery", async () => {
  const response = await deliveryServicesSession(request(`?city=yangon&townshipId=${townshipId}`));

  expect(response.status).toBe(200);
  expect(expressAuth).toHaveBeenCalledWith(
    `/api/delivery/services?city=yangon&townshipId=${townshipId}`,
    undefined,
    accessToken,
  );
});

it.each(["?city=yangon", `?city=yangon&townshipId=invalid`])(
  "rejects a missing or malformed township before forwarding (%s)",
  async query => {
    const response = await deliveryServicesSession(request(query));

    expect(response.status).toBe(400);
    expect(expressAuth).not.toHaveBeenCalled();
  },
);
