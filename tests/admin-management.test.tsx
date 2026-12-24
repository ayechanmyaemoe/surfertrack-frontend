import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminManagement } from "@/features/admin/components/admin-management";
import { useAuthStore } from "@/stores/auth.store";
import type { AdminProvider, AdminUser } from "@/features/admin/schemas/admin.schema";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {} }) }));

const accountId = "550e8400-e29b-41d4-a716-446655440000";
const providerId = "650e8400-e29b-41d4-a716-446655440000";
const account = {
  id: accountId,
  role: "SME" as const,
  fullName: "Test Seller",
  phone: null,
  providerId: null,
  provider: null,
  email: "seller@example.test",
  emailVerified: true,
  isSuspended: false,
  createdAt: "2026-01-01T00:00:00.000Z",
};
const provider = {
  id: providerId,
  name: "Fast Delivery",
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  operatorCount: 0,
  orderCount: 0,
};
const ok = (data: unknown, status = 200) => new Response(JSON.stringify({ success: true, data }), { status });
const overview = (users: AdminUser[] = [account], providers: AdminProvider[] = [provider]) => ({
  users,
  providers,
  pagination: { page: 1, pageSize: 50, total: users.length, totalPages: 1 },
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  useAuthStore.setState({ user: null, status: "loading", revision: 0 });
});

function setup(fetcher: ReturnType<typeof vi.fn>) {
  useAuthStore.getState().setUser({
    id: "750e8400-e29b-41d4-a716-446655440000",
    role: "ADMIN",
    fullName: "Workspace Admin",
    phone: null,
    email: "admin@example.test",
  });
  vi.stubGlobal("fetch", fetcher);
  render(<AdminManagement />);
}

it("creates a non-admin account and sends the selected role and optional profile fields", async () => {
  const requests: Array<{ action: string; [key: string]: unknown }> = [];
  const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { action: string; [key: string]: unknown };
    requests.push(body);
    return body.action === "overview"
      ? ok(overview())
      : ok({ message: "Account created; verification and password setup emails sent." }, 201);
  });
  setup(fetcher);
  const user = userEvent.setup();

  await user.type(await screen.findByLabelText("New account email"), "new@example.test");
  await user.type(screen.getByLabelText("New account name"), "New Seller");
  await user.selectOptions(screen.getByLabelText("New account role"), "RIDER");
  await user.click(screen.getByRole("button", { name: "Create account" }));

  expect(await screen.findByText("Account created; verification and password setup emails sent.")).toBeTruthy();
  expect(requests.find(request => request.action === "create-account")).toMatchObject({
    email: "new@example.test",
    role: "RIDER",
    fullName: "New Seller",
  });
});

it("updates account fields and presents the server outcome when deleting historical records", async () => {
  let currentAccount: AdminUser = { ...account };
  const requests: Array<{ action: string; [key: string]: unknown }> = [];
  const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { action: string; [key: string]: unknown };
    requests.push(body);
    if (body.action === "update-account") {
      currentAccount = { ...currentAccount, email: String(body.email), fullName: String(body.fullName), role: "RIDER" };
      return ok({ message: "Account updated." });
    }
    if (body.action === "delete-account") {
      return ok({ message: "Account has historical references and was suspended instead." });
    }
    return ok(overview([currentAccount]));
  });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  setup(fetcher);
  const user = userEvent.setup();

  await user.click(await screen.findByRole("button", { name: "Edit" }));
  const email = screen.getByLabelText(`Email for ${account.email}`);
  await user.clear(email);
  await user.type(email, "updated@example.test");
  await user.clear(screen.getByLabelText(`Name for ${account.email}`));
  await user.type(screen.getByLabelText(`Name for ${account.email}`), "Updated Seller");
  await user.selectOptions(screen.getByLabelText(`Role for ${account.email}`), "RIDER");
  await user.click(screen.getByRole("button", { name: "Save" }));

  await waitFor(() => expect(requests.find(request => request.action === "update-account")).toMatchObject({
    email: "updated@example.test",
    fullName: "Updated Seller",
    role: "RIDER",
  }));
  await user.click(await screen.findByRole("button", { name: "Delete account updated@example.test" }));
  expect(await screen.findByText("Account has historical references and was suspended instead.")).toBeTruthy();
  expect(window.confirm).toHaveBeenCalled();
});

it("deletes a provider and shows when the server deactivates it to preserve history", async () => {
  const requests: Array<{ action: string; [key: string]: unknown }> = [];
  const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { action: string; [key: string]: unknown };
    requests.push(body);
    if (body.action === "delete-provider") {
      return ok({ message: "Provider has references and was deactivated instead." });
    }
    return ok(overview());
  });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  setup(fetcher);
  const user = userEvent.setup();

  await user.click(await screen.findByRole("button", { name: `Delete ${provider.name}` }));

  expect(await screen.findByText("Provider has references and was deactivated instead.")).toBeTruthy();
  expect(requests.find(request => request.action === "delete-provider")).toMatchObject({ providerId });
});
