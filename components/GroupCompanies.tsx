import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { companies } from './companies.ts';

/**
 * The Paradigm Group and its companies. Panels sit side by side on large
 * screens and stack on smaller ones; the selected panel opens up.
 */
const GroupCompanies: React.FC = () => {
    const [active, setActive] = useState(0);

    return (
        <section id="companies" className="bg-[#3d3d3d] text-[#C6C6C5] py-16 sm:py-24 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 overflow-hidden">
            <div className="max-w-7xl mx-auto">

                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 sm:mb-16 gap-6 sm:gap-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        <h4 className="font-architectural text-xs tracking-[0.2em] text-[#A07457] uppercase mb-4">The Paradigm Group</h4>
                        <h2 className="font-architectural text-[clamp(1.5rem,7.6vw,1.875rem)] sm:text-4xl md:text-5xl xl:text-6xl leading-tight">
                            One Group <br />
                            <span className="text-[#A07457]">Many Skills</span>
                        </h2>
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                        className="w-full max-w-2xl lg:w-1/3 font-body text-base sm:text-lg opacity-80 leading-relaxed"
                    >
                        The Paradigm Architects is part of The Paradigm Group, a parent company bringing together specialists in architecture, construction, real estate and general services.
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="flex flex-col lg:flex-row gap-2 lg:h-[30rem]"
                >
                    {companies.map((company, index) => {
                        const open = index === active;
                        return (
                            <div
                                key={company.name}
                                onMouseEnter={() => setActive(index)}
                                className={`relative min-w-0 overflow-hidden text-[#535150] flex flex-col lg:basis-0 transition-[flex-grow,background-color] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none ${open ? 'bg-[#C6C6C5] lg:grow-[3]' : 'bg-[#a9a8a5] lg:grow'}`}
                            >
                                <button
                                    onClick={() => setActive(index)}
                                    aria-expanded={open}
                                    aria-controls={`company-${index}`}
                                    className="w-full lg:flex-1 p-5 sm:p-8 lg:p-5 xl:p-6 text-left flex lg:flex-col items-center lg:items-start gap-5 sm:gap-8"
                                >
                                    <img
                                        src={company.logo}
                                        alt=""
                                        className="w-20 h-20 sm:w-28 sm:h-24 lg:w-full lg:h-32 shrink-0 object-contain lg:object-left"
                                    />
                                    <span className="min-w-0 lg:mt-auto">
                                        <span className="block font-body text-xs uppercase tracking-[0.15em] text-[#6b4a35] mb-2">{company.sector}</span>
                                        <span className="block font-architectural text-sm sm:text-xl lg:text-xs xl:text-sm leading-snug">{company.name}</span>
                                    </span>
                                </button>

                                <div
                                    id={`company-${index}`}
                                    inert={!open}
                                    className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                                >
                                    <div className="overflow-hidden min-h-0">
                                        <div className="px-5 sm:px-8 lg:px-5 xl:px-6 pb-6 sm:pb-8 lg:pb-6 lg:w-[22rem]">
                                            <p className="font-body text-base leading-relaxed mb-5">{company.description}</p>
                                            {company.current ? (
                                                <span className="inline-flex items-center px-5 py-2.5 rounded-full bg-[#535150] text-[#C6C6C5] text-xs uppercase tracking-widest">You are here</span>
                                            ) : company.url ? (
                                                <a href={company.url} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#535150] text-xs uppercase tracking-widest hover:bg-[#A07457] hover:border-[#A07457] hover:text-white transition-colors">
                                                    Visit website <ArrowUpRight size={14} />
                                                </a>
                                            ) : (
                                                <span className="inline-flex items-center px-5 py-2.5 rounded-full border border-dashed border-[#535150]/60 text-xs uppercase tracking-widest">Coming soon</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </motion.div>

                <p className="mt-10 sm:mt-12 font-body text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em] leading-loose opacity-70">
                    One group. Distinct expertise. <span className="whitespace-nowrap">Connected possibilities.</span>
                </p>
            </div>
        </section>
    );
};

export default GroupCompanies;
