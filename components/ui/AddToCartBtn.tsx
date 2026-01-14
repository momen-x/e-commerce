"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, Check } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

interface AddToCartBtnProps {
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    color: { name: string; value: string; id: string };
    size: { name: string; id: string; value: string };
  };
  size?:
    | "sm"
    | "default"
    | "lg"
    | "icon"
    | "icon-sm"
    | "icon-lg"
    | null
    | undefined;
  className?: string;
}

const AddToCartBtn = ({
  product,
  size = "default",
  className = "",
}: AddToCartBtnProps) => {
  const { addToCart, isInCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images,
      color: product.color.name,
      size: product.size.name,
    });

    // Show success state briefly
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
    toast.success("the product added successfuly !");
  };

  const inCart = isInCart(product.id);

  return (
    <Button
      onClick={handleAddToCart}
      size={size}
      className={`flex-1 ${className} ${
        justAdded ? "bg-green-600 hover:bg-green-700" : ""
      }`}
      disabled={justAdded}
    >
      {justAdded ? (
        <>
          <Check className="w-4 h-4 mr-1" />
          Added!
        </>
      ) : (
        <>
          <ShoppingCart className="w-4 h-4 mr-1" />
          {inCart ? "Add More" : "Add to Cart"}
        </>
      )}
    </Button>
  );
};

export default AddToCartBtn;
