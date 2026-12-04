import { expect, test, type Page, type Route } from "@playwright/test";
import {
  PRODUCT_BRANDS,
  validateProductInput,
  type Product,
} from "../lib/products";

const initialProducts: Product[] = [
  {
    id: "dell-1",
    brand: "Dell",
    model: "XPS 13",
    price: 1299,
    description: "Compact laptop for work and travel.",
    created: "2026-01-01",
    updated: "2026-01-01",
  },
  {
    id: "lenovo-1",
    brand: "Lenovo",
    model: "ThinkPad X1 Carbon",
    price: 1649,
    description: "Lightweight professional laptop.",
    created: "2026-01-01",
    updated: "2026-01-01",
  },
  {
    id: "acer-1",
    brand: "Acer",
    model: "Aspire 5",
    price: 599,
    description: "Everyday laptop for home and school.",
    created: "2026-01-01",
    updated: "2026-01-01",
  },
];

const homepageContent = {
  eyebrow: "Inventory, made simple",
  title: "Every laptop, accounted for.",
  description: "Browse the range and manage your product catalogue.",
  primaryAction: "Browse laptops",
  secondaryAction: "Add a product",
  highlights: [
    { title: "One clear catalogue", description: "Browse every product." },
    { title: "Changes stay in sync", description: "Update saved products." },
    { title: "Stock, at a glance", description: "Compare brands." },
  ],
  note: "Homepage copy from Redis.",
};

async function mockHomepage(page: Page) {
  let requested = false;
  await page.route("**/api/homepage", async (route) => {
    requested = true;
    await route.fulfill({ json: homepageContent });
  });
  return () => requested;
}

async function mockProductsApi(
  page: Page,
  onRequest?: (route: Route, product: Product | undefined) => void | Promise<void>
) {
  const products = initialProducts.map((product) => ({ ...product }));
  await page.route("**/api/products**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.split("/").filter(Boolean);
    const method = route.request().method();

    if (path.length === 2 && method === "GET") {
      await route.fulfill({ json: products });
      return;
    }

    if (path.length === 3 && path[2] === "dell-1" && method === "GET") {
      await route.fulfill({ json: products.find(({ id }) => id === "dell-1") });
      return;
    }

    if (path.length === 3 && path[2] === "dell-1" && method === "PATCH") {
      const body = route.request().postDataJSON() as Partial<Product>;
      const index = products.findIndex(({ id }) => id === "dell-1");
      products[index] = { ...products[index], ...body };
      await onRequest?.(route, products[index]);
      await route.fulfill({ json: products[index] });
      return;
    }

    if (path.length === 3 && path[2] === "dell-1" && method === "DELETE") {
      products.splice(products.findIndex(({ id }) => id === "dell-1"), 1);
      await route.fulfill({ json: { success: true } });
      return;
    }

    if (path.length === 2 && method === "POST") {
      const body = route.request().postDataJSON() as Omit<Product, "id" | "created" | "updated">;
      const created: Product = {
        ...body,
        id: "new-laptop",
        created: "2026-01-01",
        updated: "2026-01-01",
      };
      products.push(created);
      await onRequest?.(route, created);
      await route.fulfill({ status: 201, json: created });
      return;
    }

    await route.fulfill({ status: 404, json: { error: "Product not found." } });
  });
}

test("home page loads its Redis-backed copy and links to the catalogue", async ({ page }) => {
  const wasRequested = await mockHomepage(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Every laptop, accounted for." })).toBeVisible();
  await expect(page.getByText("Homepage copy from Redis.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Browse laptops/ })).toHaveAttribute("href", "/products");
  expect(wasRequested()).toBe(true);
});

test("home page reports an unavailable cache", async ({ page }) => {
  await page.route("**/api/homepage", (route) =>
    route.fulfill({ status: 503, json: { error: "Unavailable" } })
  );
  await page.goto("/");
  await expect(
    page.getByText("Homepage content is unavailable. Check the Redis connection.")
  ).toBeVisible();
});

test("product list searches products regardless of case", async ({ page }) => {
  await mockProductsApi(page);
  await page.goto("/products");

  await expect(page.getByRole("heading", { name: "All laptops" })).toBeVisible();
  await expect(page.getByText("XPS 13")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search products" }).fill("THINKPAD");
  await expect(page.getByText("ThinkPad X1 Carbon")).toBeVisible();
  await expect(page.getByText("XPS 13")).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search products" }).fill("no matching model");
  await expect(page.getByText("No laptops match that search.")).toBeVisible();
});

test("add product accepts short, punctuated, and Unicode input", async ({ page }) => {
  let submitted: Record<string, unknown> | undefined;
  await mockProductsApi(page, async (route) => {
    submitted = route.request().postDataJSON() as Record<string, unknown>;
  });
  await page.goto("/products/new");

  await expect(page.getByRole("heading", { name: "Add a laptop" })).toBeVisible();
  await expect(page.getByLabel("Brand")).toBeVisible();
  await expect(page.getByLabel("Model")).toBeVisible();
  await expect(page.getByLabel("Price (€)")).toBeVisible();
  await expect(page.getByLabel("Description")).toBeVisible();
  await page.getByLabel("Brand").selectOption("Acer");
  await page.getByLabel("Model").fill("x <Go> / Ω *");
  await page.getByLabel("Price (€)").fill("0.01");
  await page.getByLabel("Description").fill("Symbols: * ? [x] <safe> — café");
  await page.getByRole("button", { name: "Add laptop" }).click();

  await expect(page).toHaveURL(/\/products\/new-laptop$/);
  await expect.poll(() => submitted).toMatchObject({
    brand: "Acer",
    model: "x <Go> / Ω *",
    price: "0.01",
    description: "Symbols: * ? [x] <safe> — café",
  });
});

test("add product displays API validation failures", async ({ page }) => {
  await page.route("**/api/products", (route) =>
    route.fulfill({ status: 400, json: { error: "Description is required." } })
  );
  await page.goto("/products/new");
  await page.getByLabel("Model").fill("Test laptop");
  await page.getByLabel("Price (€)").fill("25");
  await page.getByLabel("Description").fill("A valid product description.");
  await page.getByRole("button", { name: "Add laptop" }).click();
  await expect(page.getByText("Description is required.")).toBeVisible();
  await expect(page).toHaveURL(/\/products\/new$/);
});

test("product details can be edited and the saved values are shown", async ({ page }) => {
  await mockProductsApi(page);
  await page.goto("/products/dell-1");

  await expect(page.getByRole("heading", { name: "XPS 13" })).toBeVisible();
  await expect(page.getByText("€1,299.00")).toBeVisible();
  await page.getByRole("link", { name: "Edit laptop" }).click();
  await expect(page).toHaveURL(/\/products\/dell-1\/edit$/);
  await expect(page.getByLabel("Model")).toHaveValue("XPS 13");
  await page.getByLabel("Model").fill("XPS 13 Updated");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/products\/dell-1$/);
  await expect(page.getByRole("heading", { name: "XPS 13 Updated" })).toBeVisible();
});

test("product details delete the selected record after confirmation", async ({ page }) => {
  await mockProductsApi(page);
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/products/dell-1");
  await expect(page.getByRole("heading", { name: "XPS 13" })).toBeVisible();
  await page.getByRole("button", { name: "Delete laptop" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByText("XPS 13")).toHaveCount(0);
});

test("admin page counts brands and renders both chart sections", async ({ page }) => {
  await mockProductsApi(page);
  await page.goto("/admin");

  await expect(page.getByRole("heading", { name: "Admin statistics" })).toBeVisible();
  await expect(page.getByText("Total products").locator("..")).toContainText("3");
  await expect(page.getByRole("heading", { name: "Stock by brand" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Brand inventory comparison" })).toBeVisible();
  await expect(page.getByLabel("Dell quantity")).toHaveText("1");
  await expect(page.getByLabel("Lenovo quantity")).toHaveText("1");
  await expect(page.getByLabel("Acer quantity")).toHaveText("1");
  await expect(page.getByLabel("Bar chart showing quantity of each brand")).toBeVisible();
  await expect(page.getByLabel("Line chart showing quantity of each brand")).toBeVisible();
});

test("product input validation handles unusual strings and numeric edge cases", () => {
  expect(PRODUCT_BRANDS).toEqual(["Dell", "Lenovo", "Acer"]);
  expect(validateProductInput({
    brand: "Lenovo",
    model: "  X1 <Carbon> / Ω  ",
    price: "0.01",
    description: "  * ? [ ] <tag> — café  ",
  })).toMatchObject({
    success: true,
    data: {
      model: "X1 <Carbon> / Ω",
      price: 0.01,
      description: "* ? [ ] <tag> — café",
    },
  });
  expect(validateProductInput({
    brand: "Dell",
    model: "M".repeat(101),
    price: 10,
    description: "Laptop",
  })).toMatchObject({ success: false });
  expect(validateProductInput({
    brand: "Acer",
    model: "Short",
    price: "1e2",
    description: "D".repeat(2001),
  })).toMatchObject({ success: false });
  for (const price of ["", "NaN", "1*", -1, 0, Number.POSITIVE_INFINITY]) {
    expect(validateProductInput({
      brand: "Dell",
      model: "Model",
      price,
      description: "Laptop",
    })).toMatchObject({ success: false });
  }
  expect(validateProductInput({
    brand: "Other",
    model: "Model",
    price: 10,
    description: "Laptop",
  })).toMatchObject({ success: false });
});

test("live PocketBase create/read/delete persists a product", async ({ request }) => {
  test.skip(
    process.env.RUN_LIVE_SERVICE_TESTS !== "1",
    "Set RUN_LIVE_SERVICE_TESTS=1 with PocketBase running to run persistence integration."
  );

  const model = `Persistence check ${Date.now()}`;
  let productId: string | undefined;

  try {
    const createResponse = await request.post("/api/products", {
      data: {
        brand: "Dell",
        model,
        price: 1,
        description: "Temporary product used by the persistence integration test.",
      },
    });
    expect(createResponse.status()).toBe(201);
    const created = (await createResponse.json()) as Product;
    productId = created.id;

    const readResponse = await request.get(`/api/products/${encodeURIComponent(productId)}`);
    expect(readResponse.ok()).toBe(true);
    expect(await readResponse.json()).toMatchObject({ id: productId, model });
  } finally {
    if (productId) {
      const deleteResponse = await request.delete(
        `/api/products/${encodeURIComponent(productId)}`
      );
      expect(deleteResponse.ok()).toBe(true);
    }
  }
});

test("live homepage endpoint reads content from Redis", async ({ request }) => {
  test.skip(
    process.env.RUN_LIVE_SERVICE_TESTS !== "1",
    "Set RUN_LIVE_SERVICE_TESTS=1 with Redis running to verify the cache connection."
  );

  const response = await request.get("/api/homepage");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toHaveProperty("title");
});
