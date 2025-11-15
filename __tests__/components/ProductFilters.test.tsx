import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ProductFilters } from '@/components/ProductFilters'
import '@testing-library/jest-dom'

test('updates category filter', () => {
  const onFiltersChange = jest.fn()

  render(
    <ProductFilters
      filters={{ category: '', minPrice: undefined, maxPrice: undefined, inStock: undefined }}
      onFiltersChange={onFiltersChange}
    />
  )

  fireEvent.change(screen.getByLabelText(/category/i), {
    target: { value: 'Electronics' },
  })

  expect(onFiltersChange).toHaveBeenCalledWith({
    category: 'Electronics',
    minPrice: undefined,
    maxPrice: undefined,
    inStock: undefined,
  })
})

test('updates stock availability filter', () => {
  const onFiltersChange = jest.fn()

  render(
    <ProductFilters
      filters={{ category: '', minPrice: undefined, maxPrice: undefined, inStock: undefined }}
      onFiltersChange={onFiltersChange}
    />
  )

  fireEvent.change(screen.getByLabelText(/availability/i), {
    target: { value: 'true' },
  })

  expect(onFiltersChange).toHaveBeenCalledWith({
    category: '',
    minPrice: undefined,
    maxPrice: undefined,
    inStock: true,
  })
})

test('updates price filters after debounce', async () => {
  jest.useFakeTimers()

  const onFiltersChange = jest.fn()

  render(
    <ProductFilters
      filters={{ category: '', minPrice: undefined, maxPrice: undefined, inStock: undefined }}
      onFiltersChange={onFiltersChange}
    />
  )

  fireEvent.change(screen.getByLabelText(/minimum price/i), {
    target: { value: '10' },
  })

  fireEvent.change(screen.getByLabelText(/maximum price/i), {
    target: { value: '50' },
  })

  // fast-forward debounce (500ms)
  jest.advanceTimersByTime(500)

  await waitFor(() => {
    expect(onFiltersChange).toHaveBeenCalledWith({
      category: '',
      minPrice: 10,
      maxPrice: 50,
      inStock: undefined,
    })
  })

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  jest.useRealTimers()
})

test('shows validation when min > max and does not update filters', async () => {
  jest.useFakeTimers()

  const onFiltersChange = jest.fn()

  render(
    <ProductFilters
      filters={{ category: '', minPrice: undefined, maxPrice: undefined, inStock: undefined }}
      onFiltersChange={onFiltersChange}
    />
  )

  fireEvent.change(screen.getByLabelText(/minimum price/i), {
    target: { value: '100' },
  })

  fireEvent.change(screen.getByLabelText(/maximum price/i), {
    target: { value: '50' },
  })

  jest.advanceTimersByTime(500)

  expect(
    await screen.findByText(/min price must be less than or equal to max price/i)
  ).toBeInTheDocument()

  // NO updates should have fired
  expect(onFiltersChange).not.toHaveBeenCalled()

  jest.useRealTimers()
})

test('resets filters when reset button is clicked', () => {
  const onFiltersChange = jest.fn()

  render(
    <ProductFilters
      filters={{ category: 'Electronics', minPrice: 10, maxPrice: 50, inStock: true }}
      onFiltersChange={onFiltersChange}
    />
  )

  fireEvent.click(screen.getByRole('button', { name: /reset filters/i }))

  expect(onFiltersChange).toHaveBeenCalledWith({
    category: '',
    minPrice: undefined,
    maxPrice: undefined,
    inStock: undefined,
  })
})
