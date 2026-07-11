"use client"

import Image from "next/image"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Icon, Icons } from "@/components/icons"
import { DeleteProductDialog } from "./delete-products-dialog"
import { ProductStatusBadge } from "./product-status-badge"
import { Product } from "@/types"



type ProductsTableProps = {
  products: Product[] | undefined
  isLoading: boolean
  isError: boolean
  onEdit: (product: Product) => void
}

export function ProductsTable({ products, isLoading, isError, onEdit }: ProductsTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-white/50 text-sm">
        <Spinner className="size-4" />
        Loading products...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="py-10 text-center text-sm text-red-400">
        Failed to load products.
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-white/40">
        No products yet — add your first one above.
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Image</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell>
              {product.imageUrl ? (
                <div className="relative h-10 w-10 overflow-hidden rounded-md border border-white/10">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-md bg-white/5" />
              )}
            </TableCell>
            <TableCell className="font-medium text-white">{product.name}</TableCell>
            <TableCell className="text-white/70">Rs. {product.price}</TableCell>
            <TableCell className="text-white/70">{product.stock}</TableCell>
            <TableCell className="text-white/70">{product.unit}</TableCell>
            <TableCell>
              <ProductStatusBadge isActive={product.isActive} />
            </TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Button variant="ghost" size="icon" onClick={() => onEdit(product)}>
                  <Icon icon={Icons.edit} size={16} />
                </Button>
                <DeleteProductDialog productId={product.id} productName={product.name} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}