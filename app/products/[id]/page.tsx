import ProductDetails from "../product-details";

export const metadata = { title: "Laptop details | Laptop Ledger" };

export default async function SingleProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <section className="page">
      <ProductDetails productId={id} />
    </section>
  );
}
