"use client"
import { motion,AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export default function AnimatedBox() {

    const [isVisible, setIsVisible] = useState(true);

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: -50 }}      // start
      animate={{ opacity: 1, y: 0 }}        // end
      transition={{ duration: 2 }}        // duration
      className="w-32 h-32 bg-blue-500"
      >
      Hello
    </motion.div>


<motion.button
  whileHover={{ scale: 1.1 }}
  whileTap={{ scale: 0.9 }}
  className="px-4 py-2 bg-green-500 rounded"
>
  Click Me
</motion.button>

 <button onClick={() => setIsVisible(!isVisible)}>Toggle</button>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}     // When it appears
            animate={{ opacity: 1, y: 0 }}       // Animate to this
            exit={{ opacity: 0, y: -50 }}        // Animate when removed
            transition={{ duration: 3 }}
            className="mt-4 p-4 bg-purple-500"
          >
            Goodbye 👋
          </motion.div>
        )}
      </AnimatePresence>
    
    <motion.div
  drag
  dragConstraints={{ left: -100, right: 100, top:-100,bottom:100  }}
  className="w-24 h-24 bg-yellow-500 cursor-pointer"
>
  Drag Me
</motion.div>


<motion.div
  animate={{ x: 100 }}
  transition={{ type: "spring", stiffness: 300 }}
>
  Springy Box
</motion.div>




    </>
  );
}
