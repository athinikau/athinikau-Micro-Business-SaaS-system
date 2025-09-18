"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Receipt } from "lucide-react"

interface Sale {
  id: string
  customer_name: string | null
  customer_phone: string | null
  total_amount: string
  payment_method: string
  created_at: string
  sale_items?: Array<{
    quantity: number
    unit_price: string
    inventory: {
      product_name: string
    }
  }>
}

interface SalesTableProps {
  sales: Sale[]
}

export function SalesTable({ sales }: SalesTableProps) {
  if (sales.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No sales found. Add your first sale to get started!</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Items</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell>
              <div>
                <p className="font-medium">{sale.customer_name || "Walk-in Customer"}</p>
                {sale.customer_phone && <p className="text-sm text-muted-foreground">{sale.customer_phone}</p>}
              </div>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                {sale.sale_items?.length || 0} item(s)
                {sale.sale_items && sale.sale_items.length > 0 && (
                  <p className="text-muted-foreground">
                    {sale.sale_items[0].inventory.product_name}
                    {sale.sale_items.length > 1 && ` +${sale.sale_items.length - 1} more`}
                  </p>
                )}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline" className="capitalize">
                {sale.payment_method}
              </Badge>
            </TableCell>
            <TableCell className="font-medium">R{Number(sale.total_amount).toFixed(2)}</TableCell>
            <TableCell>{new Date(sale.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Receipt className="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
