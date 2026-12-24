"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, LoaderCircle, LogOut, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { useAuthStore } from "@/stores/auth.store";
import { ApiError, postSessionJson } from "@/lib/api-client";
import { z } from "zod";
import { adminOverviewSchema, type AdminProvider, type AdminUser } from "../schemas/admin.schema";

type Notice = { tone: "success" | "error"; message: string };
type ActionInput =
  | { action: "overview"; page?: number; pageSize?: number; search?: string }
  | { action: "create-provider"; name: string }
  | { action: "update-provider"; providerId: string; name?: string; isActive?: boolean }
  | { action: "delete-provider"; providerId: string }
  | { action: "create-account"; email: string; role: "SME" | "OPERATOR" | "RIDER"; fullName?: string; phone?: string }
  | { action: "update-account"; accountId: string; email?: string; role?: "SME" | "OPERATOR" | "RIDER"; fullName?: string | null; phone?: string | null }
  | { action: "delete-account"; accountId: string }
  | { action: "assign-operator"; operatorId: string; providerId: string | null }
  | { action: "set-account-suspended"; accountId: string; suspended: boolean };

function errorText(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === "PROVIDER_NAME_CONFLICT") return "A provider with that name already exists.";
    if (error.code === "ACCOUNT_EMAIL_CONFLICT") return "An account with that email already exists.";
    if (error.code === "ACCOUNT_CREATED_EMAIL_FAILED") return "Account created, but setup emails could not be delivered. Resend verification and password setup emails.";
    if (error.code === "ACCOUNT_UPDATED_EMAIL_FAILED") return "Account updated, but the new email could not be verified. Resend the verification email.";
    if (error.code === "ADMIN_DELETE_FORBIDDEN") return "Admin accounts cannot be deleted.";
    if (error.code === "ADMIN_ROLE_CHANGE_FORBIDDEN") return "Admin roles cannot be changed here.";
    if (error.code === "ACCOUNT_SUSPENDED") return "Reactivate that account before assigning a provider.";
    if (error.code === "OPERATOR_NOT_ACTIVE") return "Verify and activate that Operator account before assigning a provider.";
    if (error.code === "PROVIDER_INACTIVE") return "Reactivate that provider before assigning an Operator.";
    if (error.code === "FORBIDDEN") return "Your account is not authorized to manage this workspace.";
    if (error.status === 0) return "The admin service could not be reached. Check your connection and try again.";
  }
  return "The change could not be completed. Refresh the data and try again.";
}

function roleLabel(role: AdminUser["role"]) {
  return { ADMIN: "Admin", OPERATOR: "Operator", RIDER: "Rider", SME: "Seller" }[role];
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

export function AdminManagement() {
  const admin = useAuthStore(state => state.user);
  const logout = useLogout();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 50, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [providerName, setProviderName] = useState("");
  const [newAccountEmail, setNewAccountEmail] = useState("");
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccountPhone, setNewAccountPhone] = useState("");
  const [newAccountRole, setNewAccountRole] = useState<"SME" | "OPERATOR" | "RIDER">("SME");
  const [filter, setFilter] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const fetchOverview = useCallback(async (page: number, search: string) => {
    const result = adminOverviewSchema.safeParse(await postSessionJson("admin", {
      action: "overview",
      page,
      pageSize: 50,
      search: search.trim() || undefined,
    }));
    if (!result.success) throw new Error("Invalid admin overview response.");
    return result.data.data;
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void fetchOverview(pagination.page, filter)
      .then(data => {
        if (active) {
          setUsers(data.users);
          setProviders(data.providers);
          setPagination(data.pagination);
        }
      })
      .catch(error => {
        if (active) setNotice({ tone: "error", message: errorText(error) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    }, filter ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchOverview, filter, pagination.page]);

  const loadOverview = useCallback(async (page = pagination.page, search = filter) => {
    setLoading(true);
    setNotice(null);
    try {
      const data = await fetchOverview(page, search);
      setUsers(data.users);
      setProviders(data.providers);
      setPagination(data.pagination);
      return true;
    } catch (error) {
      setNotice({ tone: "error", message: errorText(error) });
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchOverview, filter, pagination.page]);

  const runAction = async (input: ActionInput, successMessage: string): Promise<boolean> => {
    setBusy(true);
    setNotice(null);
    try {
      const response = await postSessionJson("admin", input);
      let message = successMessage;
      if (input.action === "delete-account" || input.action === "delete-provider") {
        const parsed = z.object({ success: z.literal(true), data: z.object({ message: z.string() }) }).safeParse(response);
        if (!parsed.success) throw new Error("Invalid admin action response.");
        message = parsed.data.data.message;
      }
      const refreshed = await loadOverview();
      if (refreshed) setNotice({ tone: "success", message });
      return refreshed;
    } catch (error) {
      if (error instanceof ApiError && (
        error.code === "ACCOUNT_CREATED_EMAIL_FAILED" || error.code === "ACCOUNT_UPDATED_EMAIL_FAILED"
      )) {
        await loadOverview();
      }
      setNotice({ tone: "error", message: errorText(error) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const visibleUsers = users;

  const activeProviders = providers.filter(provider => provider.isActive);
  const operatorCount = users.filter(user => user.role === "OPERATOR").length;
  const suspendedCount = users.filter(user => user.isSuspended).length;

  return (
    <main className="min-h-svh bg-[#F8FAFC]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#3D51A3]">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-bold text-[#1B2F5A]">SURFERTrack Admin</p>
            <p className="truncate text-xs text-[#6B7280]">{admin?.email ?? "Administration"}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              disabled={loading || busy}
              onClick={() => {
                setLoading(true);
                setNotice(null);
                void loadOverview();
              }}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="gap-2"
              disabled={logout.isPending}
              onClick={() => void logout.logout()}
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">{logout.isPending ? "Signing out…" : "Sign out"}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3D51A3]">Management</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1B2F5A]">Admin workspace</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280]">
            Manage accounts, delivery providers, Operator assignments, and account access.
          </p>
        </section>

        {notice && (
          <p
            role={notice.tone === "error" ? "alert" : "status"}
            className={`rounded-xl border px-4 py-3 text-sm ${
              notice.tone === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {notice.message}
          </p>
        )}
        {logout.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{logout.error}</p>}

        <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Accounts matching search", value: loading ? "—" : pagination.total, icon: Users },
            { label: "Operators on this page", value: loading ? "—" : operatorCount, icon: ShieldCheck },
            { label: "Suspended on this page", value: loading ? "—" : suspendedCount, icon: Building2 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#3D51A3]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-sm text-[#6B7280]">{label}</p>
                <p className="mt-0.5 text-2xl font-bold text-[#1B2F5A]">{value}</p>
              </div>
            </div>
          ))}
        </section>

        <section aria-labelledby="providers-heading" className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="providers-heading" className="text-lg font-bold text-[#1B2F5A]">Delivery providers</h2>
              <p className="mt-1 text-sm text-[#6B7280]">Create providers and manage availability for parcel selection.</p>
            </div>
            <form
              className="flex w-full gap-2 sm:max-w-md"
              onSubmit={event => {
                event.preventDefault();
                const name = providerName.trim();
                if (!name) return;
                void runAction({ action: "create-provider", name }, "Provider created.").then(created => {
                  if (created) setProviderName("");
                });
              }}
            >
              <input
                aria-label="New provider name"
                value={providerName}
                onChange={event => setProviderName(event.target.value)}
                maxLength={120}
                placeholder="New provider name"
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#D1D5DB] px-3 text-sm outline-none focus:border-[#3D51A3] focus:ring-2 focus:ring-[#3D51A3]/15"
              />
              <Button type="submit" variant="brand" disabled={busy || !providerName.trim()}>Add provider</Button>
            </form>
          </div>

          <div className="mt-5 divide-y divide-[#E5E7EB]">
            {loading ? (
              <p role="status" className="flex items-center gap-2 py-6 text-sm text-[#6B7280]">
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-[#3D51A3]" />
                Loading providers…
              </p>
            ) : providers.length === 0 ? (
              <p className="py-6 text-sm text-[#6B7280]">No providers have been created yet.</p>
            ) : providers.map(provider => (
              <ProviderRow key={`${provider.id}:${provider.name}`} provider={provider} disabled={busy} onUpdate={runAction} />
            ))}
          </div>
        </section>

        <section aria-labelledby="accounts-heading" className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
            <div>
              <h2 id="accounts-heading" className="text-lg font-bold text-[#1B2F5A]">Accounts</h2>
              <p className="mt-1 text-sm text-[#6B7280]">Create and edit accounts, assign Operators, and manage account access.</p>
            </div>
            <input
              aria-label="Search accounts"
              value={filter}
              onChange={event => {
                setFilter(event.target.value);
                setPagination(current => ({ ...current, page: 1 }));
              }}
              placeholder="Search name, email, role, provider"
              className="h-10 w-full rounded-lg border border-[#D1D5DB] px-3 text-sm outline-none focus:border-[#3D51A3] focus:ring-2 focus:ring-[#3D51A3]/15 sm:max-w-xs"
            />
          </div>
          <form
            className="grid gap-3 border-t border-[#E5E7EB] p-5 sm:grid-cols-2 lg:grid-cols-5 sm:p-6"
            onSubmit={event => {
              event.preventDefault();
              const email = newAccountEmail.trim().toLowerCase();
              if (!email) return;
              void runAction({
                action: "create-account",
                email,
                role: newAccountRole,
                ...(newAccountName.trim() ? { fullName: newAccountName.trim() } : {}),
                ...(newAccountPhone.trim() ? { phone: newAccountPhone.trim() } : {}),
              }, "Account created; verification and password setup emails sent.").then(created => {
                if (created) {
                  setNewAccountEmail("");
                  setNewAccountName("");
                  setNewAccountPhone("");
                }
              });
            }}
          >
            <input aria-label="New account email" type="email" required maxLength={254} value={newAccountEmail} onChange={event => setNewAccountEmail(event.target.value)} placeholder="Email address" className="h-10 min-w-0 rounded-lg border border-[#D1D5DB] px-3 text-sm" />
            <input aria-label="New account name" maxLength={120} value={newAccountName} onChange={event => setNewAccountName(event.target.value)} placeholder="Full name (optional)" className="h-10 min-w-0 rounded-lg border border-[#D1D5DB] px-3 text-sm" />
            <input aria-label="New account phone" maxLength={32} value={newAccountPhone} onChange={event => setNewAccountPhone(event.target.value)} placeholder="Phone (optional)" className="h-10 min-w-0 rounded-lg border border-[#D1D5DB] px-3 text-sm" />
            <select aria-label="New account role" value={newAccountRole} onChange={event => setNewAccountRole(event.target.value as "SME" | "OPERATOR" | "RIDER")} className="h-10 rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm">
              <option value="SME">Seller</option><option value="OPERATOR">Operator</option><option value="RIDER">Rider</option>
            </select>
            <Button type="submit" variant="brand" disabled={busy || !newAccountEmail.trim()}>Create account</Button>
          </form>
          <p className="px-5 pb-4 text-xs text-[#6B7280] sm:px-6">
            New accounts receive email verification and password-setup links. Admin access is managed outside this form.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#6B7280]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Account</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Provider</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Access & actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-[#6B7280]">Loading accounts…</td></tr>
                ) : visibleUsers.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-[#6B7280]">No matching accounts.</td></tr>
                ) : visibleUsers.map(user => (
                <AdminUserRow
                  key={`${user.id}:${user.email}:${user.role}:${user.fullName ?? ""}:${user.phone ?? ""}`}
                  user={user}
                  providers={activeProviders}
                  disabled={busy}
                  onAction={runAction}
                />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-[#E5E7EB] px-5 py-3 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1}
              –{Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} accounts
              {filter.trim() ? " matching search" : ""} · Admin roles and deletion are protected
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loading || pagination.page <= 1}
                onClick={() => setPagination(current => ({ ...current, page: current.page - 1 }))}
              >
                Previous
              </Button>
              <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loading || pagination.page >= pagination.totalPages}
                onClick={() => setPagination(current => ({ ...current, page: current.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ProviderRow({
  provider,
  disabled,
  onUpdate,
}: {
  provider: AdminProvider;
  disabled: boolean;
  onUpdate: (input: ActionInput, successMessage: string) => Promise<boolean>;
}) {
  const [name, setName] = useState(provider.name);
  const changed = name.trim() !== provider.name;

  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
      <input
        aria-label={`Provider name ${provider.name}`}
        value={name}
        onChange={event => setName(event.target.value)}
        maxLength={120}
        className="h-10 min-w-0 flex-1 rounded-lg border border-[#D1D5DB] px-3 text-sm outline-none focus:border-[#3D51A3] focus:ring-2 focus:ring-[#3D51A3]/15 sm:max-w-xs"
      />
      <span className="text-xs text-[#6B7280]">
        {provider.operatorCount} {provider.operatorCount === 1 ? "Operator" : "Operators"} · {provider.orderCount} parcels
      </span>
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${provider.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
        {provider.isActive ? "Active" : "Inactive"}
      </span>
      <div className="flex gap-2 sm:ml-auto">
        {changed && (
          <Button
            type="button"
            size="sm"
            variant="brand"
            disabled={disabled || !name.trim()}
            onClick={() => void onUpdate({ action: "update-provider", providerId: provider.id, name: name.trim() }, "Provider name updated.")}
          >
            Save name
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => void onUpdate({ action: "update-provider", providerId: provider.id, isActive: !provider.isActive }, provider.isActive ? "Provider deactivated." : "Provider reactivated.")}
        >
          {provider.isActive ? "Deactivate" : "Reactivate"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          aria-label={`Delete ${provider.name}`}
          disabled={disabled}
          onClick={() => {
            if (window.confirm(`Delete ${provider.name}? Providers with assigned Operators, pricing, or parcel history will be deactivated instead.`)) {
              void onUpdate({ action: "delete-provider", providerId: provider.id }, "Provider deleted or deactivated.");
            }
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

function AdminUserRow({
  user,
  providers,
  disabled,
  onAction,
}: {
  user: AdminUser;
  providers: AdminProvider[];
  disabled: boolean;
  onAction: (input: ActionInput, successMessage: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState(user.email);
  const [fullName, setFullName] = useState(user.fullName ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [role, setRole] = useState<"SME" | "OPERATOR" | "RIDER">(user.role === "ADMIN" ? "SME" : user.role);
  const hasChanges = email.trim().toLowerCase() !== user.email
    || (user.role !== "ADMIN" && role !== user.role)
    || fullName.trim() !== (user.fullName ?? "")
    || phone.trim() !== (user.phone ?? "");

  function cancelEdit() {
    setEmail(user.email);
    setFullName(user.fullName ?? "");
    setPhone(user.phone ?? "");
    if (user.role !== "ADMIN") setRole(user.role);
    setEditing(false);
  }

  async function save() {
    const updated = await onAction({
      action: "update-account",
      accountId: user.id,
      ...(email.trim().toLowerCase() !== user.email ? { email: email.trim().toLowerCase() } : {}),
      ...(user.role !== "ADMIN" && role !== user.role ? { role } : {}),
      ...(fullName.trim() !== (user.fullName ?? "") ? { fullName: fullName.trim() || null } : {}),
      ...(phone.trim() !== (user.phone ?? "") ? { phone: phone.trim() || null } : {}),
    }, "Account updated.");
    if (updated) setEditing(false);
  }

  return (
    <tr className="align-middle">
      <td className="px-5 py-4">
        {editing ? (
          <div className="space-y-2">
            <input aria-label={`Name for ${user.email}`} value={fullName} onChange={event => setFullName(event.target.value)} maxLength={120} placeholder="Full name" className="h-9 w-full rounded-lg border px-2 text-sm" />
            <input aria-label={`Email for ${user.email}`} type="email" required value={email} onChange={event => setEmail(event.target.value)} maxLength={254} className="h-9 w-full rounded-lg border px-2 text-sm" />
            <input aria-label={`Phone for ${user.email}`} value={phone} onChange={event => setPhone(event.target.value)} maxLength={32} placeholder="Phone" className="h-9 w-full rounded-lg border px-2 text-sm" />
          </div>
        ) : (
          <>
            <p className="font-semibold text-[#1B2F5A]">{user.fullName?.trim() || "Name not set"}</p>
            <p className="mt-0.5 text-xs text-[#6B7280]">{user.email}</p>
            {user.phone && <p className="mt-0.5 text-xs text-[#6B7280]">{user.phone}</p>}
          </>
        )}
      </td>
      <td className="px-5 py-4 text-[#374151]">
        {editing && user.role !== "ADMIN" ? (
          <select aria-label={`Role for ${user.email}`} value={role} onChange={event => setRole(event.target.value as "SME" | "OPERATOR" | "RIDER")} className="h-9 rounded-lg border bg-white px-2 text-sm">
            <option value="SME">Seller</option><option value="OPERATOR">Operator</option><option value="RIDER">Rider</option>
          </select>
        ) : roleLabel(user.role)}
      </td>
      <td className="px-5 py-4">
        {user.role === "OPERATOR" ? (
          <select
            aria-label={`Provider for ${user.email}`}
            value={user.providerId ?? ""}
            disabled={disabled || user.isSuspended || !user.emailVerified || editing}
            onChange={event => void onAction({
              action: "assign-operator",
              operatorId: user.id,
              providerId: event.target.value || null,
            }, event.target.value ? "Operator assigned to provider." : "Operator unassigned from provider.")}
            className="h-9 max-w-56 rounded-lg border border-[#D1D5DB] bg-white px-2 text-sm text-[#374151] disabled:opacity-60"
          >
            <option value="">Unassigned</option>
            {providers.map(provider => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
          </select>
        ) : <span className="text-[#6B7280]">{user.provider?.name ?? "—"}</span>}
      </td>
      <td className="px-5 py-4">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          user.isSuspended ? "bg-red-50 text-red-700" : user.emailVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
        }`}>
          {user.isSuspended ? "Suspended" : user.emailVerified ? "Active" : "Unverified"}
        </span>
      </td>
      <td className="px-5 py-4 text-xs text-[#6B7280]">{dateLabel(user.createdAt)}</td>
      <td className="px-5 py-4">
        {editing ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="brand" disabled={disabled || !email.trim() || !hasChanges} onClick={() => void save()}>Save</Button>
            <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={cancelEdit}>Cancel</Button>
            <p className="basis-full text-xs text-[#6B7280]">Email changes require verification. Email or role changes revoke active sessions.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => setEditing(true)}>Edit</Button>
            {user.role === "ADMIN" ? (
              <span className="self-center text-xs font-medium text-[#6B7280]">Protected</span>
            ) : (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant={user.isSuspended ? "outline" : "destructive"}
                  disabled={disabled}
                  onClick={() => void onAction({
                    action: "set-account-suspended",
                    accountId: user.id,
                    suspended: !user.isSuspended,
                  }, user.isSuspended ? "Account reactivated." : "Account suspended; active sessions were revoked.")}
                >
                  {user.isSuspended ? "Reactivate" : "Suspend"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  aria-label={`Delete account ${user.email}`}
                  disabled={disabled}
                  onClick={() => {
                    if (window.confirm(`Delete ${user.email}? Accounts with order or operational history will be suspended and retained instead.`)) {
                      void onAction({ action: "delete-account", accountId: user.id }, "Account deleted or suspended.");
                    }
                  }}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}
