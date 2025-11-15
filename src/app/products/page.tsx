'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { createProduct, getProducts } from '@/lib/api'
import type { CreateProductRequest, ProductCategory, Product } from '@/types/product'

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(100, 'Name too long'),
  description: z.string().min(1, 'Description is required').max(500, 'Description too long'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0.01, 'Price must be greater than 0').max(999999, 'Price too high'),
  stock: z.number().int().min(0, 'Stock must be non-negative'),
  sku: z.string().min(1, 'SKU is required').max(20, 'SKU too long'),
  imageUrl: z.string().url('Invalid URL').optional().or(z.literal(''))
})

type ProductFormData = z.infer<typeof productSchema>

const categories: ProductCategory[] = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Beauty',
  'Automotive'
]

export default function ProductsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [products, setProducts] = useState<Product[] | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(true)

  const messageRef = useRef<HTMLDivElement | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setFocus,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      price: undefined as unknown as number,
      stock: undefined as unknown as number,
      sku: '',
      imageUrl: ''
    }
  })

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoadingProducts(true)
      try {
        const data = await getProducts()
        if (!mounted) return
        setProducts(data)
      } catch (err) {
        console.error('Failed to load products', err)
        setProducts([])
      } finally {
        if (mounted) setLoadingProducts(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (submitMessage && messageRef.current) {
      messageRef.current.focus()
      messageRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [submitMessage])

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const productData: CreateProductRequest = {
        ...data,
        imageUrl: data.imageUrl ? data.imageUrl : undefined
      }

      const res = await createProduct(productData)
      if (!res || !res.success || !res.data) {
        throw new Error(res?.message || 'Failed to create product')
      }

      setProducts(prev => (prev ? [...prev, res.data] : [res.data]))

      setSubmitMessage({ type: 'success', text: 'Product created successfully!' })
      reset()
      setFocus('name')
    } catch (err) {
      console.error('createProduct error:', err)
      const message = err instanceof Error ? err.message : 'Something went wrong while creating product'
      setSubmitMessage({ type: 'error', text: message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Product</h2>

        {submitMessage && (
          <div
            ref={messageRef}
            tabIndex={-1}
            role={submitMessage.type === 'error' ? 'alert' : 'status'}
            aria-live={submitMessage.type === 'error' ? 'assertive' : 'polite'}
            className={`mb-4 p-3 rounded-md text-sm ${
              submitMessage.type === 'error'
                ? 'bg-error-100 text-error-700 border border-error-200'
                : 'bg-success-100 text-gray-700 border border-success-200'
            }`}
          >
            {submitMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-gray-500" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              id="name"
              {...register('name')}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.name ? 'border-error-500' : 'border-gray-300'
              }`}
              placeholder="Enter product name"
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-error-600" role="alert">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              id="description"
              rows={3}
              {...register('description')}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.description ? 'border-error-500' : 'border-gray-300'
              }`}
              placeholder="Enter product description"
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-error-600" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                id="category"
                {...register('category')}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.category ? 'border-error-500' : 'border-gray-300'
                }`}
                aria-invalid={!!errors.category}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-error-600" role="alert">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="sku" className="block text-sm font-medium text-gray-700 mb-1">
                SKU *
              </label>
              <input
                type="text"
                id="sku"
                {...register('sku')}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.sku ? 'border-error-500' : 'border-gray-300'
                }`}
                placeholder="Enter SKU"
                aria-invalid={!!errors.sku}
              />
              {errors.sku && (
                <p className="mt-1 text-sm text-error-600" role="alert">
                  {errors.sku.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                Price ($) *
              </label>
              <input
                type="number"
                id="price"
                step="0.01"
                min="0"
                {...register('price', { valueAsNumber: true })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.price ? 'border-error-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
                aria-invalid={!!errors.price}
              />
              {errors.price && (
                <p className="mt-1 text-sm text-error-600" role="alert">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                id="stock"
                min="0"
                {...register('stock', { valueAsNumber: true })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.stock ? 'border-error-500' : 'border-gray-300'
                }`}
                placeholder="0"
                aria-invalid={!!errors.stock}
              />
              {errors.stock && (
                <p className="mt-1 text-sm text-error-600" role="alert">
                  {errors.stock.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
              Image URL (Optional)
            </label>
            <input
              type="url"
              id="imageUrl"
              {...register('imageUrl')}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.imageUrl ? 'border-error-500' : 'border-gray-300'
              }`}
              placeholder="https://example.com/image.jpg"
              aria-invalid={!!errors.imageUrl}
            />
            {errors.imageUrl && (
              <p className="mt-1 text-sm text-error-600" role="alert">
                {errors.imageUrl.message}
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset()
                setSubmitMessage(null)
              }}
            >
              Reset Form
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
