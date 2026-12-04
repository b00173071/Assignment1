export const PRODUCT_BRANDS = ["Dell", "Lenovo", "Acer"] as const;

export type ProductBrand = (typeof PRODUCT_BRANDS)[number];

export interface ProductInput {
  brand: ProductBrand;
  model: string;
  price: number;
  description: string;
}

export interface Product extends ProductInput {
  id: string;
  created: string;
  updated: string;
}

export type ProductValidation =
  | { success: true; data: ProductInput }
  | { success: false; error: string };

export function validateProductInput(value: unknown): ProductValidation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { success: false, error: "Product details must be an object." };
  }

  const input = value as Record<string, unknown>;
  const brand = input.brand;
  const model = typeof input.model === "string" ? input.model.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const price =
    typeof input.price === "number" || typeof input.price === "string"
      ? Number(input.price)
      : Number.NaN;

  if (
    typeof brand !== "string" ||
    !PRODUCT_BRANDS.includes(brand as ProductBrand)
  ) {
    return {
      success: false,
      error: `Brand must be one of: ${PRODUCT_BRANDS.join(", ")}.`,
    };
  }

  if (!model || model.length > 100) {
    return {
      success: false,
      error: "Model is required and must be 100 characters or fewer.",
    };
  }

  if (!Number.isFinite(price) || price <= 0) {
    return { success: false, error: "Price must be a positive number." };
  }

  if (!description || description.length > 2000) {
    return {
      success: false,
      error: "Description is required and must be 2,000 characters or fewer.",
    };
  }

  return {
    success: true,
    data: {
      brand: brand as ProductBrand,
      model,
      price,
      description,
    },
  };
}
