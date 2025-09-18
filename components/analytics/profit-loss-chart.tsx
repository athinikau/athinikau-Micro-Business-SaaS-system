"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"

interface ProfitLossChartProps {
  sales: Array<{ total_amount: string; created_at: string }>
  expenses: Array<{ amount: string; created_at: string }>
}

export function ProfitLossChart({ sales, expenses }: ProfitLossChartProps) {
  // Group by day for the last 30 days
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - i)
    return date.toISOString().split("T")[0]
  }).reverse()

  const chartData = last30Days.map((date) => {
    const daySales = sales.filter((sale) => sale.created_at.split("T")[0] === date)
    const dayExpenses = expenses.filter((expense) => expense.created_at.split("T")[0] === date)

    const totalSales = daySales.reduce((sum, sale) => sum + Number(sale.total_amount), 0)
    const totalExpenses = dayExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    const profit = totalSales - totalExpenses

    return {
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      sales: totalSales,
      expenses: totalExpenses,
      profit,
    }
  })

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" className="text-muted-foreground" />
        <YAxis className="text-muted-foreground" />
        <Tooltip
          formatter={(value, name) => [`R${Number(value).toFixed(2)}`, name]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend />
        <Line type="monotone" dataKey="sales" stroke="hsl(var(--chart-1))" strokeWidth={2} name="Sales" />
        <Line type="monotone" dataKey="expenses" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Expenses" />
        <Line type="monotone" dataKey="profit" stroke="hsl(var(--chart-3))" strokeWidth={2} name="Profit" />
      </LineChart>
    </ResponsiveContainer>
  )
}
