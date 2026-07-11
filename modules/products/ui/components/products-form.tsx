"use client"

import { useForm } from "@tanstack/react-form"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/spinner"
import { useCreateProducts } from "../../hooks/use-create-products"
import { useCategory } from "@/modules/categories/hooks/use-category"
import { ProductFormSchema } from "../../server/schema"
import { ImageUpload } from "@/lib/image-upload"
import Image from "next/image"
import { Icon, Icons } from "@/components/icons"
import { CategorySelectField } from "@/modules/categories/ui/components/category-select-field"

export function ProductForm() {
  const [open, setOpen] = useState(false)
  const { mutate, isPending } = useCreateProducts()
  const [imageUploading, setImageUploading] = useState(false)

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: { handleChange: (value: string) => void }
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImageUploading(true)
    try {
      const url = await ImageUpload(file)
      if (url) {
        field.handleChange(url)
        toast.success("Image uploaded")
      } else {
        toast.error("Failed to upload image")
      }
    } catch {
      toast.error("Error uploading image")
    } finally {
      setImageUploading(false)
    }
  }

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      price: "",
      unit: "pcs",
      stock: 0,
      imageUrl: "",
      categoryId: "",
      isActive: true,
    },
    validators: {
      onSubmit: ProductFormSchema,
    },
    onSubmit: ({ value }) => {
      mutate(value, {
        onSuccess: () => {
          toast.success("Product created successfully")
          form.reset()
          setOpen(false)
        },
      })
    },
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="primary">
            <Icon icon={Icons.add} size={16} />
            Add Product
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Product</DialogTitle>
          <DialogDescription>
            Add a new product to your store.
          </DialogDescription>
        </DialogHeader>

        <form
          id="product-form"
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field
              name="name"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Product Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="e.g. Fresh Milk 1L"
                      autoComplete="off"
                      autoFocus
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            />

            <form.Field
              name="description"
              children={(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Short description of the product"
                    rows={3}
                  />
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <form.Field
                name="price"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Price (Rs.)</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="150.00"
                        inputMode="decimal"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />

              <form.Field
                name="stock"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Stock</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(Number(e.target.value))}
                        aria-invalid={isInvalid}
                        placeholder="0"
                        min={0}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <form.Field
                name="unit"
                children={(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Unit</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(val) => field.handleChange(val || "")}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pcs">pcs</SelectItem>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="g">g</SelectItem>
                        <SelectItem value="dozen">dozen</SelectItem>
                        <SelectItem value="pack">pack</SelectItem>
                        <SelectItem value="ltr">ltr</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />

          <form.Field
  name="categoryId"
  children={(field) => (
    <CategorySelectField
      fieldName={field.name}
      value={field.state.value}
      onChange={field.handleChange}
    />
  )}
/>
            </div>

            <form.Field
              name="imageUrl"
              children={(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Product Image</FieldLabel>

                  {field.state.value && (
                    <div className="relative mb-2 h-32 w-32 overflow-hidden rounded-lg border border-white/10">
                      <Image
                        src={field.state.value}
                        alt="Product preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <Input
                    id={field.name}
                    type="file"
                    accept="image/*"
                    disabled={imageUploading}
                    onChange={(e) => handleImageUpload(e, field)}
                  />

                  {imageUploading && (
                    <p className="text-xs text-white/50 flex items-center gap-1.5 mt-1">
                      <Spinner className="size-3" />
                      Uploading...
                    </p>
                  )}
                </Field>
              )}
            />

            <form.Field
              name="isActive"
              children={(field) => (
                <Field orientation="horizontal">
                  <FieldLabel htmlFor={field.name}>Active</FieldLabel>
                  <Switch
                    id={field.name}
                    checked={field.state.value}
                    onCheckedChange={(val) => field.handleChange(val)}
                  />
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isPending}
          >
            Reset
          </Button>
          <Button disabled={isPending ||imageUploading} type="submit" form="product-form">
            {isPending ? <Spinner /> : "Save Product"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}