"use client"
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export default function ScrollReveal({ children }) {
  const ref = useRef(null);

  // Track if the element is in the viewport, only once
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{ willChange: "opacity, transform" }}
    >
      {children}
    </motion.div>
  );
}
