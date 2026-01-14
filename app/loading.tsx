"use client";

import Lottie from "lottie-react";
import loading from "@/app/_public/assets/lottiefiles/loading.json";
import { motion } from "framer-motion";

const LoadingPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center"
      >
        <Lottie
          animationData={loading}
          className="w-40 h-40 mx-auto"
          loop={true}
        />
        
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <h2 className="text-xl font-semibold text-gray-800 mt-4">
            Loading...
          </h2>
          <p className="text-gray-500 mt-2">
            Please wait a moment
          </p>
        </motion.div>
      </motion.div>
      
      {/* Simple dots animation */}
      <div className="flex space-x-2 mt-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-blue-500 rounded-full"
            animate={{
              y: ["0%", "-50%", "0%"],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingPage;