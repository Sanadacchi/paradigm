import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Target, Users, Briefcase, Handshake } from 'lucide-react';
import BricksImage from './img/k7mps01.svg';

const stats = [
  { icon: Target, value: "2022", label: "Year of Establishment" },
  { icon: Users, value: "40+", label: "Professional Employees" },
  { icon: Briefcase, value: "17", label: "Completed Projects" },
  { icon: Handshake, value: "4", label: "Companies in the Group" },
];

const LogoStory: React.FC = () => {
  const [more, setMore] = useState(false);
  return (
  <section id="philosophy" className="bg-[#C6C6C5] text-[#535150] overflow-hidden">

    {/* Part 1: About Us (Text + Bricks Placeholder) */}
    <div className="pt-16 sm:pt-24 pb-8 sm:pb-12 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 border-t border-[#535150]/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 sm:gap-12 lg:gap-16 items-center">
        {/* Left: Text Content */}
        <div className="w-full md:w-1/2 space-y-6 sm:space-y-8">
          <h4 className="font-architectural text-xs tracking-[0.2em] text-[#A07457] uppercase">About Us</h4>
          <h2 className="font-architectural text-3xl sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl leading-tight text-[#535150]">
            Designing spaces. <span className="text-[#A07457]">Shaping better experiences.</span>
          </h2>
          <p className="font-body text-base sm:text-lg leading-relaxed opacity-70">
            The Paradigm Architects is the architectural design and consultancy arm of The Paradigm Group. We provide architectural planning, concept and detailed design, space planning, technical documentation, visualisation and professional consultancy, working with clients and project teams to turn ideas into practical, functional and well-considered spaces.
          </p>
          <AnimatePresence initial={false}>
            {more && (
              <motion.div
                id="about-more"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="space-y-4 font-body text-base sm:text-lg leading-relaxed opacity-70">
                  <p>Our strength is the combination of design thinking, technical expertise and collaboration across the wider Paradigm Group. It lets us support projects from early concepts and planning through to coordinated technical design, while specialist group companies support construction, property and procurement.</p>
                  <p>We bring together architectural creativity, technical knowledge and a practical understanding of project delivery. Working alongside the other companies in the group, we contribute design leadership and coordination to projects across different sectors.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={() => setMore((m) => !m)} aria-expanded={more} aria-controls="about-more" className="group flex items-center gap-3 px-8 py-3 border border-[#535150] rounded-full hover:bg-[#A07457] hover:border-[#A07457] hover:text-white transition-all duration-300 pointer-events-auto cursor-pointer">
            <span className="uppercase text-xs tracking-widest">{more ? 'Read Less' : 'Read More'}</span>
            <ArrowRight size={16} className={`transition-transform ${more ? '-rotate-90' : 'group-hover:translate-x-1'}`} />
          </button>
        </div>

        {/* Right: Bricks Image Placeholder */}
        <div className="w-full md:w-1/2 relative flex justify-center">
          <img
            src={BricksImage}
            alt="Architectural Bricks Structure"
            className="w-full max-w-sm sm:max-w-md h-auto object-contain opacity-90 hover:opacity-100 transition-opacity duration-500"
          />
        </div>
      </div>
    </div>

    {/* Part 2: By the Numbers (Stats Grid) */}
    <div className="pt-8 sm:pt-12 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24">
      <div className="max-w-7xl mx-auto mb-10 sm:mb-16">
        <h4 className="font-architectural text-xs tracking-[0.2em] text-[#A07457] uppercase mb-4">By the Numbers</h4>
        <h2 className="font-architectural text-[clamp(1.5rem,7.6vw,1.875rem)] sm:text-4xl leading-tight text-balance text-[#535150]">Proven Results, Solid Foundations</h2>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 border-l border-t border-[#535150]/10">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="p-5 sm:p-8 md:p-10 lg:p-8 xl:p-12 border-b border-r border-[#535150]/10 hover:bg-[#A07457]/5 transition-colors duration-300 flex flex-col justify-between min-h-[10rem] sm:min-h-[14rem] md:min-h-[16rem]"
          >
            <div className="flex justify-between items-start mb-4">
              <stat.icon size={20} strokeWidth={1} className="text-[#535150] opacity-50" />
            </div>

            <div>
              <h3 className="font-architectural text-3xl sm:text-4xl md:text-5xl text-[#535150] mb-2">{stat.value}</h3>
              <p className="font-body text-xs sm:text-sm font-light tracking-wide opacity-80">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>

  </section>
  );
};

export default LogoStory;