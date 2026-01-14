"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Shield,
  Truck,
  CreditCard,
  Package,
  User,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/contexts/CartContext";
import toast from "react-hot-toast";

const ADMIN_API_URL =
  process.env.NEXT_PUBLIC_ADMIN_API_URL ||
  "https://e-commerce-admin-dashboard-three.vercel.app";
const STORE_ID =
  process.env.NEXT_PUBLIC_STORE_ID || "09b0a706-0cf5-4792-a2e1-317b089fcba0";

const CartPage = () => {
  const router = useRouter();
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    getCartTotal,
    getCartItemsCount,
    clearCart,
  } = useCart();

  const [isLoading, setIsLoading] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [userInfo, setUserInfo] = useState({
    phone: "",
    address: "",
    customerEmail: "",
  });

  const subtotal = getCartTotal();
  const shipping = subtotal > 100 ? 0 : 9.99;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!userInfo.phone || !userInfo.address || !userInfo.customerEmail) {
      toast.error("Please fill in all required fields");
      setShowUserForm(true);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userInfo.customerEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      // STEP 1: Create order with empty orderItems and isPaid: false
      console.log("Step 1: Creating order in admin dashboard...");

      // Ensure no trailing slash in ADMIN_API_URL to prevent double slashes
      const baseUrl = ADMIN_API_URL.replace(/\/$/, "");

      const orderResponse = await fetch(`${baseUrl}/api/${STORE_ID}/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: userInfo.phone,
          address: userInfo.address,
          customerEmail: userInfo.customerEmail,
          isPaid: false,
          orderItems: [], // Empty array initially
        }),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        console.error("Order creation failed:", errorData);
        throw new Error(errorData.message || "Failed to create order");
      }

      const { Order } = await orderResponse.json();
      const orderId = Order.id;

      console.log("Order created successfully:", orderId);

      // Save orderId to localStorage temporarily
      localStorage.setItem("pendingOrderId", orderId);

      // STEP 2: Prepare cart items for Stripe
      const lineItems = cart.map((item) => {
        const imageUrl =
          item.image && item.image[0]
            ? item.image[0].startsWith("http")
              ? item.image[0]
              : `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}${
                  item.image[0]
                }`
            : "";

        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: item.name,
              images: imageUrl ? [imageUrl] : [],
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        };
      });

      // Prepare order items data for webhook
      const orderItemsData = cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      }));

      // STEP 3: Create Stripe checkout session with orderId in metadata
      console.log("Step 2: Creating Stripe checkout session...");
      const stripeResponse = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: lineItems,
          customerEmail: userInfo.customerEmail,
          metadata: {
            orderId: orderId, // Pass orderId to webhook
            storeId: STORE_ID,
            orderItems: JSON.stringify(orderItemsData), // Pass order items to webhook
            totalAmount: (subtotal + shipping).toFixed(2),
          },
        }),
      });

      if (!stripeResponse.ok) {
        const errorData = await stripeResponse.json();
        console.error("Stripe session creation failed:", errorData);
        throw new Error(
          errorData.error ||
            errorData.message ||
            "Failed to create checkout session"
        );
      }

      const { url } = await stripeResponse.json();

      if (!url) {
        throw new Error("No checkout URL provided");
      }

      console.log("Redirecting to Stripe checkout...");
      // Redirect to Stripe Checkout
      window.location.href = url;
    } catch (error) {
      console.error("Checkout error:", error);
      setIsLoading(false);

      let errorMessage = "Checkout failed. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      // Hint for the specific error user is seeing
      if (errorMessage.toLowerCase().includes("signature")) {
        errorMessage =
          "Error: Signature not provided. Check your /api/create-checkout-session route.";
      }

      toast.error(errorMessage);
    }
  };

  const handleUserInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCheckout();
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-linear-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <div className="mx-auto w-48 h-48 bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <ShoppingCart className="w-24 h-24 text-gray-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Your cart is empty
            </h1>
            <p className="text-gray-600 mb-8">
              Looks like you haven&apos;t added any items to your cart yet.
            </p>
            <Button
              onClick={() => router.push("/")}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 px-8"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/products")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Shopping Cart
              </h1>
              <p className="text-gray-600 mt-2">
                {getCartItemsCount()}{" "}
                {getCartItemsCount() === 1 ? "item" : "items"} in your cart
              </p>
            </div>
            <Button
              variant="outline"
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Cart
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Cart Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Cart Items
                </h2>
              </div>

              <div className="divide-y divide-gray-200">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="relative w-32 h-32 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                        {item.image && item.image[0] ? (
                          <Image
                            src={item.image[0]}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                        ) : (
                          <div className="w-full h-full bg-linear-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <Package className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        <Badge className="absolute top-2 left-2 bg-green-100 text-green-800 border-green-200">
                          In Stock
                        </Badge>
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {item.name}
                            </h3>
                            {(item.color || item.size) && (
                              <div className="flex gap-4 mt-1">
                                {item.color && (
                                  <p className="text-gray-500 text-sm">
                                    Color:{" "}
                                    <span className="font-medium">
                                      {item.color}
                                    </span>
                                  </p>
                                )}
                                {item.size && (
                                  <p className="text-gray-500 text-sm">
                                    Size:{" "}
                                    <span className="font-medium">
                                      {item.size}
                                    </span>
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(item.id)}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => decreaseQuantity(item.id)}
                                className="w-8 h-8"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </Button>

                              <span className="w-12 text-center font-medium">
                                {item.quantity}
                              </span>

                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => increaseQuantity(item.id)}
                                className="w-8 h-8"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>

                            <div className="text-right">
                              <p className="font-semibold text-gray-900">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                              <p className="text-sm text-gray-500">
                                ${item.price.toFixed(2)} each
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information Form */}
            {showUserForm && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Shipping Information
                  </CardTitle>
                  <CardDescription>
                    Please provide your details for order delivery
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUserInfoSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="email"
                        className="flex items-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="user@example.com"
                        value={userInfo.customerEmail}
                        onChange={(e) =>
                          setUserInfo({
                            ...userInfo,
                            customerEmail: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="phone"
                        className="flex items-center gap-2"
                      >
                        <Phone className="w-4 h-4" />
                        Phone Number *
                      </Label>
                      <Input
                        id="phone"
                        placeholder="+1 (555) 123-4567"
                        value={userInfo.phone}
                        onChange={(e) =>
                          setUserInfo({ ...userInfo, phone: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="address"
                        className="flex items-center gap-2"
                      >
                        <MapPin className="w-4 h-4" />
                        Shipping Address *
                      </Label>
                      <Input
                        id="address"
                        placeholder="123 Main St, City, State, ZIP"
                        value={userInfo.address}
                        onChange={(e) =>
                          setUserInfo({ ...userInfo, address: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                      >
                        {isLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4 mr-2" />
                            Continue to Payment
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowUserForm(false)}
                        disabled={isLoading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-24">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Order Summary
                </h2>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({getCartItemsCount()} items)</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="border-t pt-4 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>${(subtotal + shipping).toFixed(2)}</span>
                  </div>

                  <p className="text-sm text-gray-500 mt-1">
                    Including all taxes
                  </p>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center gap-6 text-gray-600">
                    <div className="flex flex-col items-center">
                      <Shield className="w-6 h-6 mb-1" />
                      <span className="text-xs">Secure</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Truck className="w-6 h-6 mb-1" />
                      <span className="text-xs">Fast</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <CreditCard className="w-6 h-6 mb-1" />
                      <span className="text-xs">Encrypted</span>
                    </div>
                  </div>
                </div>

                {!showUserForm ? (
                  <Button
                    onClick={() => setShowUserForm(true)}
                    disabled={isLoading || cart.length === 0}
                    size="lg"
                    className="w-full mt-6 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Proceed to Checkout
                  </Button>
                ) : (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 text-center">
                      👆 Please fill in your shipping information above
                    </p>
                  </div>
                )}

                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-600">
                  <p className="font-medium">Payment powered by Stripe</p>
                  <p className="mt-1">Test: 4242 4242 4242 4242</p>
                  <p>Exp: 12/34 | CVC: 123</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
