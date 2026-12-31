import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,IcosahedronGeometry,TorusGeometry,SphereGeometry,BufferGeometry,BufferAttribute,Points,PointsMaterial,MeshBasicMaterial,MeshPhysicalMaterial,AmbientLight,PointLight,PMREMGenerator} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const canvas = document.getElementById('scene');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new WebGLRenderer({canvas, alpha: true, antialias: true}); } catch (e) { canvas.remove(); }
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 3));
  const scene = new Scene(), camera = new PerspectiveCamera(45, 1, .1, 100);
  camera.position.z = 14;
  scene.add(new AmbientLight(0xffc9a0, .9));
  const warm = new PointLight(0xffb454, 90), cool = new PointLight(0xff7a0a, 90);
  warm.position.set(6, 5, 6); cool.position.set(-6, -4, 5); scene.add(warm, cool);

  // Studio reflections give the crystal its gloss
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;

  // Central crystal with a wireframe shell
  const core = new Group();
  const crystal = new Mesh(new IcosahedronGeometry(1.7, 0), new MeshPhysicalMaterial({color: 0xffa24d, metalness: .35, roughness: .08, clearcoat: 1, clearcoatRoughness: .04, flatShading: true}));
  const shell = new Mesh(new IcosahedronGeometry(2.45, 1), new MeshBasicMaterial({color: 0x9a4200, wireframe: true, transparent: true, opacity: .4}));
  core.add(crystal, shell);
  // Orbit rings, each carrying a satellite
  const orbits = [[3.2, 1.25, .2, 0xd95f00, .6], [3.8, -.9, .7, 0xff8a1f, -.42], [4.4, .35, -.8, 0x8a3b00, .3]].map(([r, x, y, color, speed]) => {
    const tilt = new Group(), spin = new Group();
    tilt.rotation.set(x, y, 0);
    const dot = new Mesh(new SphereGeometry(.16, 20, 20), new MeshPhysicalMaterial({color, metalness: .4, roughness: .05, clearcoat: 1}));
    dot.position.x = r;
    spin.add(dot);
    tilt.add(new Mesh(new TorusGeometry(r, .012, 8, 160), new MeshBasicMaterial({color, transparent: true, opacity: .45})), spin);
    core.add(tilt);
    return {spin, speed};
  });
  scene.add(core);

  // Star field filling the page background
  const count = 900, pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = (Math.random() - .5) * 44; pos[i + 1] = (Math.random() - .5) * 30; pos[i + 2] = (Math.random() - .5) * 20 - 4;
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3));
  const stars = new Points(geo, new PointsMaterial({color: 0xd96c0f, size: .05, transparent: true, opacity: .7}));
  scene.add(stars);

  let mx = 0, my = 0, home = {x: 0, y: 0, s: 1};
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = Math.tan(Math.PI / 8) * camera.position.z, halfW = halfH * camera.aspect;
    home = w > 760 ? {x: halfW * .42, y: 1.1, s: Math.min(.92, halfW / 10)} : {x: halfW * .3, y: halfH * .55, s: .42};
  }
  addEventListener('resize', resize); resize();

  function frame(ms) {
    const t = still ? 2 : ms / 1000, p = Math.min(scrollY / innerHeight, 1);
    core.position.set(home.x + p * 1.5, home.y + p * 2, -p * 5);
    core.scale.setScalar(home.s);
    core.rotation.set(my * .5 + p * 2, t * .18 + mx * .8 + p * 3, 0);
    crystal.rotation.set(t * .3, t * .22, 0);
    orbits.forEach((o) => { o.spin.rotation.z = t * o.speed * 2; });
    stars.rotation.y = t * .012 + mx * .08;
    stars.position.y = (scrollY / document.documentElement.scrollHeight) * 6;
    // Fade the scene back once the reader leaves the hero so text stays readable
    canvas.style.opacity = 1 - p * .65;
    renderer.render(scene, camera);
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (still) addEventListener('scroll', () => requestAnimationFrame(frame), {passive: true});
}
