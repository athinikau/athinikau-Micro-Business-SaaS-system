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
import { useRouter } from "next/navigation"

interface AddCustomerCreditDialogProps {
  children: React.ReactNode
  userId: string
}

export function AddCustomerCreditDialog({ children, userId }: AddCustomerCreditDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    creditLimit: "1000",
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from("credit_scores").insert({
        user_id: userId,
        customer_name: formData.customerName,
        customer_phone: formData.customerPhone,
        credit_limit: Number.parseFloat(formData.creditLimit),
        payment_history_score: 50, // Start with neutral score
      })

      if (error) throw error

      setFormData({
        customerName: "",
        customerPhone: "",
        creditLimit: "1000",
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error adding customer:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Credit Customer</DialogTitle>
          <DialogDescription>Add a new customer to your credit system with BNPL capabilities.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName">Customer Name *</Label>
            <Input
              id="customerName"
              placeholder="Enter customer name"
              required
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerPhone">Phone Number *</Label>
            <Input
              id="customerPhone"
              type="tel"
              placeholder="+27 123 456 789"
              required
              value={formData.customerPhone}
              onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="creditLimit">Initial Credit Limit (R) *</Label>
            <Input
              id="creditLimit"
              type="number"
              step="0.01"
              placeholder="1000.00"
              required
              value={formData.creditLimit}
              onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
            />
          </div>

          <div className="bg-muted/50 p-3 rounded-lg text-sm">
            <p className="font-medium mb-1">Initial Settings:</p>
            <ul className="text-muted-foreground space-y-1">
              <li>• Credit score starts at 50/100</li>
              <li>• Score improves with on-time payments</li>
              <li>• Score decreases with late payments</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Customer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
