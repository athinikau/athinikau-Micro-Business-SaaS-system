import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SalesAnalyticsChart } from "@/components/analytics/sales-analytics-chart"
import { ExpensesAnalyticsChart } from "@/components/analytics/expenses-analytics-chart"
import { TopProductsChart } from "@/components/analytics/top-products-chart"
import { ProfitLossChart } from "@/components/analytics/profit-loss-chart"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch analytics data for the last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const [salesResult, expensesResult, inventoryResult] = await Promise.all([
    supabase
      .from("sales")
      .select("total_amount, created_at, payment_method")
      .eq("user_id", user.id)
      .gte("created_at", thirtyDaysAgo)
      .order("created_at", { ascending: true }),
    supabase
      .from("expenses")
      .select("amount, created_at, category")
      .eq("user_id", user.id)
      .gte("created_at", thirtyDaysAgo)
      .order("created_at", { ascending: true }),
    supabase
      .from("sale_items")
      .select(`
        quantity,
        unit_price,
        inventory (product_name)
      `)
      .gte("created_at", thirtyDaysAgo),
  ])

  const sales = salesResult.data || []
  const expenses = expensesResult.data || []
  const saleItems = inventoryResult.data || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Analytics</h1>
        <p className="text-muted-foreground">Insights and performance metrics for your business</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Profit & Loss Trend</CardTitle>
                <CardDescription>Daily profit and loss over the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ProfitLossChart sales={sales} expenses={expenses} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sales by Payment Method</CardTitle>
                <CardDescription>Breakdown of payment methods used</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["cash", "card", "mobile", "credit"].map((method) => {
                    const methodSales = sales.filter((sale) => sale.payment_method === method)
                    const total = methodSales.reduce((sum, sale) => sum + Number(sale.total_amount), 0)
                    const percentage = sales.length > 0 ? (methodSales.length / sales.length) * 100 : 0

                    return (
                      <div key={method} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-primary rounded-full" />
                          <span className="capitalize">{method}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">R{total.toFixed(2)}</p>
                          <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sales" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Trend</CardTitle>
              <CardDescription>Daily sales performance over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <SalesAnalyticsChart sales={sales} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expenses Breakdown</CardTitle>
              <CardDescription>Expenses by category over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ExpensesAnalyticsChart expenses={expenses} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
              <CardDescription>Best performing products by quantity sold</CardDescription>
            </CardHeader>
            <CardContent>
              <TopProductsChart saleItems={saleItems} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
