import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, Send } from "lucide-react"
import { ReceiptsTable } from "@/components/receipts/receipts-table"
import { ReceiptStats } from "@/components/receipts/receipt-stats"

export default async function ReceiptsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: receipts } = await supabase
    .from("digital_receipts")
    .select(`
      *,
      sales (
        customer_name,
        customer_phone,
        total_amount,
        created_at,
        sale_items (
          quantity,
          unit_price,
          inventory (product_name)
        )
      )
    `)
    .order("created_at", { ascending: false })

  const { data: recentSales } = await supabase
    .from("sales")
    .select("*")
    .eq("user_id", user.id)
    .is("id", null) // Sales without receipts
    .order("created_at", { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-balance">Digital Receipts</h1>
          <p className="text-muted-foreground">Send professional receipts via WhatsApp, SMS, or email</p>
        </div>
      </div>

      <ReceiptStats receipts={receipts || []} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Receipt History</CardTitle>
              <CardDescription>All sent digital receipts and their delivery status</CardDescription>
            </CardHeader>
            <CardContent>
              <ReceiptsTable receipts={receipts || []} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Send receipts for recent sales</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Receipt className="w-4 h-4" />
                <span>Recent sales without receipts</span>
              </div>
              {recentSales && recentSales.length > 0 ? (
                <div className="space-y-2">
                  {recentSales.slice(0, 5).map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-2 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{sale.customer_name || "Walk-in Customer"}</p>
                        <p className="text-xs text-muted-foreground">R{Number(sale.total_amount).toFixed(2)}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <Send className="w-3 h-3 mr-1" />
                        Send
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No recent sales found</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
