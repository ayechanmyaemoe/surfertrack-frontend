"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/shared/brand-logo";
import { cn, initialsFor } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { operatorNavigation, isOperatorRouteActive } from "../config/operator-navigation";

function SidebarBrand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/operator"
      onClick={onNavigate}
      className="flex w-full items-center rounded-xl px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/70"
    >
      <span className="flex items-center gap-2">
        <BrandLogo className="size-10 shrink-0" priority />
        <span className="text-lg font-bold tracking-tight text-white" aria-label="SURFERTrack">
          SURFER<span className="text-white/70">Track</span>
        </span>
      </span>
    </Link>
  );
}

const navigationSections = [
  { title: "Operations", items: operatorNavigation.slice(0, 3) },
  { title: "Delivery team", items: operatorNavigation.slice(3, 8) },
  { title: "Insights & account", items: operatorNavigation.slice(8) },
];

export function OperatorSidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const displayName = user?.fullName?.trim() || "Operator workspace";

  return (
    <aside className="flex h-full flex-col bg-[#1B2F5A] text-white">
      <div className="flex flex-col gap-4 px-4 pt-6 pb-5">
        <SidebarBrand onNavigate={onNavigate} />

        {!collapsed && (
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#334668] bg-[#24396B] px-3 py-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#334668] text-[13px] font-bold text-white">
              {initialsFor(user?.fullName ?? null, "OP")}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-semibold text-white">{displayName}</span>
              <span className="truncate text-[11px] text-[#9CA3AF]">Delivery operator</span>
            </span>
          </div>
        )}
      </div>

      <nav
        aria-label="Operator navigation"
        className={cn(
          "flex flex-1 flex-col gap-6 overflow-y-auto pb-4 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/25 [&::-webkit-scrollbar-track]:bg-transparent",
          collapsed ? "px-2" : "px-3",
        )}
      >
        {navigationSections.map((section) => (
          <section key={section.title} className="flex flex-col gap-1">
            {!collapsed && (
              <h2 className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
                {section.title}
              </h2>
            )}
            {section.items.map(({ title, href, icon: Icon }) => {
              const active = isOperatorRouteActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  title={collapsed ? title : undefined}
                  aria-label={collapsed ? title : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70",
                    collapsed && "justify-center px-2",
                    active
                      ? "bg-[#334668] text-white shadow-sm"
                      : "text-[#D1D5DB] hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{title}</span>}
                </Link>
              );
            })}
          </section>
        ))}
      </nav>
    </aside>
  );
}
