import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { MODEL_BACKDROP } from './ProjectModel.tsx';
import type { Photo, Project } from './projectsData.ts';

/** Screen position of the tapped card, so the gallery can grow out of it. */
export interface Origin { top: number; right: number; bottom: number; left: number; }

interface ProjectGalleryProps {
    project: Project;
    origin: Origin;
    /** Picture of the 3D model as it was turned when tapped, for projects that have one */
    snapshot?: string;
    onClose: () => void;
}

const EASE: [number, number, number, number] = [0.7, 0, 0.2, 1];

const useIsWide = () => {
    const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
    useEffect(() => {
        const query = window.matchMedia('(min-width: 768px)');
        const update = () => setWide(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return wide;
};

/**
 * Groups photos into full-width rows without cropping any of them.
 * Rows alternate between fewer/larger and more/smaller photos.
 */
const buildRows = (photos: Photo[], targets: number[]) => {
    const rows: { photo: Photo; index: number }[][] = [];
    let row: { photo: Photo; index: number }[] = [];
    let ratio = 0;
    photos.forEach((photo, i) => {
        row.push({ photo, index: i + 1 }); // index 0 is the cover, shown separately
        ratio += photo.width / photo.height;
        if (ratio >= targets[rows.length % targets.length]) {
            rows.push(row);
            row = [];
            ratio = 0;
        }
    });
    if (row.length) {
        // Too few left to fill a row nicely: let them join the previous one
        if (rows.length && ratio < 1.7) rows[rows.length - 1].push(...row);
        else rows.push(row);
    }
    return rows;
};

const pad = (n: number) => String(n).padStart(2, '0');

const ProjectGallery: React.FC<ProjectGalleryProps> = ({ project, origin, snapshot, onClose }) => {
    const { title, photos, model, location, year, client, summary } = project;
    const facts = [location, year, client && `Client: ${client}`].filter(Boolean);
    const cover = photos[0];
    const reduceMotion = useReducedMotion();
    const wide = useIsWide();
    const rows = useMemo(() => buildRows(photos.slice(1), wide ? [3.4, 5.2] : [1.7, 2.3]), [photos, wide]);

    const [active, setActive] = useState<number | null>(null);
    const [direction, setDirection] = useState(1);
    const scroller = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const lastPhoto = useRef<HTMLElement | null>(null);

    const step = useCallback((by: number) => {
        setDirection(by);
        setActive((i) => (i === null ? i : (i + by + photos.length) % photos.length));
    }, [photos.length]);

    const openPhoto = (index: number, e: React.MouseEvent<HTMLElement>) => {
        lastPhoto.current = e.currentTarget;
        setDirection(1);
        setActive(index);
    };

    // Freeze the page behind the gallery and hand keyboard focus back afterwards
    useEffect(() => {
        const root = document.getElementById('root');
        const previousFocus = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        root?.setAttribute('inert', '');
        closeButton.current?.focus({ preventScroll: true });
        return () => {
            document.body.style.overflow = previousOverflow;
            root?.removeAttribute('inert');
            previousFocus?.focus({ preventScroll: true });
        };
    }, []);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') active === null ? onClose() : setActive(null);
            if (active !== null && e.key === 'ArrowRight') step(1);
            if (active !== null && e.key === 'ArrowLeft') step(-1);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [active, onClose, step]);

    // Return focus to the photo that was opened once the full-screen view closes
    const isViewing = active !== null;
    useEffect(() => {
        if (!isViewing) lastPhoto.current?.focus({ preventScroll: true });
    }, [isViewing]);

    const closed = reduceMotion
        ? { opacity: 0 }
        : { clipPath: `inset(${origin.top}px ${origin.right}px ${origin.bottom}px ${origin.left}px round 48px)`, opacity: 1 };
    const opened = reduceMotion ? { opacity: 1 } : { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 };

    return createPortal(
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} photos`}
            className="fixed inset-0 z-[70] bg-[#C6C6C5] text-[#535150]"
            initial={closed}
            animate={opened}
            exit={reduceMotion ? closed : { ...closed, opacity: [1, 1, 0] }}
            transition={{ duration: reduceMotion ? 0.2 : 0.8, ease: EASE }}
        >
            <div className="absolute inset-0" inert={isViewing}>
                {/* Same blurred backdrop as the Projects section */}
                <div className="absolute inset-0 overflow-hidden opacity-40 pointer-events-none">
                    <div
                        className="absolute -inset-6 bg-cover bg-center mix-blend-multiply"
                        style={{ backgroundImage: `url("${project.backdrop}")` }}
                    />
                </div>

                {/* The tapped photo or model, sharp in place, dissolving as the gallery grows out of it */}
                {!reduceMotion && (
                    <motion.img
                        src={model ? snapshot ?? (wide ? model.stillWide : model.still) : cover.src}
                        alt=""
                        aria-hidden="true"
                        initial={{ opacity: 1, scale: 1 }}
                        animate={{ opacity: 0, scale: 1.25 }}
                        exit={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.7, ease: EASE }}
                        className="absolute object-cover rounded-[3rem] pointer-events-none"
                        style={{
                            top: origin.top,
                            left: origin.left,
                            background: model && MODEL_BACKDROP,
                            width: `calc(100% - ${origin.left + origin.right}px)`,
                            height: `calc(100% - ${origin.top + origin.bottom}px)`,
                        }}
                    />
                )}

                <button
                    ref={closeButton}
                    onClick={onClose}
                    aria-label="Close gallery"
                    className="absolute top-5 right-5 sm:top-8 sm:right-8 z-20 flex items-center justify-center w-12 h-12 rounded-full bg-[#535150] text-[#C6C6C5] hover:bg-[#A07457] hover:text-white transition-colors"
                >
                    <X size={20} strokeWidth={1.5} />
                </button>

                <div ref={scroller} data-gallery-scroll className="relative z-10 h-full overflow-y-auto overscroll-contain">
                    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pt-24 sm:pt-28 pb-16 sm:pb-24">
                        <motion.header
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: reduceMotion ? 0 : 0.45, duration: 0.7, ease: 'easeOut' }}
                            className="mb-10 sm:mb-14"
                        >
                            <p className="font-body text-xs uppercase tracking-[0.3em] text-[#6C5A4C] mb-4">{photos.length} photos</p>
                            <h2 className="font-architectural text-[clamp(1.5rem,6.5vw,4.5rem)] leading-tight uppercase tracking-wider text-balance">{title}</h2>
                            <span className="block mt-4 w-24 sm:w-40 h-1 sm:h-1.5 bg-[#A07457]" />
                            {facts.length > 0 && (
                                <p className="mt-6 font-body text-xs sm:text-sm uppercase tracking-[0.2em] text-[#6C5A4C]">{facts.join('  ·  ')}</p>
                            )}
                            {summary && <p className="mt-4 max-w-3xl font-body text-base sm:text-lg leading-relaxed opacity-80">{summary}</p>}
                        </motion.header>

                        {/* Cover, with the same offset shadow as the card */}
                        <motion.button
                            onClick={(e) => openPhoto(0, e)}
                            aria-label={`View photo 1 of ${photos.length}`}
                            initial={{ opacity: 0, y: 60 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: reduceMotion ? 0 : 0.55, duration: 0.8, ease: 'easeOut' }}
                            className="group relative block w-[calc(100%-1rem)] sm:w-[calc(100%-1.5rem)] mb-10 sm:mb-14 cursor-zoom-in"
                        >
                            <span className="absolute inset-0 bg-black rounded-[1.5rem] sm:rounded-[3rem] translate-x-4 translate-y-4 sm:translate-x-6 sm:translate-y-6" />
                            <span className="relative block overflow-hidden rounded-[1.5rem] sm:rounded-[3rem] aspect-[16/9] md:aspect-[2/1]">
                                <img src={cover.src} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            </span>
                        </motion.button>

                        <div className="flex flex-col gap-2.5 sm:gap-4">
                            {rows.map((row) => (
                                <div key={row[0].index} className="flex gap-2.5 sm:gap-4">
                                    {row.map(({ photo, index }, column) => (
                                        <motion.button
                                            key={index}
                                            onClick={(e) => openPhoto(index, e)}
                                            aria-label={`View photo ${index + 1} of ${photos.length}`}
                                            initial={{ opacity: 0, y: 40 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true, root: scroller, margin: '0px 0px -5% 0px' }}
                                            transition={{ delay: column * 0.08, duration: 0.6, ease: 'easeOut' }}
                                            style={{ flex: `${photo.width / photo.height} 1 0%`, aspectRatio: `${photo.width} / ${photo.height}` }}
                                            className="group relative min-w-0 overflow-hidden rounded-xl sm:rounded-3xl bg-[#535150]/10 cursor-zoom-in"
                                        >
                                            <img
                                                src={photo.thumb}
                                                srcSet={`${photo.thumb} ${photo.width > photo.height ? 640 : 360}w, ${photo.src} ${photo.width}w`}
                                                sizes={`${Math.round((100 / row.length))}vw`}
                                                alt={`${title}, photo ${index + 1}`}
                                                loading="lazy"
                                                decoding="async"
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                            <span className="absolute inset-0 bg-[#A07457] opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
                                        </motion.button>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {active !== null && (
                    <Viewer
                        key="viewer"
                        title={title}
                        photos={photos}
                        index={active}
                        direction={direction}
                        onStep={step}
                        onClose={() => setActive(null)}
                    />
                )}
            </AnimatePresence>
        </motion.div>,
        document.body
    );
};

interface ViewerProps {
    title: string;
    photos: Photo[];
    index: number;
    direction: number;
    onStep: (by: number) => void;
    onClose: () => void;
}

/** Full-screen view of one photo: arrows, keyboard and swipe all work. */
const Viewer: React.FC<ViewerProps> = ({ title, photos, index, direction, onStep, onClose }) => {
    const photo = photos[index];
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => closeButton.current?.focus({ preventScroll: true }), []);

    // Load the neighbours early so the next swipe is instant
    useEffect(() => {
        [1, -1].forEach((by) => {
            new Image().src = photos[(index + by + photos.length) % photos.length].src;
        });
    }, [index, photos]);

    const ratio = photo.width / photo.height;
    const control = 'flex items-center justify-center w-12 h-12 rounded-full text-[#C6C6C5] hover:bg-[#A07457] hover:text-white transition-colors';

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${title}, photo ${index + 1} of ${photos.length}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-30 bg-[#2b2a29]/95 flex flex-col overflow-hidden"
        >
            <div className="flex items-center justify-between gap-4 px-5 sm:px-8 pt-4 sm:pt-6 text-[#C6C6C5]">
                <p className="font-architectural text-xs sm:text-sm tracking-wide truncate">{title}</p>
                <button ref={closeButton} onClick={onClose} aria-label="Close photo" className={`${control} shrink-0 -mr-3`}>
                    <X size={22} strokeWidth={1.5} />
                </button>
            </div>

            <div className="relative flex-1 min-h-0" onClick={(e) => e.target === e.currentTarget && onClose()}>
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={index}
                        custom={direction}
                        variants={{
                            enter: (d: number) => ({ x: d * 120, opacity: 0 }),
                            center: { x: 0, opacity: 1 },
                            exit: (d: number) => ({ x: d * -120, opacity: 0 }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ x: { type: 'spring', stiffness: 300, damping: 32 }, opacity: { duration: 0.2 } }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.6}
                        onDragEnd={(_, { offset, velocity }) => {
                            if (offset.x < -60 || velocity.x < -500) onStep(1);
                            else if (offset.x > 60 || velocity.x > 500) onStep(-1);
                        }}
                        className="absolute inset-0 m-auto h-fit touch-pan-y cursor-grab active:cursor-grabbing"
                        style={{ width: `min(92vw, calc((100svh - 10.5rem) * ${ratio}), ${photo.width}px)` }}
                    >
                        <img
                            src={photo.src}
                            alt={`${title}, photo ${index + 1}`}
                            draggable={false}
                            className="block w-full rounded-xl sm:rounded-2xl bg-cover select-none"
                            style={{ aspectRatio: ratio, backgroundImage: `url("${photo.thumb}")` }}
                        />
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-6 pb-4 sm:pb-6 pt-2 text-[#C6C6C5]">
                <button onClick={() => onStep(-1)} aria-label="Previous photo" className={control}><ArrowLeft size={24} strokeWidth={1.5} /></button>
                <p className="font-body text-sm tracking-[0.2em] tabular-nums w-24 text-center" aria-live="polite">{pad(index + 1)} / {pad(photos.length)}</p>
                <button onClick={() => onStep(1)} aria-label="Next photo" className={control}><ArrowRight size={24} strokeWidth={1.5} /></button>
            </div>
        </motion.div>
    );
};

export default ProjectGallery;
