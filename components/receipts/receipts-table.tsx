"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Send, MessageSquare, Mail, Smartphone } from "lucide-react"
import { SendReceiptDialog } from "./send-receipt-dialog"

interface Receipt {
  id: string
  receipt_number: string
  customer_phone: string | null
  customer_email: string | null
  sent_via: string | null
  sent_at: string | null
  created_at: string
  sales: {
    customer_name: string | null
    customer_phone: string | null
    total_amount: string
    created_at: string
    sale_items: Array<{
      quantity: number
      unit_price: string
      inventory: {
        product_name: string
      } | null
    }>
  } | null
}

interface ReceiptsTableProps {
  receipts: Receipt[]
}

export function ReceiptsTable({ receipts }: ReceiptsTableProps) {
  if (receipts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No receipts found. Send your first digital receipt to get started!</p>
      </div>
    )
  }

  const getDeliveryIcon = (sentVia: string | null) => {
    switch (sentVia) {
      case "whatsapp":
        return <MessageSquare className="w-4 h-4 text-green-600" />
      case "sms":
        return <Smartphone className="w-4 h-4 text-blue-600" />
      case "email":
        return <Mail className="w-4 h-4 text-purple-600" />
      default:
        return null
    }
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Receipt #</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Sent Via</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {receipts.map((receipt) => (
          <TableRow key={receipt.id}>
            <TableCell className="font-mono text-sm">{receipt.receipt_number}</TableCell>
            <TableCell>
              <div>
                <p className="font-medium">{receipt.sales?.customer_name || "Walk-in Customer"}</p>
                {receipt.customer_phone && <p className="text-sm text-muted-foreground">{receipt.customer_phone}</p>}
              </div>
            </TableCell>
            <TableCell className="font-medium">
              R{receipt.sales ? Number(receipt.sales.total_amount).toFixed(2) : "0.00"}
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                {getDeliveryIcon(receipt.sent_via)}
                <span className="capitalize">{receipt.sent_via || "Not sent"}</span>
              </div>
            </TableCell>
            <TableCell>
              {receipt.sent_at ? (
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                >
                  Sent
                </Badge>
              ) : (
                <Badge variant="outline">Pending</Badge>
              )}
            </TableCell>
            <TableCell>{new Date(receipt.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4" />
                </Button>
                {!receipt.sent_at && (
                  <SendReceiptDialog receipt={receipt}>
                    <Button variant="ghost" size="sm">
                      <Send className="w-4 h-4" />
                    </Button>
                  </SendReceiptDialog>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
