import { motion } from "framer-motion";

export const LoadingScreen = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#FAFAFA] overflow-hidden">
      {/* Soft Ambient Background - Continuous breathing */}
      <motion.div
        className="absolute w-[400px] h-[400px] bg-[#D94F8E]/10 blur-[80px] rounded-full pointer-events-none"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-[350px] h-[350px] bg-[#3C329D]/10 blur-[80px] rounded-full translate-x-12 translate-y-12 pointer-events-none"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2.5,
        }}
      />

      {/* Main Logo Container - continuous hover after entrance */}
      <motion.div
        className="relative flex items-center z-10 scale-[1.5]"
        initial={{ y: 0 }}
        animate={{ y: [-4, 4, -4] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      >
        {/* Left Half SVG */}
        <motion.svg
          width="42"
          height="38"
          viewBox="0 0 42 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.path
            d="M41.5846 37.9408H14.1113L5.24011 25.5152L0 18.1765L6.06593 10.0162H6.07019L13.5068 0L41.5846 37.9408Z"
            stroke="#D94F8E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, fill: "rgba(217, 79, 142, 0)" }}
            animate={{
              pathLength: [0, 1, 1, 0, 0],
              fill: [
                "rgba(217, 79, 142, 0)",
                "rgba(217, 79, 142, 0.2)",
                "rgba(217, 79, 142, 1)",
                "rgba(217, 79, 142, 0.2)",
                "rgba(217, 79, 142, 0)",
              ],
            }}
            transition={{
              duration: 4,
              times: [0, 0.3, 0.5, 0.8, 1],
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.svg>

        {/* Right Half SVG */}
        <motion.svg
          className="-ml-4" // Pulls the right half significantly closer
          width="69"
          height="75"
          viewBox="0 0 69 75"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.path
            d="M68.6067 74.4598H40.2011L39.2519 73.1317L0 18.1595L13.4983 0L62.4727 66.1761L68.6067 74.4598Z"
            stroke="#3C329D"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, fill: "rgba(60, 50, 157, 0)" }}
            animate={{
              pathLength: [0, 1, 1, 0, 0],
              fill: [
                "rgba(60, 50, 157, 0)",
                "rgba(60, 50, 157, 0.2)",
                "rgba(60, 50, 157, 1)",
                "rgba(60, 50, 157, 0.2)",
                "rgba(60, 50, 157, 0)",
              ],
            }}
            transition={{
              duration: 4,
              times: [0, 0.3, 0.5, 0.8, 1],
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.2,
            }}
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};
