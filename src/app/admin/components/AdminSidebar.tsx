"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Film,
  Mic,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import clsx from "clsx";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Documents", href: "/admin/documents", icon: Film, exact: false },
  { label: "Speeches", href: "/admin/speeches", icon: Mic, exact: false },
  { label: "Messages", href: "/admin/messages", icon: Mail, exact: false },
  { label: "Settings", href: "/admin/settings", icon: Settings, exact: false },
];

interface SidebarContentProps {
  pathname: string;
  username: string;
  unreadCount: number;
  onNavigate: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}

function SidebarContent({
  pathname,
  username,
  unreadCount,
  onNavigate,
  onLogout,
  loggingOut,
}: SidebarContentProps) {
  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/8">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 group"
          onClick={onNavigate}
        >
          <div className="w-8 h-8 rounded-lg bg-[#E63946]/15 border border-[#E63946]/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#E63946]" />
          </div>
          <div>
            <p className="text-sm font-bold font-heading text-white leading-none">
              Admin Panel
            </p>
            <p className="text-[10px] text-[#555] font-mono mt-0.5">
              americanadz.com
            </p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV.map(({ label, href, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          const showBadge = href === "/admin/messages" && unreadCount > 0;

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-[#E63946] text-white shadow-[0_0_15px_rgba(230,57,70,0.4)]"
                  : "text-[#808080] hover:text-white hover:bg-white/5"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <span
                  className={clsx(
                    "px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold",
                    active ? "bg-white/20 text-white" : "bg-[#4CC9F0]/20 text-[#4CC9F0]"
                  )}
                >
                  {unreadCount}
                </span>
              )}
              {active && !showBadge && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer / user */}
      <div className="px-3 pb-5 border-t border-white/8 pt-4">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-[#E63946]/20 border border-[#E63946]/30 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-[#E63946] uppercase">
              {username.charAt(0)}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{username}</p>
            <p className="text-[10px] text-[#555] font-mono">Administrator</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#808080] hover:text-white hover:bg-[#E63946]/10 transition-all disabled:opacity-50"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
        </button>
      </div>
    </div>
  );
}

interface AdminSidebarProps {
  username: string;
  unreadCount?: number;
}

export default function AdminSidebar({
  username,
  unreadCount = 0,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, startLogout] = useTransition();

  const handleLogout = () => {
    startLogout(async () => {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/loginadmin");
      router.refresh();
    });
  };

  const sharedProps: SidebarContentProps = {
    pathname,
    username,
    unreadCount,
    onNavigate: () => setOpen(false),
    onLogout: handleLogout,
    loggingOut,
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed top-0 left-0 right-0 z-30 md:hidden bg-[#0D0D0D] border-b border-white/8 flex items-center justify-between px-4 h-14">
        <Link
          href="/admin"
          className="flex items-center gap-2 text-sm font-bold font-heading text-white"
        >
          <ShieldCheck className="w-4 h-4 text-[#E63946]" />
          <span>Admin</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-[#4CC9F0]/20 text-[#4CC9F0]">
              {unreadCount}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-white"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/70 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={clsx(
          "fixed top-0 left-0 bottom-0 z-40 w-64 bg-[#0D0D0D] border-r border-white/8 md:hidden transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent {...sharedProps} />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-[#0D0D0D] border-r border-white/8 min-h-screen sticky top-0">
        <SidebarContent {...sharedProps} />
      </aside>
    </>
  );
}
