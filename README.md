# DailyBasket – Neighbourhood Supermarket E-Commerce Website

DailyBasket is a full-stack neighbourhood supermarket e-commerce web application built with **React.js + Vite + Tailwind CSS**, **Vercel Serverless Functions (Node.js)**, and **MongoDB (Mongoose)**.

## Features

- **Public Storefront (Prerendered HTML + SEO)**:
  - Homepage with hero banner, product search, categories, featured products, best sellers, special offers, and store locations.
  - Shop & Category pages with search, category/price/availability filtering, sorting, and pagination.
  - Product detail pages (`/products/:slug`) with SEO-friendly URLs, stock status, quantity selector, and related products.
  - Store Locations, About Us, and Contact Us (with Zod-validated backend submission).
- **Shopping Cart & Cash on Delivery Checkout**:
  - Persistent `localStorage` cart with live item count, subtotal, and free delivery threshold (£40+).
  - Server-side price & stock validation and atomic stock updates in MongoDB.
- **Authentication & Role-Based Access Control**:
  - Customer registration & login with `bcryptjs` password hashing and HTTP-only JWT cookies.
  - Protected Customer Account (`/account`) with profile, saved addresses, and order history.
  - Protected Admin Dashboard (`/admin`) with overview stats, product/inventory/category/order/store/customer management.
- **SEO & Structured Data**:
  - Dynamic `<title>`, meta descriptions, canonical URLs, Open Graph tags, `/sitemap.xml`, `/robots.txt`, and Schema.org JSON-LD (`Organization`, `WebSite`, `GroceryStore`, `Product`, `Offer`, `BreadcrumbList`).
- **CI/CD (GitHub Actions + Vercel)**:
  - `.github/workflows/ci.yml`: Runs ESLint, Vitest + V8 coverage, production build + prerendering, and Playwright E2E tests on pull requests and pushes to `main`.
  - `.github/workflows/deploy.yml`: Runs all verification checks and deploys to Vercel production on `main`.

## Tech Stack

- **Frontend**: React 18, Vite 6, React Router DOM, Tailwind CSS, Lucide Icons
- **Backend**: Vercel Serverless Functions (`/api`), Zod validation, `bcryptjs`, `jsonwebtoken`
- **Database**: MongoDB Atlas & Mongoose ODM (with `mongodb-memory-server` fallback for local dev/tests when `MONGODB_URI` is empty)
- **Testing**: Vitest, React Testing Library, V8 Coverage, Playwright

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and set your values:
   ```env
   VITE_API_BASE_URL=/api
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/dailybasket?retryWrites=true&w=majority
   JWT_SECRET=your-strong-secret-at-least-32-chars
   NODE_ENV=development
   SITE_URL=http://localhost:5173
   ```
   > **Note**: If `MONGODB_URI` is left blank in development, the app automatically uses an in-memory MongoDB instance and seeds sample products, categories, stores, and an admin user (`admin@dailybasket.local` / `Admin@DailyBasket123`).

3. **MongoDB Compass**:
   Open MongoDB Compass and paste your `MONGODB_URI` connection string to inspect the `users`, `products`, `categories`, `orders`, `stores`, and `contactmessages` collections.

4. **Run locally**:
   ```bash
   npm run dev
   ```

5. **Build for production (with prerendering & sitemap)**:
   ```bash
   npm run build
   npm run preview
   ```

## Testing Commands

```bash
npm run lint           # ESLint check
npm run test           # Vitest unit & integration tests
npm run test:coverage  # Vitest with V8 coverage report
npm run test:e2e       # Playwright end-to-end tests
```

## CI/CD & Vercel Deployment

1. Push this repository to GitHub (`main` branch).
2. Connect the repository to a **Vercel** project and add production environment variables (`MONGODB_URI`, `JWT_SECRET`, `SITE_URL`, `NODE_ENV=production`).
3. Add the following **GitHub Repository Secrets** for `.github/workflows/deploy.yml`:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
