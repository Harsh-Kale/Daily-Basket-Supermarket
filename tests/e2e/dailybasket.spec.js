import { expect, test } from '@playwright/test';

const uniqueEmail = `e2e.customer.${Date.now()}@dailybasket.test`;
const customerPassword = 'CustomerPass123!';

test.describe('DailyBasket End-to-End Shopping & Admin Journeys', () => {
  test('1. Homepage loads correctly with categories and products', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/DailyBasket/);
    await expect(
      page.getByRole('heading', { name: /Fresh Groceries Delivered/i })
    ).toBeVisible();
    await expect(page.getByText('Fresh Shimla Apples').first()).toBeVisible();
    await expect(page.getByText('Shop by Category')).toBeVisible();
  });

  test('2 & 3. Customer can register and log in', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('Full Name').fill('E2E Customer');
    await page.getByLabel('Email Address').fill(uniqueEmail);
    await page.getByLabel('Phone Number').fill('07700900555');
    await page.getByLabel(/Password \(min 8/i).fill(customerPassword);
    await page.getByLabel('Confirm Password').fill(customerPassword);
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByText(`Signed in as ${uniqueEmail}`)).toBeVisible();

    // Logout and log back in
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.goto('/login');
    await page.getByLabel('Email Address').fill(uniqueEmail);
    await page.getByLabel('Password').fill(customerPassword);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/account/);
  });

  test('4, 5, 6, 7 & 8. Search, product details, add to cart, update quantity, and remove', async ({
    page,
  }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Search products by name...').fill('Apples');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText('Fresh Shimla Apples')).toBeVisible();

    // Open product details
    await page.getByRole('link', { name: 'Fresh Shimla Apples' }).first().click();
    await expect(page).toHaveURL(/\/products\/fresh-organic-apples/);
    await expect(page.getByRole('heading', { name: 'Fresh Shimla Apples' })).toBeVisible();

    // Add to cart
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await expect(page.getByTestId('cart-badge')).toHaveText('1');

    // Go to cart and update quantity
    await page.goto('/cart');
    await page.getByRole('button', { name: /Increase quantity of Fresh Shimla Apples/i }).click();
    await expect(page.getByTestId('cart-qty-fresh-organic-apples')).toHaveText('2');
    await expect(page.getByTestId('cart-subtotal')).toHaveText('₹298.00');

    // Remove item
    await page.getByRole('button', { name: /Remove Fresh Shimla Apples from cart/i }).click();
    await expect(page.getByText('Your basket is empty')).toBeVisible();
  });

  test('9, 10 & 11. Checkout, Cash on Delivery order creation, and order history', async ({
    page,
  }) => {
    const orderEmail = `order.e2e.${Date.now()}@dailybasket.test`;
    await page.goto('/register');
    await page.getByLabel('Full Name').fill('Order Tester');
    await page.getByLabel('Email Address').fill(orderEmail);
    await page.getByLabel('Phone Number').fill('07700900777');
    await page.getByLabel(/Password \(min 8/i).fill(customerPassword);
    await page.getByLabel('Confirm Password').fill(customerPassword);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL(/\/account/);

    // Add product and checkout
    await page.goto('/products/fresh-organic-apples');
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await page.goto('/checkout');

    await page.getByLabel('Street Address').fill('25, 100 Feet Road, Indiranagar');
    await page.getByLabel('Town / City').fill('Bengaluru');
    await page.getByLabel('PIN Code').fill('560038');
    await page.getByRole('button', { name: /Place Order/i }).click();

    await expect(page).toHaveURL(/\/account\?orderSuccess=/);
    await expect(page.getByText(/has been confirmed! Payment method: Cash on Delivery/i)).toBeVisible();
    await expect(page.getByText(/DB-/)).toBeVisible();
  });

  test('12 & 13. Unauthorized customer cannot access admin; Admin can manage products', async ({
    page,
  }) => {
    const custEmail = `nonadmin.${Date.now()}@dailybasket.test`;
    await page.goto('/register');
    await page.getByLabel('Full Name').fill('Regular Customer');
    await page.getByLabel('Email Address').fill(custEmail);
    await page.getByLabel('Phone Number').fill('07700900888');
    await page.getByLabel(/Password \(min 8/i).fill(customerPassword);
    await page.getByLabel('Confirm Password').fill(customerPassword);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL(/\/account/);

    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Access Denied' })).toBeVisible();

    // Logout and login as Admin
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.goto('/login');
    await page.getByLabel('Email Address').fill('admin@dailybasket.local');
    await page.getByLabel('Password').fill('Admin@DailyBasket123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();

    // Create a product in Admin Dashboard
    await page.getByRole('tab', { name: 'Products & Inventory' }).click();
    await page.getByLabel('Product Name').fill('E2E Test Mangoes');
    await page.getByLabel('Description').fill('Sweet Alphonso mangoes added during E2E testing.');
    await page.getByLabel('Price (₹)').fill('140');
    await page.getByRole('button', { name: 'Add Product' }).click();

    await expect(page.getByText('E2E Test Mangoes')).toBeVisible();
  });
});
