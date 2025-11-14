'use client'

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react'
import type { FilterOptions, ProductCategory } from '@/types/product'

interface ProductFiltersProps {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
}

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

// Debounce delay in ms
const DEBOUNCE_MS = 500

export function ProductFilters({ filters, onFiltersChange }: ProductFiltersProps) {
  // Local controlled inputs for price so user can type freely
  const [localMin, setLocalMin] = useState<string>(() => (filters.minPrice ?? '') + '')
  const [localMax, setLocalMax] = useState<string>(() => (filters.maxPrice ?? '') + '')
  const [validationMessage, setValidationMessage] = useState<string | null>(null)

  // Sync local inputs if parent filters change (e.g., reset or external updates)
  useEffect(() => {
    setLocalMin(filters.minPrice !== undefined ? String(filters.minPrice) : '')
    setLocalMax(filters.maxPrice !== undefined ? String(filters.maxPrice) : '')
  }, [filters.minPrice, filters.maxPrice])

  const handleCategoryChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({
      ...filters,
      category: e.target.value
    })
  }, [filters, onFiltersChange])

  const handleStockChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value
    let inStock: boolean | undefined = undefined
    if (v === 'true') inStock = true
    if (v === 'false') inStock = false

    onFiltersChange({
      ...filters,
      inStock
    })
  }, [filters, onFiltersChange])

  const handleReset = useCallback(() => {
    setLocalMin('')
    setLocalMax('')
    setValidationMessage(null)
    onFiltersChange({
      category: '',
      minPrice: undefined,
      maxPrice: undefined,
      inStock: undefined
    })
  }, [onFiltersChange])

  // Handlers for local inputs (no immediate parent update)
  const onLocalMinChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setLocalMin(e.target.value)
    setValidationMessage(null)
  }, [])

  const onLocalMaxChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setLocalMax(e.target.value)
    setValidationMessage(null)
  }, [])

  // Debounced effect: apply numeric values to parent only when valid
  useEffect(() => {
    const handler = setTimeout(() => {
      // Parse values (allow empty)
      const min = localMin.trim() === '' ? undefined : parseFloat(localMin)
      const max = localMax.trim() === '' ? undefined : parseFloat(localMax)

      // Validate numeric parsing
      if ((min !== undefined && Number.isNaN(min)) || (max !== undefined && Number.isNaN(max))) {
        setValidationMessage('Please enter valid numbers for Min/Max price.')
        return
      }

      // If both present and min > max, show validation and do NOT apply
      if (min !== undefined && max !== undefined && min > max) {
        setValidationMessage('Min price must be less than or equal to Max price.')
        return
      }

      // Clear validation and apply filters
      setValidationMessage(null)
      onFiltersChange({
        ...filters,
        minPrice: min,
        maxPrice: max
      })
    }, DEBOUNCE_MS)

    return () => clearTimeout(handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localMin, localMax]) // intentionally only depend on local inputs; filters/onFiltersChange are stable in parent

  const filterSummary = useMemo(() => {
    const parts: string[] = []
    if (filters.category) parts.push(`Category: ${filters.category}`)
    if (filters.minPrice !== undefined) parts.push(`Min: $${filters.minPrice}`)
    if (filters.maxPrice !== undefined) parts.push(`Max: $${filters.maxPrice}`)
    if (filters.inStock !== undefined) parts.push(filters.inStock ? 'In Stock' : 'Out of Stock')
    return parts.join(' • ')
  }, [filters])

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="flex flex-col lg:flex-row lg:items-end lg:space-x-4 space-y-4 lg:space-y-0">
        <div className="flex-1">
          <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category-filter"
            value={filters.category}
            onChange={handleCategoryChange}
            className="w-full px-3 py-2 border text-gray-900 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="min-price" className="block text-sm font-medium text-gray-700 mb-1">
            Min Price
          </label>
          <input
            type="number"
            id="min-price"
            inputMode="decimal"
            placeholder="0.00"
            min="0"
            step="0.01"
            value={localMin}
            onChange={onLocalMinChange}
            aria-label="Minimum price"
            className="w-full px-3 py-2 border text-gray-900 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="flex-1">
          <label htmlFor="max-price" className="block text-sm font-medium text-gray-700 mb-1">
            Max Price
          </label>
          <input
            type="number"
            id="max-price"
            inputMode="decimal"
            placeholder="999.99"
            min="0"
            step="0.01"
            value={localMax}
            onChange={onLocalMaxChange}
            aria-label="Maximum price"
            className="w-full px-3 py-2 border text-gray-900 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="flex-1">
          <label htmlFor="stock-filter" className="block text-sm font-medium text-gray-700 mb-1">
            Availability
          </label>
          <select
            id="stock-filter"
            value={filters.inStock === undefined ? '' : filters.inStock.toString()}
            onChange={handleStockChange}
            className="w-full px-3 py-2 border text-gray-900 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Products</option>
            <option value="true">In Stock Only</option>
            <option value="false">Out of Stock Only</option>
          </select>
        </div>

        <div className="flex-shrink-0">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            type="button"
            aria-label="Reset filters"
            title="Reset filters"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Validation message (aria-live for screen readers) */}
      {validationMessage && (
        <div role="alert" aria-live="assertive" className="mt-3 text-sm text-yellow-800">
          {validationMessage}
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500" aria-live="polite">
        {filterSummary || 'All products'}
      </div>
    </div>
  )
}
