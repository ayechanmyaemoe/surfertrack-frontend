"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DropdownMenu } from "radix-ui";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, initialsFor } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { operatorNavigation, isOperatorRouteActive } from "../config/operator-navigation";
import { OperatorSidebar } from "./operator-sidebar";

export function OperatorLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const currentPage = operatorNavigation.find((item) => isOperatorRouteActive(pathname, item.href))?.title
    ?? "Operator workspace";
  const workspaceName = user?.fullName?.trim() || "Operator workspace";

  return (
    <div className="flex h-svh overflow-hidden bg-[#F8FAFC]">
      <a
        href="#operator-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-4"
      >
        Skip to content
      </a>

      <aside
        aria-label="Desktop sidebar"
        className={cn(
          "hidden h-full shrink-0 border-r border-[#334668] lg:block",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <OperatorSidebar collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation"
                  className="size-9 shrink-0 lg:hidden"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 lg:hidden" />
                <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-64 max-w-[90vw] overflow-y-auto shadow-xl lg:hidden">
                  <Dialog.Title className="sr-only">Operator navigation</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Navigate your Operator workspace.
                  </Dialog.Description>
                  <Dialog.Close asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Close navigation"
                      className="absolute right-2 top-2 z-10 text-white hover:bg-white/10 hover:text-white"
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                  <OperatorSidebar onNavigate={() => setMobileOpen(false)} />
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>

            <Button
              variant="ghost"
              size="icon"
              className="hidden size-9 shrink-0 lg:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((value) => !value)}
            >
              {collapsed
                ? <PanelLeftOpen aria-hidden="true" />
                : <PanelLeftClose aria-hidden="true" />}
            </Button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden max-w-48 truncate text-[#6B7280] sm:inline">{workspaceName}</span>
              <ChevronRight aria-hidden="true" className="hidden size-4 shrink-0 text-[#9CA3AF] sm:block" />
              <span className="truncate font-semibold text-[#1B2F5A]">{currentPage}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              disabled
              aria-label="Notifications"
              title="No new notifications"
              className="relative flex size-9 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Bell aria-hidden="true" className="size-5" />
              <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-500" />
            </button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button
                  variant="ghost"
                  aria-label="Open profile menu"
                  className="h-10 gap-2 rounded-full px-1.5 hover:bg-[#F1F5F9]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full bg-[#E8EDF7] text-[13px] font-bold text-[#1B2F5A]"
                  >
                    {initialsFor(user?.fullName ?? null, "OP")}
                  </span>
                  <span className="hidden max-w-36 truncate text-sm font-medium text-[#1B2F5A] sm:inline">
                    {user?.fullName?.trim() || "Operator"}
                  </span>
                  <ChevronDown aria-hidden="true" className="size-4 text-[#6B7280]" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-64 rounded-xl border border-[#E5E7EB] bg-white p-2 text-[#111827] shadow-lg"
                >
                  <DropdownMenu.Label className="px-2 py-3">
                    <p className="break-words font-medium">{user?.fullName?.trim() || "Operator"}</p>
                    <p className="text-xs text-[#6B7280]">OPERATOR</p>
                  </DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-[#E5E7EB]" />
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/operator/settings"
                      className="block rounded-md px-2 py-2 text-sm outline-none focus:bg-[#F1F5F9]"
                    >
                      Profile Settings
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    disabled={logout.isPending}
                    onSelect={() => void logout.logout()}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none focus:bg-[#F1F5F9] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
                  >
                    <LogOut aria-hidden="true" className="size-4" />
                    {logout.isPending ? "Signing out..." : "Sign out"}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        {logout.error && (
          <p role="alert" className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">
            {logout.error}
          </p>
        )}

        <main
          id="operator-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-7xl space-y-8 pb-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
