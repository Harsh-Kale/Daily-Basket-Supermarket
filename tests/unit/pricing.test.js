import { describe, expect, it } from 'vitest';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_CHARGE,
  calculateDeliveryCharge,
  calculateOrderTotals,
  getEffectivePrice,
  validateStockAvailability,
} from '../../api/_lib/pricing.js';
import { computeCartSummary, formatCurrency, getDiscountPercent } from '../../src/utils/format.js';

describe('Pricing and Cart Calculations', () => {
  it('returns discountPrice when valid and lower than regular price', () => {
    expect(getEffectivePrice({ price: 180, discountPrice: 149 })).toBe(149);
    expect(getEffectivePrice({ price: 180, discountPrice: null })).toBe(180);
    expect(getEffectivePrice({ price: 180, discountPrice: 200 })).toBe(180);
  });

  it('throws on invalid negative product price', () => {
    expect(() => getEffectivePrice({ price: -1 })).toThrow('Invalid product price');
  });

  it('calculates delivery charge based on free delivery threshold', () => {
    expect(calculateDeliveryCharge(0)).toBe(0);
    expect(calculateDeliveryCharge(150)).toBe(STANDARD_DELIVERY_CHARGE);
    expect(calculateDeliveryCharge(FREE_DELIVERY_THRESHOLD - 1)).toBe(STANDARD_DELIVERY_CHARGE);
    expect(calculateDeliveryCharge(FREE_DELIVERY_THRESHOLD)).toBe(0);
    expect(calculateDeliveryCharge(800)).toBe(0);
  });

  it('calculates subtotal, delivery charge, and final order total accurately', () => {
    const totals = calculateOrderTotals([
      { unitPrice: 149, quantity: 2 },
      { unitPrice: 60, quantity: 1 },
    ]);
    expect(totals.subtotal).toBe(358);
    expect(totals.deliveryCharge).toBe(STANDARD_DELIVERY_CHARGE);
    expect(totals.totalAmount).toBe(398);
    expect(totals.totalItems).toBe(3);
  });

  it('applies free delivery when order subtotal reaches threshold', () => {
    const totals = calculateOrderTotals([{ unitPrice: 260, quantity: 2 }]);
    expect(totals.subtotal).toBe(520);
    expect(totals.deliveryCharge).toBe(0);
    expect(totals.totalAmount).toBe(520);
  });

  it('validates product stock availability', () => {
    expect(validateStockAvailability({ name: 'Apples', stock: 10, isAvailable: true }, 3)).toEqual({
      valid: true,
    });
    expect(validateStockAvailability({ name: 'Apples', stock: 2, isAvailable: true }, 5)).toEqual({
      valid: false,
      reason: 'Only 2 unit(s) of Apples left in stock',
    });
    expect(validateStockAvailability({ name: 'Apples', stock: 10, isAvailable: false }, 1)).toEqual({
      valid: false,
      reason: 'Product is currently unavailable',
    });
  });

  it('computes frontend cart summary and discount percentage', () => {
    const summary = computeCartSummary([
      { price: 200, discountPrice: 150, quantity: 2 },
    ]);
    expect(summary.subtotal).toBe(300);
    expect(summary.deliveryCharge).toBe(STANDARD_DELIVERY_CHARGE);
    expect(summary.totalAmount).toBe(340);
    expect(summary.itemCount).toBe(2);
    expect(summary.amountToFreeDelivery).toBe(199);
    expect(formatCurrency(340)).toBe('₹340.00');
    expect(getDiscountPercent({ price: 200, discountPrice: 150 })).toBe(25);
  });
});
