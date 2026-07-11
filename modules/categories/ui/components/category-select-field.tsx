// components/category-select-field.tsx
"use client"

import {
  Field,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCategory } from "@/modules/categories/hooks/use-category"

type CategorySelectFieldProps = {
  value: string
  onChange: (value: string) => void
  fieldName: string
}

export function CategorySelectField({ value, onChange, fieldName }: CategorySelectFieldProps) {
  const { data: categories, isLoading } = useCategory()
  const selectedName = categories?.find((c) => c.id === value)?.name

  if (isLoading) {
    return (
      <Field>
        <FieldLabel htmlFor={fieldName}>Category</FieldLabel>
        <div className="h-9 flex items-center px-3 text-sm text-white/40 border border-white/10 rounded-md">
          Loading categories...
        </div>
      </Field>
    )
  }

  return (
    <Field>
      <FieldLabel htmlFor={fieldName}>Category</FieldLabel>
      <Select value={value} onValueChange={(val) => onChange(val ?? "")}>
        <SelectTrigger id={fieldName}>
          <SelectValue placeholder="Select category">{selectedName}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {categories?.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}