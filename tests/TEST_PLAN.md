# Test plan

## Scope and approach

The Playwright suite checks the user-facing pages in a browser. UI tests stub the app's HTTP API so page behavior can be checked without a live PocketBase or Redis server. Direct unit cases exercise the server-side product input validator, including unusual characters and invalid numeric/length values. Opt-in integration tests exercise persisted create/read/delete behavior and the Redis endpoint.

## Planned coverage

| Area | Scenarios |
| --- | --- |
| Home (`/`) | Page heading and cached copy render after the homepage API is called; links lead to products and add-product form; API failure displays an error. |
| Product list (`/products`) | Products load, brands and prices display, search is case-insensitive, empty search results display, and add links work. |
| Add (`/products/new`) | Brand/model/price/description controls are present; valid input with punctuation and Unicode submits; success navigates to the new product; failed API response is shown. |
| Single product (`/products/:id`) | Product details and price display; edit link works; delete confirmation and API response navigate back to the catalogue. |
| Edit (`/products/:id/edit`) | Existing values populate, changes submit via PATCH, and the saved record is displayed. |
| Admin (`/admin`) | Product totals and quantities per brand are calculated; both graph sections render with a textual count for accessible verification. |
| Input validation | Supported brands, trimming, short and long values, numeric strings, non-numeric and non-positive prices, missing values, and descriptions over the limit. |
| Live services | With `RUN_LIVE_SERVICE_TESTS=1`, create/read/delete a temporary PocketBase product and request homepage content from Redis. |

## Running and reporting

Run `npm run test:e2e`. Playwright prints each test result and writes its HTML report to `playwright-report/`. By default, tests do not create persistent products: UI responses use isolated route mocks. To include integration tests, start PocketBase and Redis, configure `.env.local`, then run `RUN_LIVE_SERVICE_TESTS=1 npm run test:e2e`.
