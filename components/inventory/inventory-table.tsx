"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, AlertTriangle } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface InventoryItem {
  id: string
  product_name: string
  description: string | null
  category: string | null
  cost_price: string | null
  selling_price: string
  quantity_in_stock: number
  low_stock_threshold: number
  barcode: string | null
  image_url: string | null
  created_at: string
}

interface InventoryTableProps {
  inventory: InventoryItem[]
}

export function InventoryTable({ inventory }: InventoryTableProps) {
  if (inventory.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No products found. Add your first product to get started!</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Cost Price</TableHead>
          <TableHead>Selling Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {inventory.map((item) => {
          const isLowStock = item.quantity_in_stock <= item.low_stock_threshold
          const isOutOfStock = item.quantity_in_stock === 0

          return (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={item.image_url || undefined} alt={item.product_name} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {item.product_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{item.product_name}</p>
                    {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {item.category ? (
                  <Badge variant="outline" className="capitalize">
                    {item.category}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>
                {item.cost_price ? (
                  `R${Number(item.cost_price).toFixed(2)}`
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="font-medium">R{Number(item.selling_price).toFixed(2)}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <span className={isOutOfStock ? "text-red-600" : isLowStock ? "text-orange-600" : ""}>
                    {item.quantity_in_stock}
                  </span>
                  {isLowStock && !isOutOfStock && <AlertTriangle className="h-4 w-4 text-orange-500" />}
                  {isOutOfStock && <AlertTriangle className="h-4 w-4 text-red-500" />}
                </div>
              </TableCell>
              <TableCell>
                {isOutOfStock ? (
                  <Badge variant="destructive">Out of Stock</Badge>
                ) : isLowStock ? (
                  <Badge
                    variant="secondary"
                    className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                  >
                    Low Stock
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  >
                    In Stock
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
