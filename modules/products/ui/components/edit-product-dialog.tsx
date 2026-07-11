"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ProductEditForm } from "./products-edit-form"

type Product = {
  id: string
  name: string
  description: string | null
  price: string
  unit: string
  stock: number
  imageUrl: string | null
  categoryId: string | null
  isActive: boolean
}

type EditProductDialogProps = {
  product: Product | null
  onClose: () => void
}

export function EditProductDialog({ product, onClose }: EditProductDialogProps) {
  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
        </DialogHeader>
        {product && <ProductEditForm product={product} onSuccess={onClose} />}
      </DialogContent>
    </Dialog>
  )
}