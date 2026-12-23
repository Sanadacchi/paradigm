import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';

import ProjectGallery, { type Origin } from './ProjectGallery.tsx';
import ProjectModel, { type ProjectModelHandle } from './ProjectModel.tsx';
import { projects } from './projectsData.ts';

const ProjectsShowcase: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);
    const [origin, setOrigin] = useState<Origin | null>(null);
    const imageRef = useRef<HTMLDivElement>(null);
    const modelRef = useRef<ProjectModelHandle>(null);
    const [snapshot, setSnapshot] = useState<string>();

    const nextProject = () => {
        setDirection(1);
        setCurrentIndex((prev) => (prev + 1) % projects.length);
    };

    const prevProject = () => {
        setDirection(-1);
        setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
    };

    const currentProject = projects[currentIndex];
    const cover = currentProject.photos[0];

    // Load what every card shows first, so sliding between projects never shows a blank one
    useEffect(() => {
        const wide = window.matchMedia('(min-width: 768px)').matches;
        projects.forEach(({ photos, backdrop, model }) => {
            new Image().src = backdrop;
            new Image().src = model ? (wide ? model.stillWide : model.still) : photos[0].src;
        });
    }, []);
    const upcoming = [1, 2].flatMap((step) => projects[(currentIndex + step) % projects.length].model?.src ?? []);

    // Opening adds a history entry, so the phone's back button closes the gallery
    const openGallery = () => {
        const rect = imageRef.current?.getBoundingClientRect();
        if (!rect) return;
        setSnapshot(modelRef.current?.snapshot());
        window.history.pushState({ gallery: true }, '');
        setOrigin({
            top: Math.max(0, rect.top),
            right: Math.max(0, window.innerWidth - rect.right),
            bottom: Math.max(0, window.innerHeight - rect.bottom),
            left: Math.max(0, rect.left),
        });
    };
    const closeGallery = useCallback(() => {
        if (window.history.state?.gallery) window.history.back();
        else setOrigin(null);
    }, []);
    useEffect(() => {
        const onPopState = () => setOrigin(null);
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, []);

    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '110%' : '-110%',
            opacity: 0,
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? '110%' : '-110%',
            opacity: 0,
        }),
    };

    return (
        <section className="relative w-full lg:min-h-[110vh] overflow-hidden flex flex-col pt-20 sm:pt-32 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 bg-[#C6C6C5]">

            {/* Dynamic Blurred Background (Subtle) */}
            <div className="absolute inset-0 z-0 opacity-40">
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={currentProject.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="absolute inset-0 w-full h-full mix-blend-multiply"
                    >
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{ backgroundImage: `url("${currentProject.backdrop}")` }}
                        />
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="relative z-10 w-full h-full max-w-[1400px] mx-auto flex flex-col">

                {/* Top Left Label */}
                <div className="flex justify-start items-start mb-10 sm:mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="font-architectural text-4xl sm:text-5xl md:text-7xl text-[#535150] uppercase tracking-wider relative"
                    >
                        Projects
                        <span className="absolute -bottom-3 sm:-bottom-4 left-0 w-1/3 h-1 sm:h-1.5 bg-[#A07457]" />
                    </motion.h2>
                </div>

                {/* Main Content Area - Centered */}
                <div className="flex-1 flex flex-col justify-center items-center relative">

                    <div className="relative w-full max-w-xs sm:max-w-[min(24rem,80svh)] md:max-w-[min(36rem,90svh)] aspect-square md:aspect-[4/3]">
                        <AnimatePresence initial={false} custom={direction} mode="wait">
                            <motion.div
                                key={currentIndex}
                                custom={direction}
                                variants={slideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { type: "spring", stiffness: 300, damping: 30 },
                                    opacity: { duration: 0.2 }
                                }}
                                whileHover={{ scale: 1.02 }}
                                className="absolute inset-0"
                            >
                                <button
                                    onClick={openGallery}
                                    aria-label={`Open ${currentProject.title} gallery, ${currentProject.photos.length} photos`}
                                    className="group block w-full h-full text-left cursor-pointer"
                                >
                                {/* Card Construct */}
                                <div className="relative w-full h-full">
                                    {/* Shadow Element (Offset Black) */}
                                    <div className="absolute inset-0 bg-black rounded-[2rem] sm:rounded-[3rem] translate-x-4 translate-y-4 sm:translate-x-6 sm:translate-y-6 md:translate-x-8 md:translate-y-8" />

                                    {/* Image Element */}
                                    <div ref={imageRef} className="relative w-full h-full rounded-[2rem] sm:rounded-[3rem] overflow-hidden z-10">
                                        {currentProject.model ? (
                                            <ProjectModel ref={modelRef} title={currentProject.title} model={currentProject.model} upcoming={upcoming} paused={!!origin} />
                                        ) : (
                                            <img
                                                src={cover.src}
                                                alt={currentProject.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        )}
                                        <span className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#C6C6C5]/90 text-[#535150] group-hover:bg-[#A07457] group-hover:text-white transition-colors duration-300">
                                            <Expand size={18} strokeWidth={1.5} />
                                        </span>
                                    </div>
                                </div>

                                {/* Text Below Image */}
                                <div className="absolute top-[calc(100%+1.75rem)] sm:top-[calc(100%+2.25rem)] md:top-[calc(100%+2.75rem)] left-0 right-0">
                                    <p className="font-architectural text-[clamp(0.7rem,3.5vw,1rem)] md:text-xl text-[#535150] tracking-wide">
                                        {currentProject.title}
                                    </p>
                                    <p className="font-body text-xs sm:text-sm text-[#6C5A4C] mt-1">
                                        {currentIndex + 1} of {projects.length}{currentProject.location && ` · ${currentProject.location}`} · View {currentProject.photos.length} photos
                                    </p>
                                </div>
                                </button>

                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>

                {/* Bottom Navigation - Right Aligned */}
                <div className="flex justify-end items-end gap-8 sm:gap-12 pt-20 sm:pt-24 xl:pt-0 pb-4 sm:pb-8">

                    <button
                        onClick={prevProject}
                        className="group flex items-center gap-4 min-h-11 min-w-11 text-[#535150] hover:text-[#A07457] transition-colors"
                        aria-label="Previous Project"
                    >
                        <motion.div
                            animate={{ x: [0, -10, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        >
                            <ArrowLeft className="w-8 h-5 sm:w-12 sm:h-6 md:w-16 md:h-8 transition-transform group-hover:-translate-x-2" strokeWidth={1.5} />
                        </motion.div>
                    </button>

                    <button
                        onClick={nextProject}
                        className="group flex items-center gap-4 min-h-11 min-w-11 text-[#535150] hover:text-[#A07457] transition-colors"
                        aria-label="Next Project"
                    >
                        <motion.div
                            animate={{ x: [0, 10, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        >
                            <ArrowRight className="w-8 h-5 sm:w-12 sm:h-6 md:w-16 md:h-8 transition-transform group-hover:translate-x-2" strokeWidth={1.5} />
                        </motion.div>
                    </button>

                </div>

            </div>

            {/* Pop-open photo gallery */}
            <AnimatePresence>
                {origin && <ProjectGallery key={currentProject.id} project={currentProject} origin={origin} snapshot={snapshot} onClose={closeGallery} />}
            </AnimatePresence>
        </section>
    );
};

export default ProjectsShowcase;
