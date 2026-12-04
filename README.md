# Laptop Ledger

A responsive Next.js and PocketBase product-management app for a ten-laptop proof-of-concept inventory. Products can be listed, searched, added, viewed, edited, and deleted. The admin page compares quantities by brand with Recharts and Chart.js.

## Run locally

1. Copy `.env.example` to `.env.local` and set the PocketBase superuser credentials. Do not commit credentials.
2. Start the local backends with `docker compose up -d --build`. PocketBase uses the checked-in `pb_data` and migrations; Redis stores its data in a named volume. The Redis password in the example URL is for local development only.
3. Run `npm run seed:products` once. It creates the `products` collection if needed and adds four Dell, four Lenovo, and two Acer laptops without duplicating seeded models.
4. Run `npm run dev` and open `http://localhost:3000`.

Run `docker compose down` to stop the services. The PocketBase data directory and Redis volume are preserved.

The product API requires `brand` (Dell, Lenovo, or Acer), `model`, `price`, and `description`. API requests use server-side PocketBase superuser authentication; credentials are never sent to the browser. The homepage copy is stored under the Redis key `laptop-ledger:homepage:v1` and read on each homepage load. On first access the app initializes that key with the starter copy.

## API

- `GET /api/products` — list all products
- `POST /api/products` — create a product
- `GET /api/products/:id` — read one product
- `PATCH /api/products/:id` — update a product
- `DELETE /api/products/:id` — delete a product
- `GET /api/homepage` — return homepage copy from Redis

## Performance choices

1. **Keep the shared shell and route shells as Server Components.** Only the interactive inventory forms, search, homepage data loader, and admin dashboard use client JavaScript. This avoids shipping client-side code for the shared layout and static page structure.
2. **Load both chart libraries only on `/admin`.** The chart components are dynamically imported from the admin page and are not part of the JavaScript loaded by the home, product list, or product form pages. This limits the cost of the visualization dependencies to the route that needs them.

## Admin graph comparison

The Recharts bar chart uses separate bars to make brand quantities easy to compare as discrete categories. The Chart.js line chart connects the same brand quantities to emphasize the relative change from one category to the next. Both charts are built from the `GET /api/products` records, grouped by the three supported brands; the dashboard also includes brands with zero products.

## Tests

`tests/TEST_PLAN.md` documents the page and validation coverage. Run `npm run test:e2e`; its UI tests mock API responses so they do not require live PocketBase or Redis services. To also run the opt-in live persistence/cache checks, start both services and run `RUN_LIVE_SERVICE_TESTS=1 npm run test:e2e`.
