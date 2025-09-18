import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus } from "lucide-react"
import { CreditScoresTable } from "@/components/credit/credit-scores-table"
import { CreditTransactionsTable } from "@/components/credit/credit-transactions-table"
import { AddCustomerCreditDialog } from "@/components/credit/add-customer-credit-dialog"
import { CreditOverview } from "@/components/credit/credit-overview"

export default async function CreditPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const [creditScoresResult, creditTransactionsResult] = await Promise.all([
    supabase
      .from("credit_scores")
      .select("*")
      .eq("user_id", user.id)
      .order("last_transaction_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("credit_transactions")
      .select(`
        *,
        credit_scores (customer_name, customer_phone)
      `)
      .order("created_at", { ascending: false })
      .limit(50),
  ])

  const creditScores = creditScoresResult.data || []
  const creditTransactions = creditTransactionsResult.data || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-balance">Credit Management</h1>
          <p className="text-muted-foreground">Manage customer credit scores and Buy Now, Pay Later transactions</p>
        </div>
        <AddCustomerCreditDialog userId={user.id}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </AddCustomerCreditDialog>
      </div>

      <CreditOverview creditScores={creditScores} creditTransactions={creditTransactions} />

      <Tabs defaultValue="customers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="customers">Credit Customers</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Credit Profiles</CardTitle>
              <CardDescription>Manage customer credit scores and limits</CardDescription>
            </CardHeader>
            <CardContent>
              <CreditScoresTable creditScores={creditScores} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Credit Transactions</CardTitle>
              <CardDescription>All Buy Now, Pay Later transactions and payments</CardDescription>
            </CardHeader>
            <CardContent>
              <CreditTransactionsTable transactions={creditTransactions} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
