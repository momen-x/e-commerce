// import { NextRequest, NextResponse } from "next/server";
// import Stripe from "stripe";

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
//   apiVersion: "2025-12-15.clover",
// });

// const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
// const ADMIN_API_URL =
//   process.env.NEXT_PUBLIC_ADMIN_API_URL ||
//   "https://e-commerce-admin-dashboard-three.vercel.app";

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.text();
//     const signature = req.headers.get("stripe-signature");

//     if (!signature) {
//       return new NextResponse("No signature provided", { status: 400 });
//     }

//     let event: Stripe.Event;

//     try {
//       event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
//     } catch (err) {
//       console.error("Webhook signature verification failed:", err);
//       return new NextResponse(
//         `Webhook Error: ${
//           err instanceof Error ? err.message : "Unknown error"
//         }`,
//         { status: 400 }
//       );
//     }

//     // Handle successful payment
//     if (event.type === "checkout.session.completed") {
//       const session = event.data.object as Stripe.Checkout.Session;
//       const metadata = session.metadata;

//       if (metadata?.orderId && metadata?.storeId) {
//         const { orderId, storeId, orderItems } = metadata;
//         const baseUrl = ADMIN_API_URL.replace(/\/$/, "");

//         try {
//           // Update order to isPaid: true
//           const updateResponse = await fetch(
//             `${baseUrl}/api/${storeId}/order/${orderId}`,
//             {
//               method: "PATCH",
//               headers: {
//                 "Content-Type": "application/json",
//               },
//               body: JSON.stringify({
//                 isPaid: true,
//                 orderItems: orderItems ? JSON.parse(orderItems) : [],
//               }),
//             }
//           );

//           if (!updateResponse.ok) {
//             console.error(
//               "Failed to update order:",
//               await updateResponse.text()
//             );
//           } else {
//             console.log("✅ Order updated successfully:", orderId);
//           }
//         } catch (dbError) {
//           console.error("Error updating order:", dbError);
//         }
//       }
//     }

//     return new NextResponse(null, { status: 200 });
//   } catch (error) {
//     console.error("Webhook error:", error);
//     return new NextResponse("Webhook handler failed", { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-12-15.clover",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const ADMIN_API_URL =
  process.env.NEXT_PUBLIC_ADMIN_API_URL ||
  "https://e-commerce-admin-dashboard-three.vercel.app";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return new NextResponse("No signature provided", { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return new NextResponse(
        `Webhook Error: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
        { status: 400 }
      );
    }

    // Handle successful payment
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata;

      if (metadata?.orderId && metadata?.storeId) {
        const { orderId, storeId, orderItems } = metadata;
        console.log("the metadata.orderItems is ", orderId);
        const baseUrl = ADMIN_API_URL.replace(/\/$/, "");

        console.log(`Processing order ${orderId} for store ${storeId}`);

        try {
          // Parse order items from metadata (stored as string in Stripe)
          const parsedOrderItems = orderItems ? JSON.parse(orderItems) : [];

          // Update order to isPaid: true and save order items
          const updateResponse = await fetch(
            `${baseUrl}/api/${storeId}/order/${orderId}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                isPaid: true,
                orderItems: parsedOrderItems,
              }),
            }
          );

          if (!updateResponse.ok) {
            console.error(
              "Failed to update order:",
              await updateResponse.text()
            );
          } else {
            console.log("✅ Order updated successfully:", orderId);
            console.log("✅ Items added:", parsedOrderItems.length);
          }
        } catch (dbError) {
          console.error("Error updating order:", dbError);
        }
      } else {
        console.warn("Missing metadata in Stripe session:", session.id);
      }
    }

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("Webhook error:", error);
    return new NextResponse("Webhook handler failed", { status: 500 });
  }
}
