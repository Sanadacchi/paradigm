import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import type { ModelScene } from './modelScene.ts';
import type { Model } from './projectsData.ts';

export const MODEL_BACKDROP = 'radial-gradient(circle at 50% 42%, #bcb9b4 0%, #8a857f 100%)';

export interface ProjectModelHandle {
    /** A picture of the model exactly as it is turned right now */
    snapshot: () => string | undefined;
}

interface ProjectModelProps {
    title: string;
    model: Model;
    /** Other models to get ready once this one is showing */
    upcoming?: string[];
    /** True while something covers the card */
    paused?: boolean;
    ref?: React.Ref<ProjectModelHandle>;
}

/**
 * The building as a slowly turning 3D model that can be dragged around.
 * A still picture of the same view stands in until the model has loaded,
 * and stays if the device cannot show 3D.
 */
const ProjectModel: React.FC<ProjectModelProps> = ({ title, model, upcoming, paused = false, ref }) => {
    const reduceMotion = useReducedMotion();
    const host = useRef<HTMLDivElement>(null);
    const scene = useRef<ModelScene | null>(null);
    const press = useRef({ x: 0, y: 0, moved: false });
    const [ready, setReady] = useState(false);
    const [turned, setTurned] = useState(false);

    const latest = useRef({ upcoming, paused });
    latest.current = { upcoming, paused };
    useEffect(() => { scene.current?.setPaused(paused); }, [paused]);

    useImperativeHandle(ref, () => ({ snapshot: () => scene.current?.snapshot() }), []);

    useEffect(() => {
        const element = host.current;
        if (!element) return;
        const abort = new AbortController();

        const load = async () => {
            try {
                const { createModelScene, prepareModel } = await import('./modelScene.ts');
                const created = await createModelScene(element, { url: model.src, view: model.view, autoRotate: !reduceMotion, signal: abort.signal });
                if (abort.signal.aborted) return created.dispose();
                scene.current = created;
                created.setPaused(latest.current.paused);
                setReady(true);

                // Then get the neighbours ready one at a time, unless the visitor is saving data
                if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
                for (const url of latest.current.upcoming ?? []) {
                    if (abort.signal.aborted) return;
                    await new Promise((resolve) => { window.setTimeout(resolve, 1200); });
                    await prepareModel(url);
                }
            } catch (error) {
                if (!abort.signal.aborted) console.warn('The 3D model could not be shown.', error);
            }
        };

        // Fetch the model only once the visitor is getting close to it
        const watcher = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            watcher.disconnect();
            load();
        }, { rootMargin: '600px 0px' });
        watcher.observe(element);

        return () => {
            watcher.disconnect();
            abort.abort();
            scene.current?.dispose();
            scene.current = null;
        };
    }, [model.src, model.view, reduceMotion]);

    return (
        <div
            data-model={ready ? 'ready' : 'still'}
            className="relative w-full h-full"
            style={{ background: MODEL_BACKDROP }}
            onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY, moved: false }; }}
            onPointerMove={(e) => {
                const { x, y, moved } = press.current;
                if (moved || !e.buttons || Math.hypot(e.clientX - x, e.clientY - y) < 8) return;
                press.current.moved = true;
                setTurned(true);
            }}
            // Turning the model is not a tap, so it must not open the gallery
            onClickCapture={(e) => {
                if (!press.current.moved) return;
                press.current.moved = false;
                e.preventDefault();
                e.stopPropagation();
            }}
        >
            <picture>
                <source media="(min-width: 768px)" srcSet={model.stillWide} />
                <img
                    src={model.still}
                    alt={`3D model of ${title}`}
                    draggable={false}
                    className={`absolute inset-0 w-full h-full object-cover ${ready ? 'invisible' : ''}`}
                />
            </picture>
            <div ref={host} className={`absolute inset-0 cursor-grab active:cursor-grabbing ${ready ? '' : 'invisible'}`} />
            <span
                aria-hidden="true"
                className={`absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2 h-11 sm:h-12 px-4 rounded-full bg-[#C6C6C5]/90 text-[#535150] font-body text-xs sm:text-sm pointer-events-none transition-opacity duration-500 ${ready && !turned ? 'opacity-100' : 'opacity-0'}`}
            >
                <MoveHorizontal size={18} strokeWidth={1.5} />
                Drag to turn
            </span>
        </div>
    );
};

export default ProjectModel;
