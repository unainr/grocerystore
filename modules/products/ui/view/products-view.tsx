"use client"

import { useState } from "react"
import { ProductForm } from "../components/products-form"
import { ProductsTable } from "../components/products-table"
import { EditProductDialog } from "../components/edit-product-dialog"
import { useProduct } from "../../hooks/use-product"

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

export const ProductsView = () => {
  const { data: products, isLoading, isError } = useProduct()
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Products</h1>
        <p className="text-sm text-white/50">Manage your store products</p>
      </div>

      <ProductForm />

      <div className="rounded-lg border border-white/10">
        <ProductsTable
          products={products}
          isLoading={isLoading}
          isError={isError}
          onEdit={setEditingProduct}
        />
      </div>

      <EditProductDialog product={editingProduct} onClose={() => setEditingProduct(null)} />
    </div>
  )
}