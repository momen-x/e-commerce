import Products from "@/components/ui/products/products";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Our Products",
  description: "Shopping Fun",
};
const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const getCategory = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/category/${id}`
  );
  const category = await getCategory.json();

  const getProducts = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/product`);

  const data = await getProducts.json();
  const allProducts = data.products;
  //   const getSize=await fetch(`${process.env.NEXT_PUBLIC_API_URL}/size/${}`)

  const filteredProducts = allProducts.filter(
    (pro: { categoryId: string }) => pro.categoryId === id
  );

  return (
    <div>
      <Products
        listOfProducts={filteredProducts}
        notFoundMessage="This category does not have any product yet"
        billboardId={category.category.billboardId}
      />
    </div>
  );
};

export default page;
