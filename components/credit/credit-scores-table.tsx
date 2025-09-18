"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Edit, CreditCard, AlertTriangle } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CreateCreditSaleDialog } from "./create-credit-sale-dialog"

interface CreditScore {
  id: string
  customer_name: string
  customer_phone: string
  total_purchases: string
  total_payments: string
  outstanding_balance: string
  payment_history_score: number
  credit_limit: string
  last_transaction_date: string | null
  created_at: string
}

interface CreditScoresTableProps {
  creditScores: CreditScore[]
}

export function CreditScoresTable({ creditScores }: CreditScoresTableProps) {
  if (creditScores.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No credit customers found. Add your first credit customer to get started!</p>
      </div>
    )
  }

  const getCreditRating = (score: number) => {
    if (score >= 80) return { label: "Excellent", color: "bg-green-500" }
    if (score >= 60) return { label: "Good", color: "bg-blue-500" }
    if (score >= 40) return { label: "Fair", color: "bg-yellow-500" }
    return { label: "Poor", color: "bg-red-500" }
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Credit Score</TableHead>
          <TableHead>Outstanding</TableHead>
          <TableHead>Credit Limit</TableHead>
          <TableHead>Utilization</TableHead>
          <TableHead>Last Activity</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {creditScores.map((customer) => {
          const outstanding = Number(customer.outstanding_balance)
          const creditLimit = Number(customer.credit_limit)
          const utilization = creditLimit > 0 ? (outstanding / creditLimit) * 100 : 0
          const rating = getCreditRating(customer.payment_history_score)
          const isOverLimit = outstanding > creditLimit && creditLimit > 0

          return (
            <TableRow key={customer.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {customer.customer_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{customer.customer_name}</p>
                    <p className="text-sm text-muted-foreground">{customer.customer_phone}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <div className="flex flex-col">
                    <span className="font-medium">{customer.payment_history_score}/100</span>
                    <Badge variant="outline" className={`text-xs ${rating.color} text-white`}>
                      {rating.label}
                    </Badge>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <span className={outstanding > 0 ? "font-medium" : "text-muted-foreground"}>
                    R{outstanding.toFixed(2)}
                  </span>
                  {isOverLimit && <AlertTriangle className="h-4 w-4 text-red-500" />}
                </div>
              </TableCell>
              <TableCell>R{creditLimit.toFixed(2)}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <Progress
                    value={Math.min(utilization, 100)}
                    className="w-16"
                    indicatorClassName={
                      utilization > 80 ? "bg-red-500" : utilization > 60 ? "bg-yellow-500" : "bg-green-500"
                    }
                  />
                  <span className="text-sm">{utilization.toFixed(0)}%</span>
                </div>
              </TableCell>
              <TableCell>
                {customer.last_transaction_date ? (
                  new Date(customer.last_transaction_date).toLocaleDateString()
                ) : (
                  <span className="text-muted-foreground">Never</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <CreateCreditSaleDialog customerId={customer.id} customerName={customer.customer_name}>
                    <Button variant="ghost" size="sm">
                      <CreditCard className="w-4 h-4" />
                    </Button>
                  </CreateCreditSaleDialog>
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
