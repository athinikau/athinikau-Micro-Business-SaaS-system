"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface TopProductsChartProps {
  saleItems: Array<{
    quantity: number
    inventory: {
      product_name: string
    } | null
  }>
}

export function TopProductsChart({ saleItems }: TopProductsChartProps) {
  // Group by product and sum quantities
  const productTotals = saleItems.reduce(
    (acc, item) => {
      if (item.inventory?.product_name) {
        const productName = item.inventory.product_name
        acc[productName] = (acc[productName] || 0) + item.quantity
      }
      return acc
    },
    {} as Record<string, number>,
  )

  const chartData = Object.entries(productTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([product, quantity]) => ({
      product: product.length > 15 ? `${product.slice(0, 15)}...` : product,
      quantity,
    }))

  if (chartData.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No product sales data available</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="horizontal">
        <XAxis type="number" />
        <YAxis dataKey="product" type="category" width={100} />
        <Tooltip
          formatter={(value) => [`${value}`, "Quantity Sold"]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar dataKey="quantity" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
