import { createClient } from "@/lib/supabase/server"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface RecentSalesProps {
  userId: string
}

export async function RecentSales({ userId }: RecentSalesProps) {
  const supabase = await createClient()

  const { data: recentSales } = await supabase
    .from("sales")
    .select("customer_name, total_amount, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5)

  if (!recentSales || recentSales.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No recent sales found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {recentSales.map((sale, index) => (
        <div key={index} className="flex items-center space-x-4">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary">
              {sale.customer_name?.charAt(0).toUpperCase() || "C"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium leading-none">{sale.customer_name || "Walk-in Customer"}</p>
            <p className="text-xs text-muted-foreground">{new Date(sale.created_at).toLocaleDateString()}</p>
          </div>
          <div className="font-medium">R{Number(sale.total_amount).toFixed(2)}</div>
        </div>
      ))}
    </div>
  )
}
