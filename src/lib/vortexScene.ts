import * as THREE from "three";

/**
 * VortexScene — a GPU particle tornado drawn with a single BufferGeometry.
 * All particle motion happens in the vertex shader from static attributes,
 * so the CPU only updates a few uniforms each frame. A soft colour ramp
 * keeps the points white and grey; a second, delayed pass adds faint light
 * trails. The camera dives toward a growing white core as `progress` goes
 * from 0 to 1.
 */

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uTimeOffset;
uniform float uSpeed;
uniform float uPixelRatio;
uniform float uSize;

attribute float aAngle;
attribute float aRadius;
attribute float aY;
attribute float aSize;
attribute float aTone;
attribute float aPhase;
attribute float aSpin;

varying float vAlpha;
varying float vTone;

const float SPAN = 30.0;

void main() {
  float t = uTime + uTimeOffset;

  float ang = aAngle + t * uSpeed * aSpin;
  float wob = 1.0
    + 0.075 * sin(aPhase + aAngle * 2.0 + t * 0.55)
    + 0.035 * sin(aPhase * 1.7 - aAngle * 3.0 + t * 0.9);
  float r = aRadius * wob;

  float drift = mod(aY + t * (0.22 + 0.4 * aTone) + SPAN * 0.5, SPAN) - SPAN * 0.5;
  vec3 pos = vec3(cos(ang) * r, drift, sin(ang) * r);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(-mv.z, 0.001);
  gl_Position = projectionMatrix * mv;

  float px = aSize * uSize * uPixelRatio * 46.0 / dist;
  gl_PointSize = clamp(px, 0.9 * uPixelRatio, 52.0 * uPixelRatio);

  float nearFade = smoothstep(0.4, 2.0, dist);
  float farFade = 1.0 - smoothstep(24.0, 46.0, dist);
  float seamFade = 1.0 - smoothstep(12.5, 15.0, abs(drift));

  vAlpha = nearFade * farFade * seamFade * (0.34 + 0.66 * aTone);
  vTone = aTone;
}
`;

const FRAGMENT = /* glsl */ `
uniform float uBrightness;
uniform float uOpacity;

varying float vAlpha;
varying float vTone;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  if (d > 1.0) discard;

  float soft = pow(1.0 - d, 2.0);
  float core = smoothstep(0.5, 0.0, d);
  float alpha = (soft * 0.6 + core * 0.55) * vAlpha * uOpacity;

  vec3 col = mix(vec3(0.62, 0.64, 0.68), vec3(1.0), vTone);
  gl_FragColor = vec4(col * uBrightness, alpha);
}
`;

const LIGHT_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const LIGHT_FRAGMENT = /* glsl */ `
uniform float uIntensity;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float d = length(p);
  float core = smoothstep(0.2, 0.0, d);
  float halo = exp(-d * 3.6);
  /* fade the glow to zero before the quad edge so its border never shows */
  float mask = 1.0 - smoothstep(0.55, 0.98, d);
  float a = clamp((core * 1.15 + halo * 0.3) * mask * uIntensity, 0.0, 1.0);
  gl_FragColor = vec4(1.0, 1.0, 1.0, a);
}
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface VortexUniforms {
  uTime: { value: number };
  uTimeOffset: { value: number };
  uSpeed: { value: number };
  uPixelRatio: { value: number };
  uSize: { value: number };
  uBrightness: { value: number };
  uOpacity: { value: number };
}

function makeUniforms(pixelRatio: number, opts: { offset: number; size: number; opacity: number }): VortexUniforms {
  return {
    uTime: { value: 0 },
    uTimeOffset: { value: opts.offset },
    uSpeed: { value: 0.55 },
    uPixelRatio: { value: pixelRatio },
    uSize: { value: opts.size },
    uBrightness: { value: 1 },
    uOpacity: { value: opts.opacity },
  };
}

function buildGeometry(count: number): THREE.BufferGeometry {
  const position = new Float32Array(count * 3);
  const aAngle = new Float32Array(count);
  const aRadius = new Float32Array(count);
  const aY = new Float32Array(count);
  const aSize = new Float32Array(count);
  const aTone = new Float32Array(count);
  const aPhase = new Float32Array(count);
  const aSpin = new Float32Array(count);

  const SPAN = 30;

  for (let i = 0; i < count; i++) {
    let y: number;
    let r: number;

    if (Math.random() < 0.8) {
      /* funnel body: wide at the top, tight at the base */
      const u = Math.pow(Math.random(), 0.85);
      y = -SPAN / 2 + u * SPAN;
      const t = (y + SPAN / 2) / SPAN;
      const profile = 0.35 + 7.4 * Math.pow(t, 1.9);
      const shell = Math.random() < 0.4 ? 0.86 + 0.16 * Math.random() : 0.35 + 0.6 * Math.random();
      r = profile * shell;
    } else {
      /* inner dust column around the axis, close to the camera path */
      y = -SPAN / 2 + Math.random() * SPAN;
      r = 0.18 + Math.pow(Math.random(), 1.6) * 2.4;
    }

    /* Most particles cluster along three loose spiral arms, so the
       rotation reads as a swirl instead of a uniform cloud. */
    if (Math.random() < 0.62) {
      const arm = (Math.floor(Math.random() * 3) * Math.PI * 2) / 3;
      aAngle[i] = arm + y * 0.3 + (Math.random() - 0.5) * 0.85;
    } else {
      aAngle[i] = Math.random() * Math.PI * 2;
    }
    aRadius[i] = r;
    aY[i] = y;
    aSize[i] = 0.65 + Math.pow(Math.random(), 2.2) * 2.2;
    aTone[i] = Math.random();
    aPhase[i] = Math.random() * Math.PI * 2;
    aSpin[i] = (0.8 + 0.5 * Math.random()) * (1.6 / (0.5 + r * 0.42));
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aAngle", new THREE.BufferAttribute(aAngle, 1));
  geometry.setAttribute("aRadius", new THREE.BufferAttribute(aRadius, 1));
  geometry.setAttribute("aY", new THREE.BufferAttribute(aY, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
  geometry.setAttribute("aTone", new THREE.BufferAttribute(aTone, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
  geometry.setAttribute("aSpin", new THREE.BufferAttribute(aSpin, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60);

  return geometry;
}

export class VortexScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly geometry: THREE.BufferGeometry;
  private readonly mainUniforms: VortexUniforms;
  private readonly trailUniforms: VortexUniforms;
  private readonly materials: THREE.ShaderMaterial[] = [];
  private readonly lightMaterial: THREE.ShaderMaterial;
  private readonly lightMesh: THREE.Mesh;
  private readonly lightGeometry: THREE.PlaneGeometry;
  private readonly reduced: boolean;
  private readonly ro: ResizeObserver;

  private raf = 0;
  private running = false;
  private time = 0;
  private last = 0;
  private target = 0.05;
  private current = 0.05;

  constructor(canvas: HTMLCanvasElement, options: { reduced?: boolean } = {}) {
    this.reduced = !!options.reduced;

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const count = mobile ? 4500 : window.innerWidth < 1100 ? 8000 : 14000;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setClearColor(0x030304, 1);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 90);

    this.geometry = buildGeometry(count);

    this.mainUniforms = makeUniforms(pixelRatio, { offset: 0, size: 1, opacity: 1 });
    this.trailUniforms = makeUniforms(pixelRatio, { offset: -0.055, size: 0.85, opacity: 0.4 });

    const makeMaterial = (uniforms: VortexUniforms) => {
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.materials.push(material);
      return material;
    };

    const makePoints = (uniforms: VortexUniforms) => {
      const points = new THREE.Points(this.geometry, makeMaterial(uniforms));
      points.frustumCulled = false;
      points.renderOrder = 1;
      return points;
    };

    this.scene.add(makePoints(this.trailUniforms));
    this.scene.add(makePoints(this.mainUniforms));

    this.lightGeometry = new THREE.PlaneGeometry(1, 1);
    this.lightMaterial = new THREE.ShaderMaterial({
      vertexShader: LIGHT_VERTEX,
      fragmentShader: LIGHT_FRAGMENT,
      uniforms: { uIntensity: { value: 0 } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.lightMesh = new THREE.Mesh(this.lightGeometry, this.lightMaterial);
    this.lightMesh.renderOrder = 2;
    this.lightMesh.scale.setScalar(3.2);
    this.scene.add(this.lightMesh);

    this.resize();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);

    if (this.reduced) this.renderStatic();
  }

  /** Scroll-driven progress: 0 = outside the vortex, 1 = at its white core. */
  setProgress(progress: number): void {
    this.target = Math.min(1, Math.max(0, progress));
    if (this.reduced) {
      this.current = this.target;
      this.renderStatic();
    }
  }

  /** Start or stop the frame loop (called when the hero enters or leaves view). */
  setActive(active: boolean): void {
    if (this.reduced) return;
    if (active && !this.running) {
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!active && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
  }

  /** Draw a single still frame (reduced-motion path). */
  renderStatic(): void {
    this.applyState(0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.setActive(false);
    this.ro.disconnect();
    this.geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.lightGeometry.dispose();
    this.lightMaterial.dispose();
    this.renderer.dispose();
  }

  private resize(): void {
    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    if (!width || !height) return;

    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    if (this.reduced) this.renderStatic();
  }

  private applyState(dt: number): void {
    const p = this.current;
    if (dt > 0) this.time += dt;

    const aspect = this.camera.aspect;
    const wide = Math.min(1, Math.max(0, (aspect - 0.55) / 1.1));
    const zStart = 11.2 + (16.5 - 11.2) * (1 - wide);
    const zEnd = 0.5;
    const dive = Math.pow(p, 2.15);

    const camZ = zStart + (zEnd - zStart) * dive;
    this.camera.position.set(Math.sin(p * 2.6) * 0.25, 0.5 - 0.5 * dive, camZ);
    this.camera.lookAt(0, 0, 0);
    this.camera.rotation.z += p * 0.5;
    this.camera.fov = 50 + 15 * p;
    this.camera.updateProjectionMatrix();

    const speed = 0.6 + 9.5 * Math.pow(p, 2.35);
    const brightness = 1.35 + 2.3 * Math.pow(p, 1.8);

    this.mainUniforms.uTime.value = this.time;
    this.mainUniforms.uSpeed.value = speed;
    this.mainUniforms.uBrightness.value = brightness;

    this.trailUniforms.uTime.value = this.time;
    this.trailUniforms.uSpeed.value = speed;
    this.trailUniforms.uBrightness.value = brightness;

    const glow = Math.pow(smoothstep(0.32, 1, p), 3);
    this.lightMaterial.uniforms.uIntensity.value = glow * 1.75;
    this.lightMesh.scale.setScalar(3.2 + 16 * Math.pow(p, 2.2));
  }

  private tick = (): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);

    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;

    this.current += (this.target - this.current) * (1 - Math.exp(-dt * 8));
    this.applyState(dt);
    this.renderer.render(this.scene, this.camera);
  };
}
