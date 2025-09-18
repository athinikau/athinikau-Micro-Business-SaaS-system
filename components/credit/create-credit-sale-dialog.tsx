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
import { useRouter } from "next/navigation"

interface CreateCreditSaleDialogProps {
  children: React.ReactNode
  customerId: string
  customerName: string
}

export function CreateCreditSaleDialog({ children, customerId, customerName }: CreateCreditSaleDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    paymentTerms: "30", // days
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()
      const amount = Number.parseFloat(formData.amount)
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + Number.parseInt(formData.paymentTerms))

      // Create credit transaction
      const { error: transactionError } = await supabase.from("credit_transactions").insert({
        credit_score_id: customerId,
        transaction_type: "purchase",
        amount: amount,
        due_date: dueDate.toISOString().split("T")[0],
        status: "pending",
      })

      if (transactionError) throw transactionError

      // Update customer's outstanding balance
      const { data: currentScore, error: fetchError } = await supabase
        .from("credit_scores")
        .select("outstanding_balance, total_purchases")
        .eq("id", customerId)
        .single()

      if (fetchError) throw fetchError

      const newOutstanding = Number(currentScore.outstanding_balance) + amount
      const newTotalPurchases = Number(currentScore.total_purchases) + amount

      const { error: updateError } = await supabase
        .from("credit_scores")
        .update({
          outstanding_balance: newOutstanding,
          total_purchases: newTotalPurchases,
          last_transaction_date: new Date().toISOString(),
        })
        .eq("id", customerId)

      if (updateError) throw updateError

      setFormData({
        amount: "",
        description: "",
        paymentTerms: "30",
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error creating credit sale:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Credit Sale</DialogTitle>
          <DialogDescription>Create a Buy Now, Pay Later transaction for {customerName}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Sale Amount (R) *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What was purchased?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentTerms">Payment Terms</Label>
            <Select
              value={formData.paymentTerms}
              onValueChange={(value) => setFormData({ ...formData, paymentTerms: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-muted/50 p-3 rounded-lg text-sm">
            <p className="font-medium mb-1">Payment Due:</p>
            <p className="text-muted-foreground">
              {new Date(Date.now() + Number.parseInt(formData.paymentTerms) * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Credit Sale"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
