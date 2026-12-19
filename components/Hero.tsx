import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { LucideChevronDown } from 'lucide-react';

const Hero: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 0.5], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  return (
    <section id="vision" className="relative h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-[#C6C6C5]">
      <motion.div style={{ y, opacity }} className="z-10 text-center px-4 sm:px-8">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="font-body text-[0.6rem] sm:text-xs uppercase tracking-[0.4em] pl-[0.4em] sm:tracking-[0.8em] sm:pl-[0.8em] text-[#535150] mb-6 sm:mb-8 [@media(max-height:500px)]:mb-4"
        >
          From Vision to Reality
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 1.2 }}
          className="font-body text-[clamp(2.5rem,min(12vw,20svh),8rem)] font-bold text-[#535150] leading-none tracking-tighter"
        >
          STRUCTURAL<br />DYNAMICS
        </motion.h1>
        <motion.a
          href="#companies"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="inline-block mt-6 sm:mt-8 py-2 font-body text-xs sm:text-sm text-[#535150] hover:text-[#6b4a35] transition-colors [@media(max-height:500px)]:hidden"
        >
          The Paradigm Architects, <span className="underline underline-offset-4 decoration-[#A07457]">a Paradigm Group company</span>
        </motion.a>
      </motion.div>

      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/2 left-0 w-full h-px bg-[#535150]" />
        <div className="absolute left-1/2 top-0 w-px h-full bg-[#535150]" />
      </div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 [@media(max-height:500px)]:bottom-4 text-[#535150]/30"
      >
        <LucideChevronDown size={30} />
      </motion.div>
    </section>
  );
};

export default Hero;