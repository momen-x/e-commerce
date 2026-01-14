"use client";

import Lottie from "lottie-react";
import error from "@/app/_public/assets/lottiefiles/error.json";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const ErrorPage = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-linear-to-br from-gray-50 to-white">
      <div className="text-center max-w-md">
        <Lottie animationData={error} className="w-48 h-48 mx-auto mb-8" />

        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          Oops! Something went wrong
        </h1>

        <p className="text-gray-600 mb-8">
          We apologize for the inconvenience. Please try again or return to the
          homepage.
        </p>

        <div className="flex gap-4 justify-center">
          <Button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </Button>

          <Button onClick={() => router.push("/")} variant="outline">
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
