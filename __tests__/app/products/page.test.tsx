import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import ProductsPage from '@/app/products/page'

jest.mock('@/lib/api')
import { createProduct, getProducts } from '@/lib/api'

const mockedCreateProduct = createProduct as jest.MockedFunction<typeof createProduct>
const mockedGetProducts = getProducts as jest.MockedFunction<typeof getProducts>

describe('ProductsPage (Add Product Form)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedGetProducts.mockResolvedValue([])
  })

  test('renders all form fields correctly', async () => {
    render(<ProductsPage />)
    
    expect(await screen.findByText(/add new product/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/product name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/stock/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/sku/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/image url/i)).toBeInTheDocument()
  })

  test('shows validation errors on empty submit', async () => {
    render(<ProductsPage />)
    
    const submitButton = screen.getByRole('button', { name: /create product/i })
    fireEvent.click(submitButton)
    
    expect(await screen.findByText(/product name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/description is required/i)).toBeInTheDocument()
    expect(screen.getByText(/category is required/i)).toBeInTheDocument()
    expect(screen.getByText(/sku is required/i)).toBeInTheDocument()
    
  })

  test('shows validation errors for invalid price and stock values', async () => {
    render(<ProductsPage />)
    
    fireEvent.change(screen.getByLabelText(/price/i), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText(/stock/i), { target: { value: '-5' } })
    
    const submitButton = screen.getByRole('button', { name: /create product/i })
    fireEvent.click(submitButton)
    
    expect(await screen.findByText(/price must be greater than 0/i)).toBeInTheDocument()
    expect(await screen.findByText(/stock must be non-negative/i)).toBeInTheDocument()
  })

  test('submits successfully with valid data', async () => {
    const mockProduct = {
      id: '2',
      name: 'Test Product',
      description: 'Nice item',
      category: 'Electronics' as const,
      price: 12.5,
      stock: 10,
      imageUrl: undefined,
      sku: 'SKU123',
      createdAt: '2024-01-10T08:15:00Z',
      updatedAt: '2024-02-15T09:45:00Z'
    }

    mockedCreateProduct.mockResolvedValue({
      success: true,
      data: mockProduct,
    })

    render(<ProductsPage />)
    
    fireEvent.change(screen.getByLabelText(/product name/i), { target: { value: 'Test Product' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Nice item' } })
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Electronics' } })
    fireEvent.change(screen.getByLabelText(/price/i), { target: { value: '12.5' } })
    fireEvent.change(screen.getByLabelText(/stock/i), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText(/sku/i), { target: { value: 'SKU123' } })
    
    const submitButton = screen.getByRole('button', { name: /create product/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockedCreateProduct).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Nice item',
        category: 'Electronics',
        price: 12.5,
        stock: 10,
        sku: 'SKU123',
        imageUrl: undefined,
      })
    })

    const successMessage = await screen.findByText(/product created successfully/i)
    expect(successMessage).toBeInTheDocument()
  })

  test('shows error message when API fails', async () => {
    mockedCreateProduct.mockRejectedValue(new Error('API exploded'))

    render(<ProductsPage />)
    
    fireEvent.change(screen.getByLabelText(/product name/i), { target: { value: 'Test' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Test desc' } })
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Electronics' } })
    fireEvent.change(screen.getByLabelText(/price/i), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText(/stock/i), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText(/sku/i), { target: { value: 'A1' } })
    
    const submitButton = screen.getByRole('button', { name: /create product/i })
    fireEvent.click(submitButton)

    const errorMessage = await screen.findByText(/api exploded/i)
    expect(errorMessage).toBeInTheDocument()
  })

  test('reset form button clears all fields', async () => {
    render(<ProductsPage />)
    
    fireEvent.change(screen.getByLabelText(/product name/i), { target: { value: 'Test Product' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Nice item' } })
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Electronics' } })
    
    const resetButton = screen.getByRole('button', { name: /reset form/i })
    fireEvent.click(resetButton)

    expect(screen.getByLabelText(/product name/i)).toHaveValue('')
    expect(screen.getByLabelText(/description/i)).toHaveValue('')
    expect(screen.getByLabelText(/category/i)).toHaveValue('')
  })

  test('submits form with optional image URL', async () => {
    const mockProduct = {
      id: '3',
      name: 'Product with Image',
      description: 'Has an image',
      category: 'Books' as const,
      price: 19.99,
      stock: 5,
      imageUrl: 'https://example.com/image.jpg',
      sku: 'IMG123',
      createdAt: '2024-01-10T08:15:00Z',
      updatedAt: '2024-02-15T09:45:00Z'
    }

    mockedCreateProduct.mockResolvedValue({
      success: true,
      data: mockProduct,
    })

    render(<ProductsPage />)
    
    fireEvent.change(screen.getByLabelText(/product name/i), { target: { value: 'Product with Image' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Has an image' } })
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Books' } })
    fireEvent.change(screen.getByLabelText(/price/i), { target: { value: '19.99' } })
    fireEvent.change(screen.getByLabelText(/stock/i), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText(/sku/i), { target: { value: 'IMG123' } })
    fireEvent.change(screen.getByLabelText(/image url/i), { target: { value: 'https://example.com/image.jpg' } })
    
    const submitButton = screen.getByRole('button', { name: /create product/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockedCreateProduct).toHaveBeenCalledWith({
        name: 'Product with Image',
        description: 'Has an image',
        category: 'Books',
        price: 19.99,
        stock: 5,
        sku: 'IMG123',
        imageUrl: 'https://example.com/image.jpg',
      })
    })

    expect(await screen.findByText(/product created successfully/i)).toBeInTheDocument()
  })
})