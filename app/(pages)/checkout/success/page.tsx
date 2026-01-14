"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, Package, Mail } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";

const CheckoutSuccess = () => {
  const searchParams = useSearchParams();

  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();

  const [isVerifying, setIsVerifying] = useState(true);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    const handleSuccess = async () => {
      if (!sessionId) {
        setIsVerifying(false);
        return;
      }

      try {
        // Get the orderId from localStorage
        const pendingOrderId = localStorage.getItem("pendingOrderId");

        if (pendingOrderId) {
          setOrderId(pendingOrderId);

          // Save orderId permanently and remove pending
          localStorage.setItem("lastOrderId", pendingOrderId);
          localStorage.removeItem("pendingOrderId");
        }

        // Clear the cart from localStorage
        localStorage.removeItem("shopping-cart");

        // Clear cart state
        clearCart();

        console.log("✅ Cart cleared successfully");
        console.log("✅ Order ID saved:", pendingOrderId);

        // Optional: Verify the session with your backend
        try {
          const response = await fetch(
            `/api/verify-session?session_id=${sessionId}`
          );

          if (response.ok) {
            const data = await response.json();
            setOrderDetails(data);
          }
        } catch (error) {
          console.error("Error verifying session:", error);
        }
      } catch (error) {
        console.error("Error handling success:", error);
      } finally {
        setIsVerifying(false);
      }
    };

    handleSuccess();
  }, [sessionId, clearCart]);

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-600 mb-4" />
          <p className="text-gray-600">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Invalid Session
          </h1>
          <p className="text-gray-600 mb-6">
            No checkout session found. Please try again.
          </p>
          <Button asChild>
            <Link href="/cart">Return to Cart</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="rounded-full bg-green-100 p-4">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
          </div>

          {/* Success Message */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Payment Successful!
            </h1>
            <p className="text-lg text-gray-600 mb-2">
              Thank you for your purchase.
            </p>
            <p className="text-gray-500">
              Your order has been confirmed and will be shipped soon.
            </p>
          </div>

          {/* Order ID Display */}
          {orderId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <div className="flex items-center gap-3 mb-2">
                <Package className="w-6 h-6 text-blue-600" />
                <h2 className="font-semibold text-lg text-blue-900">
                  Order Information
                </h2>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-mono text-blue-900 font-semibold">
                    {orderId}
                  </span>
                </div>
                {orderDetails && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-semibold text-blue-900">
                        ${(orderDetails.amount_total / 100).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Status:</span>
                      <span className="text-green-600 font-semibold capitalize">
                        {orderDetails.payment_status}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* What's Next */}
          <div className="bg-linear-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              What&apos;s Next?
            </h3>
            <ul className="space-y-3 text-sm text-blue-800">
              <li className="flex items-start gap-3">
                <span className="text-lg">📧</span>
                <span>
                  You&apos;ll receive an email confirmation shortly with your
                  order details
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">📦</span>
                <span>
                  We&apos;ll send you tracking information once your order ships
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">💳</span>
                <span>A receipt has been sent to your email address</span>
              </li>
              {orderId && (
                <li className="flex items-start gap-3">
                  <span className="text-lg">🔍</span>
                  <span>
                    You can track your order using Order ID:{" "}
                    <strong>{orderId}</strong>
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild className="flex-1" size="lg">
              <Link href="/">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1" size="lg">
              <Link href="/orders">View My Orders</Link>
            </Button>
          </div>

          {/* Session Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 text-center">
              Session ID: {sessionId}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;
