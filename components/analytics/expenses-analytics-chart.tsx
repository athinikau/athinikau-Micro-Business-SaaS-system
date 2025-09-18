"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface ExpensesAnalyticsChartProps {
  expenses: Array<{ amount: string; category: string }>
}

export function ExpensesAnalyticsChart({ expenses }: ExpensesAnalyticsChartProps) {
  // Group expenses by category
  const categoryTotals = expenses.reduce(
    (acc, expense) => {
      const category = expense.category || "other"
      acc[category] = (acc[category] || 0) + Number(expense.amount)
      return acc
    },
    {} as Record<string, number>,
  )

  const chartData = Object.entries(categoryTotals).map(([category, total]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    amount: total,
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <XAxis dataKey="category" />
        <YAxis />
        <Tooltip
          formatter={(value) => [`R${Number(value).toFixed(2)}`, "Amount"]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar dataKey="amount" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
