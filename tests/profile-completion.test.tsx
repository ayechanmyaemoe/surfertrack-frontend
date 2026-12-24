import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProfileCompletionForm } from "@/features/profile/components/profile-completion-form";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { useAuthStore } from "@/stores/auth.store";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const id = "550e8400-e29b-41d4-a716-446655440000";
const townshipId = "650e8400-e29b-41d4-a716-446655440000";
const sme: AuthUser = {
  id,
  role: "SME",
  fullName: null,
  phone: null,
  email: "seller@example.test",
  businessName: null,
  pickupAddress: null,
  operationTownshipId: null,
  businessType: null,
};
const json = (data: unknown) => new Response(JSON.stringify({ success: true, data }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  useAuthStore.setState({ user: null, status: "loading", revision: 0 });
});

it("collects and saves all required SME business and pickup details", async () => {
  useAuthStore.getState().setUser(sme);
  let submitted: Record<string, unknown> | undefined;
  const savedUser: AuthUser = {
    ...sme,
    fullName: "Seller Name",
    phone: "09123456789",
    businessName: "Local Shop",
    pickupAddress: "12 Market Road",
    operationTownshipId: townshipId,
    businessType: "Fashion and accessories",
  };
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === "/api/session/delivery/cities") {
      return json({ cities: [{ id, name: "yangon", townships: [{ id: townshipId, name: "Tamwe" }] }] });
    }
    submitted = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return json({ user: savedUser });
  });
  vi.stubGlobal("fetch", fetcher);
  render(<ProfileCompletionForm user={sme} />);
  const user = userEvent.setup();

  await user.type(await screen.findByLabelText("Business name"), "Local Shop");
  await user.type(screen.getByLabelText("Seller name"), "Seller Name");
  await user.type(screen.getByLabelText("Pick-up address"), "12 Market Road");
  await user.selectOptions(screen.getByLabelText("Operation Township"), townshipId);
  await user.type(screen.getByLabelText("Phone number"), "09123456789");
  await user.selectOptions(screen.getByLabelText("Business type (what do you sell?)"), "Fashion and accessories");
  await user.click(screen.getByRole("button", { name: "Save and continue" }));

  await waitFor(() => expect(replace).toHaveBeenCalledWith("/seller"));
  expect(submitted).toMatchObject({
    fullName: "Seller Name",
    phone: "09123456789",
    businessName: "Local Shop",
    pickupAddress: "12 Market Road",
    operationTownshipId: townshipId,
    businessType: "Fashion and accessories",
  });
});

it.each(["OPERATOR", "RIDER"] as const)("collects full name and phone for %s accounts", async role => {
  const userProfile: AuthUser = { ...sme, role };
  useAuthStore.getState().setUser(userProfile);
  let submitted: Record<string, unknown> | undefined;
  const savedUser = { ...userProfile, fullName: "Team Member", phone: "0911222333" };
  const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
    submitted = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return json({ user: savedUser });
  });
  vi.stubGlobal("fetch", fetcher);
  render(<ProfileCompletionForm user={userProfile} />);
  const user = userEvent.setup();

  await user.type(screen.getByLabelText("Full name"), "Team Member");
  await user.type(screen.getByLabelText("Phone number"), "0911222333");
  await user.click(screen.getByRole("button", { name: "Save and continue" }));

  await waitFor(() => {
    expect(submitted).toEqual({ fullName: "Team Member", phone: "0911222333" });
    expect(replace).toHaveBeenCalledWith(role === "RIDER" ? "/rider" : "/operator");
  });
});
