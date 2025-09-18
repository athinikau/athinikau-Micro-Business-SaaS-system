"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface SalesChartProps {
  sales: Array<{ total_amount: string; created_at: string }>
}

export function SalesChart({ sales }: SalesChartProps) {
  // Group sales by day for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - i)
    return date.toISOString().split("T")[0]
  }).reverse()

  const chartData = last7Days.map((date) => {
    const daySales = sales.filter((sale) => sale.created_at.split("T")[0] === date)
    const total = daySales.reduce((sum, sale) => sum + Number(sale.total_amount), 0)

    return {
      date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
      sales: total,
    }
  })

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip
          formatter={(value) => [`R${Number(value).toFixed(2)}`, "Sales"]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
