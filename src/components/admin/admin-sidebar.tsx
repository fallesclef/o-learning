"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin/dashboard", label: "儀表板", icon: LayoutDashboard },
  { href: "/admin/courses", label: "課程管理", icon: BookOpen },
  { href: "/admin/users", label: "學員管理", icon: Users },
  { href: "/admin/reports", label: "成績報表", icon: BarChart3 },
];

export function AdminSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-slate-50">
      <div className="border-b p-6">
        <Link href="/admin/dashboard" className="block">
          <span className="text-xl font-bold text-slate-900">O-Learning</span>
          <span className="mt-1 block text-xs text-slate-500">管理後台</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-4">
        <p className="mb-2 truncate text-sm text-slate-600">{userName}</p>
        <form action={logoutAction}>
          <Button variant="outline" size="sm" className="w-full" type="submit">
            <LogOut className="mr-2 h-4 w-4" />
            登出
          </Button>
        </form>
      </div>
    </aside>
  );
}
