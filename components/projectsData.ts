/// <reference types="vite/client" />

/**
 * Project photos live in ./img/projects/<slug>/ as 01.webp, 02.webp, ...
 * with a small "-sm" copy of each for the gallery grid. 01 is the cover.
 * `sizes` lists each photo's [width, height], in the same order.
 *
 * Put model.glb, model-still.webp (square) and model-still-wide.webp (4:3) in a
 * project's folder and its card shows the 3D model instead of the cover photo.
 * backdrop.webp is a small, already blurred cover for behind the card.
 *
 * `show` lists the photo numbers that are shown; the rest are left out of the folder.
 * Only outside photos are published until the clients agree to interiors going online.
 * Location, year, client and summary come from the employer's answers; leave one out
 * and it simply isn't shown.
 */
export interface Photo { src: string; thumb: string; width: number; height: number; }
/** Where a model is first seen from, in radians. `closer` above 1 fills more of the card. */
export interface ModelView { around: number; down: number; closer?: number; }
export interface Model { src: string; still: string; stillWide: string; view?: ModelView; }
export interface ProjectInfo { location?: string; year?: string; client?: string; summary?: string; }
export interface Project extends ProjectInfo { id: number; title: string; photos: Photo[]; backdrop: string; model?: Model; }

const files = import.meta.glob<string>('./img/projects/*/[0-9]*.webp', { eager: true, query: '?url', import: 'default' });
const backdrops = import.meta.glob<string>('./img/projects/*/backdrop.webp', { eager: true, query: '?url', import: 'default' });
const models = import.meta.glob<string>('./img/projects/*/model*.{glb,webp}', { eager: true, query: '?url', import: 'default' });

const source: (ProjectInfo & { id: number; slug: string; title: string; view?: ModelView; sizes: [number, number][]; show?: number[] })[] = [
    { id: 1, slug: 'mosque', title: 'Kano State Government House Mosque', location: 'Kano State', client: 'Kano State Government', show: [1, 2, 3, 4, 5, 6, 7, 8],
      summary: 'The interior was developed in close collaboration with the client, responding to the functional demands and protocol of a high-traffic public space. Stone finishes were specified to minimise the appearance of dirt and reduce maintenance, ensuring durability without compromising the elegance of the building.',
      sizes: [
        [1800, 1013], [1800, 1013], [806, 449], [1800, 1013], [1800, 1013], [1800, 1013], [806, 449], [806, 449],
        [1800, 1013], [1800, 1013], [1800, 1013], [1800, 1013], [806, 449],
    ] },
    { id: 2, slug: 'africa-house', title: 'Africa House', location: 'Kano', year: '2024', client: 'Kano State Government', view: { around: 0.36, down: 1.37, closer: 1.14 },
      show: [1, 2, 3, 4, 5, 6, 7, 38, 39, 40, 41],
      summary: 'Africa House is a 1,500 sqm institutional building commissioned by the Kano State Government, and the largest project in this portfolio. It is defined by geometric precision, monumental simplicity and a perforated facade, whose decorative screen of interlocking geometric motifs gives the building its distinctive identity.',
      sizes: [
        [1620, 911], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1012, 1800], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012], [1800, 1012],
        [1800, 1012],
    ] },
    { id: 3, slug: 'villa', title: 'Villa', view: { around: 0.3, down: 1.4, closer: 1.3 },
      summary: 'A private residence with stone-clad entrance columns, hipped roofs, decorative screens and landscaped grounds.',
      show: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      sizes: [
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

const findModel = (slug: string, view?: ModelView): Model | undefined => {
    const folder = `./img/projects/${slug}`;
    const src = models[`${folder}/model.glb`];
    return src ? { src, still: models[`${folder}/model-still.webp`], stillWide: models[`${folder}/model-still-wide.webp`], view } : undefined;
};

export const projects: Project[] = source.map(({ id, slug, title, view, sizes, show, ...info }) => ({
    id,
    title,
    ...info,
    model: findModel(slug, view),
    backdrop: backdrops[`./img/projects/${slug}/backdrop.webp`],
    photos: sizes.flatMap(([width, height], i) => {
        if (show && !show.includes(i + 1)) return [];
        const name = `./img/projects/${slug}/${String(i + 1).padStart(2, '0')}`;
        return [{ src: files[`${name}.webp`], thumb: files[`${name}-sm.webp`], width, height }];
    }),
}));
