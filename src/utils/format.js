export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_CHARGE = 40;

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return `₹${num.toFixed(2)}`;
}

export function getDisplayPrice(product) {
  if (
    product &&
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product?.price || 0;
}

export function hasDiscount(product) {
  return Boolean(
    product &&
      typeof product.discountPrice === 'number' &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
  );
}

export function getDiscountPercent(product) {
  if (!hasDiscount(product)) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

export function computeCartSummary(items) {
  const subtotal = Math.round(
    items.reduce((sum, item) => sum + getDisplayPrice(item) * item.quantity, 0) * 100
  ) / 100;
  const deliveryCharge =
    subtotal <= 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
  const totalAmount = Math.round((subtotal + deliveryCharge) * 100) / 100;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const amountToFreeDelivery = Math.max(
    0,
    Math.round((FREE_DELIVERY_THRESHOLD - subtotal) * 100) / 100
  );

  return { subtotal, deliveryCharge, totalAmount, itemCount, amountToFreeDelivery };
}
