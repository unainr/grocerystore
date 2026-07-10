// components/app-sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Icon, Icons } from "./icons";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: Icons.dashboard },
  { title: "Products", url: "/dashboard/products", icon: Icons.products },
  { title: "Categories", url: "/dashboard/categories", icon: Icons.categories },
  { title: "Orders", url: "/dashboard/orders", icon: Icons.orders },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
     <Sidebar className="border-r border-white/10">
      <SidebarHeader className="border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600/15">
            <Icon icon={Icons.store} size={18} className="text-emerald-500" />
          </div>
          <span className="font-semibold text-white leading-none">Grocery Admin</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 pt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs font-medium uppercase tracking-wider text-white/40">
            Manage
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-1">
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={isActive}
                      className={`h-10 rounded-lg px-3 transition-colors ${
                        isActive
                          ? "bg-emerald-600/15 text-emerald-400 font-medium"
                          : "text-white/60 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        <span className="flex size-5 shrink-0 items-center justify-center">
                          <Icon
                            icon={item.icon}
                            size={18}
                            className={isActive ? "text-emerald-400" : "text-white/50"}
                          />
                        </span>
                        <span className="leading-none">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 px-2 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="h-10 rounded-lg px-3 text-white/60 hover:bg-white/5 hover:text-white"
            >
              <Link href="/" className="flex items-center gap-3">
                <span className="flex size-5 shrink-0 items-center justify-center">
                  <Icon icon={Icons.logout} size={18} className="text-white/50" />
                </span>
                <span className="leading-none">Back to Store</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}