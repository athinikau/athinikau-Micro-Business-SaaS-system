"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface ReceiptPreviewProps {
  receipt: {
    receipt_number: string
    sales: {
      customer_name: string | null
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
  businessInfo?: {
    business_name: string
    owner_name: string
    phone?: string
    location?: string
  }
}

export function ReceiptPreview({ receipt, businessInfo }: ReceiptPreviewProps) {
  if (!receipt.sales) return null

  const subtotal = receipt.sales.sale_items.reduce((sum, item) => sum + item.quantity * Number(item.unit_price), 0)

  return (
    <Card className="max-w-sm mx-auto bg-white text-black">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-lg font-bold">{businessInfo?.business_name || "Your Business"}</CardTitle>
        {businessInfo?.location && <p className="text-sm text-gray-600">{businessInfo.location}</p>}
        {businessInfo?.phone && <p className="text-sm text-gray-600">{businessInfo.phone}</p>}
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="text-center">
          <p className="font-mono text-sm">Receipt #{receipt.receipt_number}</p>
          <p className="text-xs text-gray-600">{new Date(receipt.sales.created_at).toLocaleString()}</p>
        </div>

        <Separator />

        <div>
          <p className="text-sm font-medium">Customer: {receipt.sales.customer_name || "Walk-in Customer"}</p>
        </div>

        <Separator />

        <div className="space-y-2">
          {receipt.sales.sale_items.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <div>
                <p>{item.inventory?.product_name || "Item"}</p>
                <p className="text-gray-600">
                  {item.quantity} x R{Number(item.unit_price).toFixed(2)}
                </p>
              </div>
              <p className="font-medium">R{(item.quantity * Number(item.unit_price)).toFixed(2)}</p>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex justify-between font-bold">
          <p>Total:</p>
          <p>R{Number(receipt.sales.total_amount).toFixed(2)}</p>
        </div>

        <div className="text-center text-xs text-gray-600 pt-4">
          <p>Thank you for your business!</p>
          <p>Powered by Township Business Manager</p>
        </div>
      </CardContent>
    </Card>
  )
}
