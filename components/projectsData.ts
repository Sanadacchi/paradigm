/// <reference types="vite/client" />

/**
 * Project photos live in ./img/projects/<slug>/ as 01.webp, 02.webp, ...
 * with a small "-sm" copy of each for the gallery grid. 01 is the cover.
 * `sizes` lists each photo's [width, height], in the same order.
 */
export interface Photo { src: string; thumb: string; width: number; height: number; }
export interface Project { id: number; title: string; photos: Photo[]; }

const files = import.meta.glob<string>('./img/projects/*/*.webp', { eager: true, query: '?url', import: 'default' });

const source: { id: number; slug: string; title: string; sizes: [number, number][] }[] = [
    { id: 1, slug: 'mosque', title: 'Ahmad Nuhu Jumaat Mosque', sizes: [
        [1800, 1013], [1800, 1013], [806, 449], [1800, 1013], [1800, 1013], [1800, 1013], [806, 449], [806, 449],
        [1800, 1013], [1800, 1013], [1800, 1013], [1800, 1013], [806, 449],
    ] },
    { id: 2, slug: 'africa-house', title: 'Africa House', sizes: [
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1012, 1800], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012],
    ] },
    { id: 3, slug: 'villa', title: 'Villa', sizes: [
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1012, 1800],
        [1012, 1800], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1012, 1800], [1800, 1012],
        [1800, 1012], [1012, 1800], [1012, 1800], [1012, 1800], [1012, 1800], [1800, 1012], [1800, 1012], [1012, 1800],
        [1800, 1012], [1012, 1800], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1396, 1800], [1012, 1800], [1012, 1800], [1012, 1800], [1800, 1012],
        [1800, 1012], [1012, 1800], [1012, 1800], [1012, 1800], [1012, 1800], [1012, 1800], [1800, 1012], [1800, 1012],
        [1800, 1012], [1012, 1800], [1800, 1012],
    ] },
];

export const projects: Project[] = source.map(({ id, slug, title, sizes }) => ({
    id,
    title,
    photos: sizes.map(([width, height], i) => {
        const name = `./img/projects/${slug}/${String(i + 1).padStart(2, '0')}`;
        return { src: files[`${name}.webp`], thumb: files[`${name}-sm.webp`], width, height };
    }),
}));
