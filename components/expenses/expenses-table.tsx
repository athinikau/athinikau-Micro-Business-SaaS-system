"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, FileText } from "lucide-react"

interface Expense {
  id: string
  category: string
  description: string
  amount: string
  receipt_url: string | null
  created_at: string
}

interface ExpensesTableProps {
  expenses: Expense[]
}

export function ExpensesTable({ expenses }: ExpensesTableProps) {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No expenses found. Add your first expense to get started!</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Description</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Receipt</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>
              <p className="font-medium">{expense.description}</p>
            </TableCell>
            <TableCell>
              <Badge variant="outline" className="capitalize">
                {expense.category}
              </Badge>
            </TableCell>
            <TableCell className="font-medium">R{Number(expense.amount).toFixed(2)}</TableCell>
            <TableCell>{new Date(expense.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              {expense.receipt_url ? (
                <Badge variant="secondary">
                  <FileText className="w-3 h-3 mr-1" />
                  Attached
                </Badge>
              ) : (
                <span className="text-muted-foreground text-sm">No receipt</span>
              )}
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="sm">
                <Eye className="w-4 h-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
