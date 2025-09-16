"use client"

import { useState } from "react"
import {
  BarChart3,
  Building2,
  DollarSign,
  FileText,
  Home,
  Settings,
  Users,
  ChevronLeft,
  ChevronRight,
  PlusSquare, // Added for the new icon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/", icon: Home, current: true, subItems: [] },
  {
    name: "Transactions",
    href: "/transactions",
    icon: DollarSign,
    current: false,
    subItems: [
      { name: "Overview", href: "/transactions", icon: DollarSign, current: false },
      { name: "Manual Entry", href: "/transactions/manual-entry", icon: PlusSquare, current: false },
    ],
  },
  { 
    name: "Properties", 
    href: "/properties", 
    icon: Building2, 
    current: false, 
    subItems: [
      { name: "Overview", href: "/properties", icon: Building2, current: false },
      { name: "Add New", href: "/properties/new", icon: PlusSquare, current: false },
    ]
  },
  { name: "Tenants", href: "/tenants", icon: Users, current: false, subItems: [] },
  { name: "Reports", href: "/reports", icon: BarChart3, current: false, subItems: [] },
  { name: "Documents", href: "/documents", icon: FileText, current: false, subItems: [] },
  { name: "Settings", href: "/settings", icon: Settings, current: false, subItems: [] },
]

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null); // State to manage open submenus

  const toggleSubmenu = (name: string) => {
    setOpenSubmenu(openSubmenu === name ? null : name);
  };

  return (
    <div
      className={cn(
        "bg-sidebar border-r border-sidebar-border transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-4">
          {!collapsed && <span className="text-sidebar-foreground font-semibold">Navigation</span>}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} className="h-8 w-8">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-2 pb-4">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.name}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (item.subItems.length > 0) {
                      e.preventDefault(); // Prevent navigation if there are sub-items
                      toggleSubmenu(item.name);
                    }
                  }}
                  className={cn(
                    "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors",
                    item.current
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )}
                >
                  <Icon className={cn("h-5 w-5 flex-shrink-0", !collapsed && "mr-3")} />
                  {!collapsed && item.name}
                  {item.subItems.length > 0 && !collapsed && (
                    <ChevronRight
                      className={cn(
                        "ml-auto h-4 w-4 transition-transform",
                        openSubmenu === item.name ? "rotate-90" : "rotate-0",
                      )}
                    />
                  )}
                </a>
                {item.subItems.length > 0 && openSubmenu === item.name && !collapsed && (
                  <div className="ml-6 space-y-1">
                    {item.subItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      return (
                        <a
                          key={subItem.name}
                          href={subItem.href}
                          className={cn(
                            "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors",
                            subItem.current
                              ? "bg-sidebar-primary text-sidebar-primary-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                          )}
                        >
                          <SubIcon className={cn("h-5 w-5 flex-shrink-0", !collapsed && "mr-3")} />
                          {subItem.name}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
