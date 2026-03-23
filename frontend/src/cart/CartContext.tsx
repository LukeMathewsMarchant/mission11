import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { Book, CartItem } from '../types'

// In-memory cart shape stored in context + sessionStorage.
interface CartState {
  items: CartItem[]
}

// Cart actions that can mutate state through the reducer.
type CartAction =
  | { type: 'ADD_ITEM'; payload: Book }
  | { type: 'SET_QUANTITY'; payload: { bookId: number; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { bookId: number } }
  | { type: 'CLEAR' }

interface CartContextValue {
  items: CartItem[]
  totalQuantity: number
  totalPrice: number
  addItem: (book: Book) => void
  setQuantity: (bookId: number, quantity: number) => void
  removeItem: (bookId: number) => void
  clear: () => void
}

const STORAGE_KEY = 'mission11-cart'

// Pure reducer:
// given current state + action, returns next state.
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      // If book already exists in cart, increase quantity.
      const existing = state.items.find((i) => i.book.bookId === action.payload.bookId)
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.book.bookId === action.payload.bookId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        }
      }

      // Otherwise add a brand-new line item with qty=1.
      return {
        items: [...state.items, { book: action.payload, quantity: 1 }],
      }
    }
    case 'SET_QUANTITY': {
      const { bookId, quantity } = action.payload
      // Qty 0 (or negative) removes the item from cart.
      if (quantity <= 0) {
        return { items: state.items.filter((item) => item.book.bookId !== bookId) }
      }

      return {
        items: state.items.map((item) =>
          item.book.bookId === bookId ? { ...item, quantity } : item,
        ),
      }
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter((item) => item.book.bookId !== action.payload.bookId) }
    case 'CLEAR':
      return { items: [] }
    default:
      return state
  }
}

function getInitialState(): CartState {
  // Rehydrate cart from this browser tab/session if available.
  const raw = sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return { items: [] }

  try {
    const parsed = JSON.parse(raw) as CartState
    return parsed
  } catch {
    return { items: [] }
  }
}

const CartContext = createContext<CartContextValue | null>(null)

// Provider wraps the app so any component can read/update cart.
export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, getInitialState)

  useEffect(() => {
    // Persist every cart change for session-level continuity.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<CartContextValue>(() => {
    // Derived values used by UI badges/summaries.
    const totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = state.items.reduce((sum, item) => sum + item.quantity * item.book.price, 0)

    return {
      items: state.items,
      totalQuantity,
      totalPrice,
      addItem: (book) => dispatch({ type: 'ADD_ITEM', payload: book }),
      setQuantity: (bookId, quantity) =>
        dispatch({ type: 'SET_QUANTITY', payload: { bookId, quantity } }),
      removeItem: (bookId) => dispatch({ type: 'REMOVE_ITEM', payload: { bookId } }),
      clear: () => dispatch({ type: 'CLEAR' }),
    }
  }, [state])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  // Consumer helper so components can do: const cart = useCart()
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }

  return context
}

