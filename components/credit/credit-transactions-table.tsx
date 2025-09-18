"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, AlertTriangle } from "lucide-react"

interface CreditTransaction {
  id: string
  transaction_type: string
  amount: string
  due_date: string | null
  paid_date: string | null
  status: string
  created_at: string
  credit_scores: {
    customer_name: string
    customer_phone: string
  } | null
}

interface CreditTransactionsTableProps {
  transactions: CreditTransaction[]
}

export function CreditTransactionsTable({ transactions }: CreditTransactionsTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No credit transactions found.</p>
      </div>
    )
  }

  const getStatusBadge = (status: string, dueDate: string | null) => {
    switch (status) {
      case "paid":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Paid
          </Badge>
        )
      case "overdue":
        return (
          <Badge variant="destructive">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Overdue
          </Badge>
        )
      case "pending":
        const isOverdue = dueDate && new Date(dueDate) < new Date()
        return (
          <Badge variant={isOverdue ? "destructive" : "secondary"}>
            <Clock className="w-3 h-3 mr-1" />
            {isOverdue ? "Overdue" : "Pending"}
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>
              <div>
                <p className="font-medium">{transaction.credit_scores?.customer_name || "Unknown"}</p>
                <p className="text-sm text-muted-foreground">{transaction.credit_scores?.customer_phone}</p>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline" className="capitalize">
                {transaction.transaction_type}
              </Badge>
            </TableCell>
            <TableCell className="font-medium">
              <span className={transaction.transaction_type === "purchase" ? "text-red-600" : "text-green-600"}>
                {transaction.transaction_type === "purchase" ? "-" : "+"}R{Number(transaction.amount).toFixed(2)}
              </span>
            </TableCell>
            <TableCell>
              {transaction.due_date ? (
                new Date(transaction.due_date).toLocaleDateString()
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell>{getStatusBadge(transaction.status, transaction.due_date)}</TableCell>
            <TableCell>{new Date(transaction.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              {transaction.status === "pending" && (
                <Button variant="ghost" size="sm">
                  Mark Paid
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
