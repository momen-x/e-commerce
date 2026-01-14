import GetBillboard from "@/components/ui/billboard/getBillboard";
import { Eye } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import AddToCartBtn from "../AddToCartBtn";
import Link from "next/link";

const Products = async ({
  listOfProducts,
  notFoundMessage,
  billboardId,
  searchParams,
}: {
  listOfProducts: {
    id: string;
    name: string;
    price: number;
    categoryId: string;
    colorId: string;
    sizeId: string;
    color: { name: string; value: string; id: string };
    size: { name: string; value: string; id: string };
    images: string[];
    isFeatured: boolean;
  }[];
  notFoundMessage: string;
  billboardId: string;
  searchParams?: { colorId?: string; sizeId?: string };
}) => {
  const filteredProducts = listOfProducts.filter((product) => {
    const colorMatch =
      !searchParams?.colorId || product.colorId === searchParams.colorId;
    const sizeMatch =
      !searchParams?.sizeId || product.sizeId === searchParams.sizeId;
    return colorMatch && sizeMatch;
  });

  if (filteredProducts.length === 0) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 max-w-7xl">
        <GetBillboard id={billboardId} />

        <div className="min-h-100 flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-700 mb-2">
              No Products Found
            </h1>
            <p className="text-gray-500">{notFoundMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 max-w-7xl">
      <GetBillboard id={billboardId} />

      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">Products</h1>
        <p className="text-sm md:text-base text-gray-600 mt-1">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "item" : "items"} found
        </p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="group border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            {/* Image Container with Hover Effect */}
            <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
              {product.images && product.images.length > 0 && (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={400}
                  height={300}
                  className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                />
              )}

              {/* Quick View Overlay */}
              <div className="absolute inset-0 bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <Link href={`/${product.categoryId}/product/${product.id}`}>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="transform -translate-y-2 group-hover:translate-y-0 transition-transform cursor-pointer"
                  >
                    <Eye className="w-4 h-4 mr-1 cursor-pointer" />
                    Quick View
                  </Button>
                </Link>
              </div>
            </div>

            {/* Product Info */}
            <div className="p-3 md:p-4">
              {/* Product Name */}
              <h3 className="font-semibold text-base md:text-lg mb-2 line-clamp-2 min-h-12">
                {product.name}
              </h3>

              {/* Price */}
              <div className="mb-3">
                <span className="text-xl md:text-2xl font-bold text-green-600">
                  ${product.price.toFixed(2)}
                </span>
              </div>

              {/* Size and Color Info */}
              <div className="flex flex-wrap gap-2 mb-3 text-xs md:text-sm">
                <span className="bg-gray-100 px-2 py-1 rounded">
                  Size: {product.size.name}
                </span>
                <span className="bg-gray-100 px-2 py-1 rounded">
                  Color: {product.color.name}
                </span>
                <span
                  className="w-7 h-7 rounded-full border-2 border-gray-300"
                  style={{ background: product.color.value }}
                ></span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                <AddToCartBtn product={product} size={"sm"} />

                <Link href={`/${product.categoryId}/product/${product.id}`}>
                  <Button
                    variant="outline"
                    className="flex-1 text-xs md:text-sm py-2 cursor-pointer w-full"
                    size="sm"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    <span>Details</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
