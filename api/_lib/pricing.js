export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_CHARGE = 40;

/**
 * Returns the effective unit price of a product (discountPrice if valid and lower than price).
 */
export function getEffectivePrice(product) {
  if (!product || typeof product.price !== 'number' || product.price < 0) {
    throw new Error('Invalid product price');
  }
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return roundCurrency(product.discountPrice);
  }
  return roundCurrency(product.price);
}

/**
 * Computes delivery charge: free delivery for orders >= FREE_DELIVERY_THRESHOLD, else STANDARD_DELIVERY_CHARGE.
 * Empty cart has 0 delivery charge.
 */
export function calculateDeliveryCharge(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
}

/**
 * Computes cart/order totals from validated line items.
 * Each item must have { unitPrice, quantity }.
 */
export function calculateOrderTotals(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { subtotal: 0, deliveryCharge: 0, totalAmount: 0, totalItems: 0 };
  }

  let subtotal = 0;
  let totalItems = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    const price = Number(item.unitPrice);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error('Item quantity must be a positive integer');
    }
    if (Number.isNaN(price) || price < 0) {
      throw new Error('Item price must be non-negative');
    }
    subtotal += price * qty;
    totalItems += qty;
  }

  subtotal = roundCurrency(subtotal);
  const deliveryCharge = calculateDeliveryCharge(subtotal);
  const totalAmount = roundCurrency(subtotal + deliveryCharge);

  return { subtotal, deliveryCharge, totalAmount, totalItems };
}

/**
 * Validates that requested quantity can be fulfilled by available stock.
 */
export function validateStockAvailability(product, requestedQty) {
  if (!product || !product.isAvailable) {
    return { valid: false, reason: 'Product is currently unavailable' };
  }
  if (!Number.isInteger(requestedQty) || requestedQty < 1) {
    return { valid: false, reason: 'Quantity must be at least 1' };
  }
  if (product.stock < requestedQty) {
    return {
      valid: false,
      reason: `Only ${product.stock} unit(s) of ${product.name} left in stock`,
    };
  }
  return { valid: true };
}

export function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
