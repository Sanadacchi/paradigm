import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { ModelView } from './projectsData.ts';

export interface ModelScene {
    snapshot: () => string;
    setPaused: (paused: boolean) => void;
    dispose: () => void;
}

interface Options {
    url: string;
    view?: ModelView;
    autoRotate: boolean;
    signal: AbortSignal;
}

interface Building { model: THREE.Object3D; centre: THREE.Vector3; size: THREE.Vector3; }

const FOV = 28;
const DEFAULT_VIEW: ModelView = { around: 0.72, down: 1.2 }; // the front corner, looking slightly down

// Soft light from all around, worked out once from three's RoomEnvironment so visitors' devices don't have to
const SOFT_LIGHT = [3.6976, 1.7063, 1.6458, 0.2809, 0.2259, 1.101, 1.2537, -0.3274, -0.6235];

/** A tiny sky for glass and polished stone to reflect */
const createSky = () => {
    const faces = ['side', 'side', 'top', 'bottom', 'side', 'side'].map((face) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 16;
        const context = canvas.getContext('2d')!;
        const fill = context.createLinearGradient(0, 0, 0, 16);
        fill.addColorStop(0, face === 'bottom' ? '#6f6a63' : '#eef1f2');
        fill.addColorStop(0.5, face === 'top' ? '#eef1f2' : face === 'bottom' ? '#6f6a63' : '#aab0b1');
        fill.addColorStop(1, face === 'top' ? '#eef1f2' : '#6f6a63');
        context.fillStyle = fill;
        context.fillRect(0, 0, 16, 16);
        return canvas;
    });
    const sky = new THREE.CubeTexture(faces);
    sky.colorSpace = THREE.SRGBColorSpace;
    sky.needsUpdate = true;
    return sky;
};

/**
 * One renderer is shared by every card and kept for the whole visit. Starting a
 * renderer is what makes a page freeze, so it happens once and cards only swap
 * the building that is standing in it.
 */
const createStage = () => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // nothing in a scene moves, so shadows are worked out once per building
    renderer.debug.checkShaderErrors = import.meta.env.DEV;

    const canvas = renderer.domElement;
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
    canvas.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const soft = new THREE.LightProbe(undefined, 0.6);
    soft.sh.coefficients.forEach((coefficient, i) => coefficient.setScalar(SOFT_LIGHT[i]));
    const sun = new THREE.DirectionalLight('#fff0dc', 2.7);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = touch ? 0.04 : 0.02;
    scene.add(soft, sun, sun.target);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 500);
    const sky = createSky();
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const anisotropy = Math.min(touch ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
    const buildings = new Map<string, Promise<Building>>();

    // Matte surfaces need far less work per pixel than the physically based ones the file describes
    const simplify = (source: THREE.MeshStandardMaterial) => {
        const { name, color, map, normalMap, normalScale, alphaTest, side, vertexColors } = source;
        [map, normalMap].forEach((texture) => { if (texture) texture.anisotropy = anisotropy; });
        const shine = name === 'gloss' ? 0.03 : name === 'sheen' ? 0.03 : 0;
        const material = new THREE.MeshLambertMaterial({ name, color, map, normalMap, normalScale, alphaTest, side, vertexColors });
        material.emissive.setScalar(0.018); // the faint haze daylight leaves on dark surfaces
        if (shine) Object.assign(material, { envMap: sky, reflectivity: shine, combine: THREE.MixOperation });
        source.dispose();
        return material;
    };

    const fetchBuilding = async (url: string): Promise<Building> => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Model request failed: ${response.status}`);
        const { scene: model } = await loader.parseAsync(await response.arrayBuffer(), '');
        const swapped = new Map<THREE.Material, THREE.Material>();
        const textures = new Set<THREE.Texture>();
        model.traverse((node) => {
            if (!(node instanceof THREE.Mesh)) return;
            node.castShadow = node.receiveShadow = true;
            if (!swapped.has(node.material)) swapped.set(node.material, simplify(node.material));
            node.material = swapped.get(node.material);
            [node.material.map, node.material.normalMap].forEach((texture) => texture && textures.add(texture));
        });
        model.updateMatrixWorld(true);
        model.traverse((node) => { node.matrixAutoUpdate = node.matrixWorldAutoUpdate = false; });
        const bounds = new THREE.Box3().setFromObject(model);

        // Hand everything to the graphics chip in small steps, so no single frame has to wait
        await renderer.compileAsync(model, camera, scene);
        for (const texture of textures) {
            renderer.initTexture(texture);
            await new Promise(requestAnimationFrame);
        }
        return { model, centre: bounds.getCenter(new THREE.Vector3()), size: bounds.getSize(new THREE.Vector3()) };
    };
    const getBuilding = (url: string) => {
        let building = buildings.get(url);
        if (!building) {
            building = fetchBuilding(url);
            stage.preparing += 1;
            building
                .catch(() => buildings.delete(url)) // a failed download may be tried again
                .finally(() => { stage.preparing -= 1; });
            buildings.set(url, building);
        }
        return building;
    };

    const best = Math.min(window.devicePixelRatio, touch ? 1.75 : 2);
    const stage = { renderer, canvas, scene, sun, camera, getBuilding, best, quality: best, preparing: 0, raises: 0 };
    return stage;
};

let sharedStage: ReturnType<typeof createStage> | undefined;
const getStage = () => (sharedStage ??= createStage());

/** Gets a building ready ahead of time, so its card appears without a wait */
export const prepareModel = (url: string) => getStage().getBuilding(url).then(() => undefined, () => undefined);

/** Draws a building in `host` that visitors can turn. Only loaded when a card with a model comes near the screen. */
export const createModelScene = async (host: HTMLElement, { url, view: firstView = DEFAULT_VIEW, autoRotate, signal }: Options): Promise<ModelScene> => {
    const stage = getStage();
    const { renderer, canvas, scene, sun, camera } = stage;
    const { model, centre, size } = await stage.getBuilding(url);
    signal.throwIfAborted();

    const reach = Math.max(size.x, size.z);
    sun.position.set(centre.x + reach * 0.75, reach * 0.95, centre.z + reach * 0.85);
    sun.target.position.copy(centre);
    const half = reach * 0.8;
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: reach * 4 });
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(model);
    camera.far = reach * 12;

    const target = new THREE.Vector3(centre.x, size.y * 0.27, centre.z);
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false; // the wheel and vertical swipes keep scrolling the page
    controls.rotateSpeed = 0.7;
    controls.minPolarAngle = 0.6;
    controls.maxPolarAngle = 1.5;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.9;
    canvas.style.touchAction = 'pan-y'; // OrbitControls turns this off
    host.appendChild(canvas);

    let changed = true;
    let mayRotate = autoRotate;

    // Stand far enough back to fit the building in the card's current shape
    let placed = false;
    const resize = () => {
        const { clientWidth: width, clientHeight: height } = host;
        if (!width || !height) return;
        renderer.setPixelRatio(stage.quality);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        const slope = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        const distance = Math.max(size.y * 0.8 / slope, (reach * 0.6) / (slope * camera.aspect)) / (firstView.closer ?? 1) + reach * 0.25;
        const view = placed
            ? new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
            : new THREE.Spherical(1, firstView.down, firstView.around);
        view.radius = distance;
        camera.position.setFromSpherical(view).add(target);
        camera.lookAt(target);
        placed = true;
        renderer.render(scene, camera); // resizing wipes the canvas, so fill it again before it is seen
    };
    renderer.shadowMap.needsUpdate = true;
    resize();

    // Hold still while being turned, then carry on a little later
    let resume = 0;
    controls.addEventListener('start', () => {
        window.clearTimeout(resume);
        controls.autoRotate = false;
    });
    controls.addEventListener('end', () => {
        window.clearTimeout(resume);
        resume = window.setTimeout(() => { controls.autoRotate = mayRotate; }, 2500);
    });

    // If the device cannot keep up, draw fewer pixels, and go back up if it was only busy for a moment.
    // If the fewest pixels are still too many, stop turning by itself.
    const started = performance.now();
    let smooth = 0;
    let last = 0;
    let slow = 0;
    let counted = 0;
    const keepUp = (now: number) => {
        const gap = now - last;
        last = now;
        // Skip pauses, and the moments when the page itself is still busy loading
        if (gap > 1000 || stage.preparing || now - started < 1500) { counted = slow = 0; return; }
        counted += 1;
        if (gap > 26) slow += gap > 60 ? 3 : 1;
        if (counted < 40 && slow < 24) return;
        if (slow >= 24) {
            smooth = 0;
            if (stage.quality > 1) {
                stage.quality = Math.max(1, stage.quality - 0.35);
                resize();
            } else if (gap > 60) {
                mayRotate = false;
                controls.autoRotate = false;
            }
        } else if (slow < 3 && stage.quality < stage.best && stage.raises < 3 && ++smooth >= 3) {
            smooth = 0;
            stage.raises += 1;
            stage.quality = Math.min(stage.best, stage.quality + 0.35);
            resize();
        }
        counted = slow = 0;
    };

    // Draw only while the model is on screen, uncovered, and something has changed
    let visible = false;
    let paused = false;
    let frame = 0;
    const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (!controls.update() && !changed) { last = 0; return; }
        changed = false;
        renderer.render(scene, camera);
        if (last) keepUp(now); else last = now;
    };
    const follow = () => {
        const run = visible && !paused;
        if (run && !frame) { last = 0; frame = requestAnimationFrame(draw); }
        if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
    };
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(host);
    const viewWatcher = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        follow();
    });
    viewWatcher.observe(host);

    // Phones may take the graphics chip away from a page in the background; redo the shadows when it returns
    const restore = () => { renderer.shadowMap.needsUpdate = true; changed = true; };
    canvas.addEventListener('webglcontextrestored', restore);

    return {
        snapshot: () => {
            renderer.render(scene, camera);
            return canvas.toDataURL('image/webp', 0.9);
        },
        setPaused: (value) => { paused = value; follow(); },
        dispose: () => {
            visible = false;
            follow();
            window.clearTimeout(resume);
            sizeWatcher.disconnect();
            viewWatcher.disconnect();
            canvas.removeEventListener('webglcontextrestored', restore);
            controls.dispose();
            scene.remove(model);
            if (canvas.parentElement === host) canvas.remove();
        },
    };
};
