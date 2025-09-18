"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { BarChart3, Package, Receipt, CreditCard, Settings, Home, TrendingUp, DollarSign } from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Sales", href: "/dashboard/sales", icon: DollarSign },
  { name: "Expenses", href: "/dashboard/expenses", icon: TrendingUp },
  { name: "Inventory", href: "/dashboard/inventory", icon: Package },
  { name: "Receipts", href: "/dashboard/receipts", icon: Receipt },
  { name: "Credit", href: "/dashboard/credit", icon: CreditCard },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold">Township Business</h1>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Button
              key={item.name}
              variant={isActive ? "secondary" : "ghost"}
              className={cn("w-full justify-start", isActive && "bg-primary/10 text-primary hover:bg-primary/20")}
              asChild
            >
              <Link href={item.href}>
                <item.icon className="w-4 h-4 mr-3" />
                {item.name}
              </Link>
            </Button>
          )
        })}
      </nav>
    </div>
  )
}
