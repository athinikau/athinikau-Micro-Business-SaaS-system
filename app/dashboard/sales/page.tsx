import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { SalesTable } from "@/components/sales/sales-table"
import { AddSaleDialog } from "@/components/sales/add-sale-dialog"

export default async function SalesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: sales } = await supabase
    .from("sales")
    .select(`
      *,
      sale_items (
        *,
        inventory (product_name, selling_price)
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-balance">Sales</h1>
          <p className="text-muted-foreground">Manage and track all your sales transactions</p>
        </div>
        <AddSaleDialog userId={user.id}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Sale
          </Button>
        </AddSaleDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales History</CardTitle>
          <CardDescription>All your sales transactions and their details</CardDescription>
        </CardHeader>
        <CardContent>
          <SalesTable sales={sales || []} />
        </CardContent>
      </Card>
    </div>
  )
}
