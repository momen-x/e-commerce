"use client";

import Lottie from "lottie-react";
import notFound from "@/app/_public/assets/lottiefiles/notFound.json";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error?: Error & { digest?: string };
  reset?: () => void;
  statusCode?: number;
  title?: string;
}

const ErrorPage = ({
  error,
  reset,
  statusCode = 500,
  title = "Something went wrong",
}: ErrorPageProps) => {
  const router = useRouter();

  const errorMessage = error?.message || title;
  const errorStatus = statusCode.toString();
  const isNotFound = statusCode === 404;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <Lottie animationData={notFound} className="w-75 h-75" />

      <h1 className="text-error mb-2 font-semibold">
        {errorStatus} - {errorMessage}
      </h1>

      <h3 className="mb-3 text-textSecondary max-w-125">
        {isNotFound
          ? "Sorry, the page you are looking for doesn't exist."
          : "Sorry, an unexpected error occurred."}
      </h3>

      <div className="pt-4 flex gap-4">
        <Button
          onClick={() => router.push("/")}
          className="px-4 py-2 text-base"
        >
          Go Home
        </Button>

        {reset && (
          <Button
            onClick={reset}
            variant="outline"
            className="px-4 py-2 text-base"
          >
            Try Again
          </Button>
        )}
      </div>
    </div>
  );
};

export default ErrorPage;
