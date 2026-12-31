import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from '../../src/components/ProductCard';
import { CartProvider, useCart } from '../../src/context/CartContext';
import { ToastProvider } from '../../src/context/ToastContext';

const sampleProduct = {
  _id: 'p1',
  name: 'Fresh Shimla Apples',
  slug: 'fresh-organic-apples',
  category: { name: 'Fresh Fruits', slug: 'fresh-fruits' },
  categorySlug: 'fresh-fruits',
  price: 180,
  discountPrice: 149,
  images: ['/images/products/fresh-organic-apples.png'],
  stock: 15,
  isAvailable: true,
  unit: '1 kg pack',
};

function CartHarness() {
  const { itemCount, subtotal, addItem, updateQuantity, removeItem } = useCart();
  return (
    <div>
      <span data-testid="count">{itemCount}</span>
      <span data-testid="subtotal">{subtotal}</span>
      <button type="button" onClick={() => addItem(sampleProduct, 2)}>
        Add Two
      </button>
      <button type="button" onClick={() => updateQuantity('p1', 3)}>
        Set Three
      </button>
      <button type="button" onClick={() => removeItem('p1')}>
        Remove
      </button>
    </div>
  );
}

describe('Frontend Components and CartContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders ProductCard with discount price and adds item to cart', () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <CartProvider>
            <ProductCard product={sampleProduct} />
            <CartHarness />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Fresh Shimla Apples')).toBeInTheDocument();
    expect(screen.getByText('₹149.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add fresh shimla apples to cart/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('subtotal')).toHaveTextContent('149');
  });

  it('updates quantities and removes items in CartContext', () => {
    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    fireEvent.click(screen.getByText('Add Two'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('subtotal')).toHaveTextContent('298');

    fireEvent.click(screen.getByText('Set Three'));
    expect(screen.getByTestId('count')).toHaveTextContent('3');
    expect(screen.getByTestId('subtotal')).toHaveTextContent('447');

    fireEvent.click(screen.getByText('Remove'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
});
