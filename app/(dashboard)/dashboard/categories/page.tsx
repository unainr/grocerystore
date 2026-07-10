import { CategoryView } from '@/modules/categories/ui/components/view/category-view'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

const CategoriesPage = async () => {
  const { sessionClaims } = await auth()
  const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role

  if (role !== 'admin') {
    redirect('/')
  }

  return (
    <>
      <CategoryView />
    </>
  )
}

export default CategoriesPage