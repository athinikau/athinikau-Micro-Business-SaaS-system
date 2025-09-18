import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Users, AlertCircle, DollarSign } from "lucide-react"

interface CreditOverviewProps {
  creditScores: Array<{
    outstanding_balance: string
    credit_limit: string
    payment_history_score: number
  }>
  creditTransactions: Array<{
    amount: string
    status: string
    transaction_type: string
  }>
}

export function CreditOverview({ creditScores, creditTransactions }: CreditOverviewProps) {
  const totalOutstanding = creditScores.reduce((sum, score) => sum + Number(score.outstanding_balance), 0)
  const totalCreditLimit = creditScores.reduce((sum, score) => sum + Number(score.credit_limit), 0)
  const activeCustomers = creditScores.filter((score) => Number(score.outstanding_balance) > 0).length
  const overdueTransactions = creditTransactions.filter((t) => t.status === "overdue").length
  const avgCreditScore =
    creditScores.length > 0
      ? creditScores.reduce((sum, score) => sum + score.payment_history_score, 0) / creditScores.length
      : 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">R{totalOutstanding.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            {totalCreditLimit > 0
              ? `${((totalOutstanding / totalCreditLimit) * 100).toFixed(1)}% of limit used`
              : "No limit set"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeCustomers}</div>
          <p className="text-xs text-muted-foreground">With outstanding balances</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
          <AlertCircle className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">{overdueTransactions}</div>
          <p className="text-xs text-muted-foreground">Require attention</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Credit Score</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{avgCreditScore.toFixed(0)}/100</div>
          <p className="text-xs text-muted-foreground">Payment reliability</p>
        </CardContent>
      </Card>
    </div>
  )
}
