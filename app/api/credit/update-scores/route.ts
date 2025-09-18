import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import {
  calculateCreditScore,
  getPaymentHistoryScore,
  getCreditUtilizationScore,
  getLengthOfHistoryScore,
  getRecentActivityScore,
} from "@/lib/credit-scoring"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all credit customers for this user
    const { data: creditCustomers, error: customersError } = await supabase
      .from("credit_scores")
      .select("*")
      .eq("user_id", user.id)

    if (customersError) throw customersError

    // Update scores for each customer
    for (const customer of creditCustomers) {
      // Get customer's transaction history
      const { data: transactions, error: transactionsError } = await supabase
        .from("credit_transactions")
        .select("*")
        .eq("credit_score_id", customer.id)
        .order("created_at", { ascending: true })

      if (transactionsError) continue

      if (transactions.length === 0) continue

      // Calculate score factors
      const paymentHistory = getPaymentHistoryScore(transactions)
      const creditUtilization = getCreditUtilizationScore(
        Number(customer.outstanding_balance),
        Number(customer.credit_limit),
      )
      const lengthOfHistory = getLengthOfHistoryScore(transactions[0].created_at)
      const recentActivity = getRecentActivityScore(transactions.slice(-10))

      // Calculate overall score
      const newScore = calculateCreditScore({
        paymentHistory,
        creditUtilization,
        lengthOfHistory,
        recentActivity,
      })

      // Update customer's score
      await supabase.from("credit_scores").update({ payment_history_score: newScore }).eq("id", customer.id)
    }

    return NextResponse.json({ message: "Credit scores updated successfully" })
  } catch (error) {
    console.error("Error updating credit scores:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
