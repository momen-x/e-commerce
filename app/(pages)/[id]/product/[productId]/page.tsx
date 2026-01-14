import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import AddToCartBtn from "@/components/ui/AddToCartBtn";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product info",
  description: "Shopping Fun",
};
const ProductInfoPage = async ({
  params,
}: {
  params: Promise<{ productId: string; id: string }>;
}) => {
  const { productId, id } = await params;

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/product/${productId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Product Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The requested product could not be loaded.
          </p>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const { product } = await response.json();

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Back Button */}
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/${id}`} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to previous page
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="relative aspect-square rounded-lg overflow-hidden border bg-gray-50">
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-gray-400">No Image</span>
              </div>
            )}

            {product.isFeatured && (
              <div className="absolute top-3 left-3">
                <Badge className="bg-green-600 hover:bg-green-700">
                  Featured
                </Badge>
              </div>
            )}
          </div>

          {/* Image Gallery */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((image: string, index: number) => (
                <div
                  key={index}
                  className="relative aspect-square rounded-md overflow-hidden border cursor-pointer hover:border-gray-400 transition"
                >
                  <Image
                    src={image}
                    alt={`${product.name} - ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 25vw, 100px"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          {/* Product Name & Price */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {product.name}
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-green-600">
                ${product.price.toFixed(2)}
              </span>
              {product.isFeatured && (
                <Badge
                  variant="outline"
                  className="border-green-600 text-green-600"
                >
                  Featured Product
                </Badge>
              )}
            </div>
          </div>

          {/* Product ID */}
          <div className="text-sm text-gray-500">
            Product ID: <span className="font-mono">{product.id}</span>
          </div>

          {/* Product Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Size */}
            <div className="border rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Size</h3>
              <div className="flex items-center gap-2">
                {product.size?.value && (
                  <div
                    className=" flex items-center justify-center text-sm font-medium"
                    title={product.size.value}
                  >
                    {product.size.value}
                  </div>
                )}
                <span className="font-medium">
                  {product.size?.name || "Not specified"}
                </span>
              </div>
            </div>

            {/* Color */}
            <div className="border rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Color</h3>
              <div className="flex items-center gap-2">
                {product.color?.value && (
                  <div
                    className="w-8 h-8 rounded-full border"
                    style={{ backgroundColor: product.color.value }}
                    title={product.color.value}
                  />
                )}
                <span className="font-medium">
                  {product.color?.name || "Not specified"}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <AddToCartBtn product={product} />

          {/* Additional Info */}
          <div className="border-t pt-6 mt-6">
            <h3 className="font-semibold mb-3">Product Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className="font-medium">
                  {product.isFeatured ? "Featured" : "Standard"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Size ID</span>
                <span className="font-mono text-xs">{product.sizeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Color ID</span>
                <span className="font-mono text-xs">{product.colorId}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInfoPage;
