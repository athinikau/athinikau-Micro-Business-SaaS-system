export interface CreditScoreFactors {
  paymentHistory: number // 0-100, weight: 35%
  creditUtilization: number // 0-100, weight: 30%
  lengthOfHistory: number // 0-100, weight: 15%
  recentActivity: number // 0-100, weight: 20%
}

export function calculateCreditScore(factors: CreditScoreFactors): number {
  const weights = {
    paymentHistory: 0.35,
    creditUtilization: 0.3,
    lengthOfHistory: 0.15,
    recentActivity: 0.2,
  }

  const score =
    factors.paymentHistory * weights.paymentHistory +
    factors.creditUtilization * weights.creditUtilization +
    factors.lengthOfHistory * weights.lengthOfHistory +
    factors.recentActivity * weights.recentActivity

  return Math.round(Math.max(0, Math.min(100, score)))
}

export function getPaymentHistoryScore(
  transactions: Array<{ status: string; due_date: string; paid_date: string | null }>,
): number {
  if (transactions.length === 0) return 50 // Neutral score for new customers

  const paidOnTime = transactions.filter((t) => {
    if (t.status !== "paid" || !t.paid_date) return false
    return new Date(t.paid_date) <= new Date(t.due_date)
  }).length

  const totalTransactions = transactions.length
  return Math.round((paidOnTime / totalTransactions) * 100)
}

export function getCreditUtilizationScore(outstandingBalance: number, creditLimit: number): number {
  if (creditLimit === 0) return 100 // No limit means perfect utilization score

  const utilization = outstandingBalance / creditLimit

  if (utilization <= 0.1) return 100 // Under 10% utilization
  if (utilization <= 0.3) return 80 // Under 30% utilization
  if (utilization <= 0.5) return 60 // Under 50% utilization
  if (utilization <= 0.7) return 40 // Under 70% utilization
  if (utilization <= 0.9) return 20 // Under 90% utilization

  return 0 // Over 90% utilization
}

export function getLengthOfHistoryScore(firstTransactionDate: string): number {
  const daysSinceFirst = Math.floor((Date.now() - new Date(firstTransactionDate).getTime()) / (1000 * 60 * 60 * 24))

  if (daysSinceFirst >= 365) return 100 // 1+ years
  if (daysSinceFirst >= 180) return 80 // 6+ months
  if (daysSinceFirst >= 90) return 60 // 3+ months
  if (daysSinceFirst >= 30) return 40 // 1+ months

  return 20 // Less than 1 month
}

export function getRecentActivityScore(recentTransactions: Array<{ created_at: string; status: string }>): number {
  const last30Days = recentTransactions.filter(
    (t) => Date.now() - new Date(t.created_at).getTime() < 30 * 24 * 60 * 60 * 1000,
  )

  if (last30Days.length === 0) return 50 // Neutral for no recent activity

  const recentOverdue = last30Days.filter((t) => t.status === "overdue").length
  const recentPaid = last30Days.filter((t) => t.status === "paid").length

  if (recentOverdue > 0) return 20 // Recent overdue payments
  if (recentPaid > 0) return 100 // Recent on-time payments

  return 70 // Recent activity but no payments yet
}

export function getCreditRecommendation(score: number): {
  rating: string
  color: string
  recommendation: string
  suggestedLimit: number
} {
  if (score >= 80) {
    return {
      rating: "Excellent",
      color: "green",
      recommendation: "Approve high credit limits and favorable terms",
      suggestedLimit: 5000,
    }
  }

  if (score >= 60) {
    return {
      rating: "Good",
      color: "blue",
      recommendation: "Approve moderate credit limits with standard terms",
      suggestedLimit: 2500,
    }
  }

  if (score >= 40) {
    return {
      rating: "Fair",
      color: "yellow",
      recommendation: "Approve low credit limits with careful monitoring",
      suggestedLimit: 1000,
    }
  }

  return {
    rating: "Poor",
    color: "red",
    recommendation: "Consider cash-only or very low limits with strict terms",
    suggestedLimit: 500,
  }
}
