import nextEnv from "@next/env";
import PocketBase from "pocketbase";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const baseUrl = process.env.POCKETBASE_URL;
const email = process.env.POCKETBASE_SUPERUSER_EMAIL;
const password = process.env.POCKETBASE_SUPERUSER_PASSWORD;

if (!baseUrl || !email || !password) {
  console.error(
    "Set POCKETBASE_URL, POCKETBASE_SUPERUSER_EMAIL, and POCKETBASE_SUPERUSER_PASSWORD."
  );
  process.exitCode = 1;
} else {
  const pb = new PocketBase(baseUrl);
  pb.autoCancellation(false);

  try {
    await pb.collection("_superusers").authWithPassword(email, password);

    try {
      await pb.collections.getOne("products");
    } catch (error) {
      if (error.status !== 404) throw error;
      await pb.collections.create({
        name: "products",
        type: "base",
        fields: [
          { name: "brand", type: "select", required: true, maxSelect: 1, values: ["Dell", "Lenovo", "Acer"] },
          { name: "model", type: "text", required: true, min: 1, max: 100 },
          { name: "price", type: "number", required: true, min: 0 },
          { name: "description", type: "text", required: true, min: 1, max: 2000 },
        ],
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null,
      });
      console.log('Created the PocketBase "products" collection.');
    }

    const seedProducts = [
      { brand: "Dell", model: "XPS 13", price: 1299, description: "Compact premium laptop with an OLED display and Intel Core Ultra performance." },
      { brand: "Dell", model: "XPS 15", price: 1799, description: "A powerful creator laptop with a spacious display and dedicated graphics." },
      { brand: "Dell", model: "Inspiron 14", price: 749, description: "Everyday productivity in a lightweight 14-inch design." },
      { brand: "Dell", model: "Latitude 7440", price: 1499, description: "A secure, business-ready laptop designed for hybrid work." },
      { brand: "Lenovo", model: "ThinkPad X1 Carbon", price: 1649, description: "An ultralight business laptop with a durable carbon-fibre chassis." },
      { brand: "Lenovo", model: "ThinkPad T14", price: 1199, description: "A reliable professional laptop with a comfortable keyboard and broad connectivity." },
      { brand: "Lenovo", model: "Yoga 7", price: 999, description: "A versatile 2-in-1 laptop with a vivid touchscreen and flexible hinge." },
      { brand: "Lenovo", model: "IdeaPad Slim 5", price: 699, description: "A slim everyday laptop balancing responsive performance and portability." },
      { brand: "Acer", model: "Swift Go 14", price: 899, description: "A portable laptop with an OLED screen for work, study, and travel." },
      { brand: "Acer", model: "Aspire 5", price: 599, description: "A practical, value-focused laptop for everyday home and school tasks." },
    ];

    const existing = await pb.collection("products").getFullList({
      fields: "brand,model",
    });
    const knownProducts = new Set(
      existing.map((product) => `${product.brand}:${product.model}`)
    );

    let added = 0;
    for (const product of seedProducts) {
      if (knownProducts.has(`${product.brand}:${product.model}`)) continue;
      await pb.collection("products").create(product);
      added += 1;
    }

    console.log(`Seeded ${added} laptop product${added === 1 ? "" : "s"}.`);
  } catch (error) {
    console.error("Could not seed PocketBase products:", error);
    process.exitCode = 1;
  }
}
