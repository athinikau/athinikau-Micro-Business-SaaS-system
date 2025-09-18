"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, Smartphone, Mail } from "lucide-react"
import { useRouter } from "next/navigation"

interface SendReceiptDialogProps {
  children: React.ReactNode
  receipt: {
    id: string
    receipt_number: string
    sales: {
      customer_name: string | null
      customer_phone: string | null
      total_amount: string
      sale_items: Array<{
        quantity: number
        unit_price: string
        inventory: {
          product_name: string
        } | null
      }>
    } | null
  }
}

export function SendReceiptDialog({ children, receipt }: SendReceiptDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    method: "whatsapp",
    phone: receipt.sales?.customer_phone || "",
    email: "",
    message: "",
  })
  const router = useRouter()

  const generateReceiptText = () => {
    if (!receipt.sales) return ""

    const items = receipt.sales.sale_items
      .map(
        (item) =>
          `${item.quantity}x ${item.inventory?.product_name || "Item"} - R${Number(item.unit_price).toFixed(2)}`,
      )
      .join("\n")

    return `🧾 RECEIPT #${receipt.receipt_number}

Thank you for your purchase!

${items}

Total: R${Number(receipt.sales.total_amount).toFixed(2)}

Thank you for your business! 🙏`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // In a real implementation, you would integrate with WhatsApp Business API, SMS service, or email service
      // For now, we'll just update the database to mark as sent
      const { error } = await supabase
        .from("digital_receipts")
        .update({
          customer_phone: formData.method === "whatsapp" || formData.method === "sms" ? formData.phone : null,
          customer_email: formData.method === "email" ? formData.email : null,
          sent_via: formData.method,
          sent_at: new Date().toISOString(),
        })
        .eq("id", receipt.id)

      if (error) throw error

      // Here you would integrate with actual services:
      // - WhatsApp Business API for WhatsApp messages
      // - Twilio or similar for SMS
      // - SendGrid, Mailgun, or similar for email

      console.log("Receipt would be sent via:", formData.method)
      console.log("Content:", generateReceiptText())

      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error sending receipt:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send Digital Receipt</DialogTitle>
          <DialogDescription>Send receipt #{receipt.receipt_number} to your customer</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="method">Send via</Label>
            <Select value={formData.method} onValueChange={(value) => setFormData({ ...formData, method: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="whatsapp">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-green-600" />
                    <span>WhatsApp</span>
                  </div>
                </SelectItem>
                <SelectItem value="sms">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="w-4 h-4 text-blue-600" />
                    <span>SMS</span>
                  </div>
                </SelectItem>
                <SelectItem value="email">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-purple-600" />
                    <span>Email</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(formData.method === "whatsapp" || formData.method === "sms") && (
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+27 123 456 789"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          )}

          {formData.method === "email" && (
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="customer@example.com"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="message">Receipt Content</Label>
            <Textarea id="message" rows={8} value={generateReceiptText()} readOnly className="font-mono text-sm" />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Sending..." : `Send via ${formData.method}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
