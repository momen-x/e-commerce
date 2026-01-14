import Products from "@/components/ui/products/products";
export default async function Home() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/product`);
  const data = await response.json();
  const theFeaturedProducts = data.products.filter(
    (pro: { isFeatured: boolean }) => pro.isFeatured
  );

  return (
    <div>
      <main>
        <Products
          listOfProducts={theFeaturedProducts}
          notFoundMessage="there are no Featured products"
          billboardId="3a85c53b-8c99-43ad-b3ea-2cfb609d441c"
        />
      </main>
    </div>
  );
}
