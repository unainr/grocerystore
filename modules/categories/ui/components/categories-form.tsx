"use client"

import { useForm } from "@tanstack/react-form"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { CategoriesSchema } from "../../server/schema"
import { useCreateCategories } from "../../hooks/use-create-categories"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/spinner"



export function CategoriesForm() {
    const {mutate,isPending}= useCreateCategories()
  const form = useForm({
    defaultValues: {
      name: "",
    },
    validators: {
      onSubmit: CategoriesSchema,
    },
    onSubmit:  ({ value }) => {
      mutate(value,{
        onSuccess:()=>{
            toast.success("Category created successfully")
            form.reset()
        }
      })
    },
  })

  return (
   <Card className="w-full sm:max-w-md">
  <CardHeader>
    <CardTitle>Add Category</CardTitle>
    <CardDescription>
      Create a new category to organize your products.
    </CardDescription>
  </CardHeader>
  <CardContent>
    <form
      id="categories-form"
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
                <FieldLabel htmlFor={field.name}>Category Name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="e.g. Dairy & Eggs"
                  autoComplete="off"
                  autoFocus
                />
                {isInvalid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )
          }}
        />
      </FieldGroup>
    </form>
  </CardContent>
  <CardFooter>
    <Field orientation="horizontal">
      <Button
        type="button"
        variant="outline"
        onClick={() => form.reset()}
        disabled={isPending}
      >
        Reset
      </Button>
      <Button disabled={isPending} type="submit" form="categories-form">
        {isPending ? <Spinner /> : "Save Category"}
      </Button>
    </Field>
  </CardFooter>
</Card>
  )
}
