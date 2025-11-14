# AI Collaboration Challenge - Bulk Operations Feature

## Feature Request
Add a bulk operations feature that allows users to select multiple products and perform batch actions (price updates, category changes, deletion) with confirmation dialogs and undo functionality.

## 1. AI Tool Selection

**Which AI tool would you choose and why?**

I would choose ChatGPT (GPT-5 model) for this task. The ChatGPT understands the frontend patterns, including React, Next Js, Typescript, Context and API integration. It can generate component level code, with proper error handling and safety-first approach for critical features like batch deletions and price updates. It can maintain context across the entire app and design intutive confirmation flows, which makes it ideal for building bulk operation features.

## 2. Comprehensive Prompt

**Write your complete prompt including context about the codebase architecture and any constraints:**

I need to implement a bulk operations feature for a product management system, and you are helping me to implement it. Before generating any code, here are all the details you might need before hand.

#Codebase Architecture
1. Next.js 13 (App router)
2. React 18 with Tailwind CSS
3. Typescript
4. Local component state (useState) for filtering and UI state

#Basic Functionality
- Fetches products using getProducts()
- Stores them in local state (products, filteredProducts)
- Implements client-side filtering inside a useEffect
- Renders a grid of ProductCard components

#Product Schema

interface Product {
  id: string
  name: string
  description: string
  category: string
  price: number
  stock: number
  imageUrl?: string
  sku: string
  createdAt: string
  updatedAt: string
}

#Features Requirements
1. Selection Mechanism
- Add checkboxes to select individual products
- "Select All" checkbox (respects current filters)
- Display selected count badge
- Clear selection button

2. Batch Actions
Implement three batch operations with the following constraints:
a) Bulk Price Update
- Allow percentage increase/decrease or fixed amount
- Input validation: prices must be > 0 and < $1,000,000
- Show preview of changes before applying

b) Bulk Category Change
- Dropdown with existing categories
- Validate category exists in database


c) Bulk Delete
- Soft delete (set status to 'archived')
- Prevent deletion if products have pending orders
- Cannot be undone (show strong warning)

3. Confirmation Dialogs
- Multi-step confirmation for destructive actions (delete)
- Show affected product count and names (max 5, then "and X more...")
- Preview changes in a modal before execution

#Technical Constraints
1. Use React client components only (Next.js App Router rules).
2. Maintain clean separation of concerns:
- Selection state
- Bulk actions state
- API mutation logic
3. Preserve existing components unless necessary to extend.
4. Don’t introduce unnecessary re-renders
5. A short explanation of “Why this approach?”

## 3. Collaboration Approach

**How would you iterate and collaborate with the AI tool to implement this feature?**

To implement this feature smoothly, I'd collaborate withe hte AI tool in an interactive and structred way. 

1. Start with high-level architecture and state design
First, I’d ask the AI to help me shape the high-level structure:

- What new states do I need? (selectedProducts, bulkActionState, dialogs, etc.)
- Where should these states live to avoid unnecessary re-renders?
- How should I divide responsibilities between components?
- This ensures we agree on the skeleton before writing any code.

2. Break features into small chunks
Instead of asking the AI to generate everything at once, I’d iterate step-by-step:

- Selection mechanism
- Batch actions UI
- Bulk API mutations
- Confirmation modals
- Validation & previews

3. Iterate and update exisiting codebase
The things that are missed out at first, I'd complete those by adding or removing feaures, such as:
- Roles and permission of the admin to perform certain actions
- Add undo functionality for price and category changes
- Add error handling logic and UI changes if necessary
- Manage loading state along with success or error message notifications
- Add ARIA lables

4. Review and adjust the generated code
After using the AI generated code:
- I'll review it for correctness and typesaftey.
- I'll ask it to revise sections that don't align with my codebase patterns, and try to understand the logic behind certain sections.
- I'll validate the edge cases like performance, scalability and optimization


Basically, I use the AI like a experienced senior engineer sitting next to me, giving guidance, catching mistakes, and helping refine complex logic.