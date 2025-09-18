import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { ExpensesTable } from "@/components/expenses/expenses-table"
import { AddExpenseDialog } from "@/components/expenses/add-expense-dialog"

export default async function ExpensesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: expenses } = await supabase
    .from("expenses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-balance">Expenses</h1>
          <p className="text-muted-foreground">Track and manage all your business expenses</p>
        </div>
        <AddExpenseDialog userId={user.id}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </AddExpenseDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense History</CardTitle>
          <CardDescription>All your business expenses and their details</CardDescription>
        </CardHeader>
        <CardContent>
          <ExpensesTable expenses={expenses || []} />
        </CardContent>
      </Card>
    </div>
  )
}
