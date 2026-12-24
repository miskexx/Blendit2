import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const container = document.getElementById("kostka");

// renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 2000);


camera.position.set(2, 2, 4);


const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;
controls.enabled = false;

scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dir = new THREE.DirectionalLight(0xffffff, 1.0);
dir.position.set(5, 10, 7);
scene.add(dir);


function onWindowResize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

onWindowResize();
window.addEventListener('resize', onWindowResize);


let loadedModel;

const geometry = new THREE.BoxGeometry(2, 2, 2);
const material = new THREE.MeshStandardMaterial({ color: 0xEEEEEE });


loadedModel = new THREE.Mesh(geometry, material);

const box = new THREE.Box3().setFromObject(loadedModel);
const center = box.getCenter(new THREE.Vector3());
loadedModel.position.sub(center);

scene.add(loadedModel);

animate();


function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}




document.addEventListener("DOMContentLoaded", () => {
  const obrazky = document.querySelectorAll("img:not(.bez-zoomu)");

  const prekryv = document.createElement("div");
  prekryv.id = "lightbox-overlay";

  const zvetsenyObrazek = document.createElement("img");
  prekryv.appendChild(zvetsenyObrazek);
  document.body.appendChild(prekryv);

  obrazky.forEach((obrazek) => {
    obrazek.addEventListener("click", () => {
      zvetsenyObrazek.src = obrazek.src;
      prekryv.style.display = "flex";
    });
  });

  prekryv.addEventListener("click", (e) => {
    if (e.target === prekryv) {
      prekryv.style.display = "none";
    }
  });
});


//OSY
// three.js ma nahoru osu Y, blender osu Z -> blenderova Z je tady Y
const osyObal = document.getElementById("osy");

const oRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
oRenderer.outputColorSpace = THREE.SRGBColorSpace;
oRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
osyObal.appendChild(oRenderer.domElement);

const oScena = new THREE.Scene();
// ortograficka kamera, aby osa Z stala rovne svisle
const oKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
const STRED = new THREE.Vector3(0.9, 1, -0.9);
oKamera.position.set(7, 5.5, 8.5).add(STRED);

// clovek muze osy jen otacet
const oOvladani = new OrbitControls(oKamera, oRenderer.domElement);
oOvladani.target.copy(STRED);
oOvladani.enableZoom = false;
oOvladani.enablePan = false;
oOvladani.enableDamping = true;

oScena.add(new THREE.AmbientLight(0xffffff, 1.2));
const oSvetlo = new THREE.DirectionalLight(0xffffff, 1.5);
oSvetlo.position.set(4, 8, 6);
oScena.add(oSvetlo);

// stejne barvy jako v textu
const osy = [
  { smer: new THREE.Vector3(1, 0, 0), barva: "#FB4B4B", text: "X" },
  { smer: new THREE.Vector3(0, 0, -1), barva: "#32892A", text: "Y" },
  { smer: new THREE.Vector3(0, 1, 0), barva: "#3573B5", text: "Z" },
];

function stitek(text, barva) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = barva;
  g.beginPath();
  g.arc(64, 64, 60, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = "bold 72px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 64, 70);

  const mapa = new THREE.CanvasTexture(c);
  mapa.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa }));
  sprite.scale.set(0.75, 0.75, 1);
  return sprite;
}

const osyGroup = new THREE.Group();
const DELKA = 2.4;

osy.forEach((osa) => {
  const material = new THREE.MeshStandardMaterial({ color: osa.barva, roughness: 0.5 });

  // valec a spicka jsou v three.js podel Y, natocime je do smeru osy
  const valec = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, DELKA, 16), material);
  valec.position.y = DELKA / 2;
  const spicka = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.45, 20), material);
  spicka.position.y = DELKA + 0.2;

  const sipka = new THREE.Group();
  sipka.add(valec, spicka);
  sipka.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), osa.smer);
  osyGroup.add(sipka);

  const s = stitek(osa.text, osa.barva);
  s.position.copy(osa.smer).multiplyScalar(DELKA + 0.85);
  osyGroup.add(s);
});

oScena.add(osyGroup);

function oZmenaVelikosti() {
  const w = osyObal.clientWidth;
  const h = osyObal.clientHeight;
  const v = 2.9;
  oKamera.left = -v * w / h;
  oKamera.right = v * w / h;
  oKamera.top = v;
  oKamera.bottom = -v;
  oKamera.updateProjectionMatrix();
  oRenderer.setSize(w, h, false);
}

new ResizeObserver(oZmenaVelikosti).observe(osyObal);
oZmenaVelikosti();

oRenderer.setAnimationLoop(() => {
  oOvladani.update();
  oRenderer.render(oScena, oKamera);
});



//KVIZ
document.querySelectorAll(".otazka").forEach((otazka) => {
  otazka.querySelectorAll("button").forEach((tlacitko) => {
    tlacitko.addEventListener("click", () => {
      // hotova otazka uz nereaguje ani na klavesnici
      if (otazka.classList.contains("hotovo")) return;

      if (tlacitko.dataset.odpoved === otazka.dataset.spravne) {
        tlacitko.classList.add("spravne");
        otazka.classList.add("hotovo");
      } else {
        tlacitko.classList.add("spatne");
      }
    });
  });
});


//KARTY S VIDEEM
const karty = document.querySelectorAll(".pohyb-karta:has(video)");
const omezenyPohyb = window.matchMedia("(prefers-reduced-motion: reduce)");

function zastavVideo(karta) {
  const video = karta.querySelector("video");
  video.pause();
  video.currentTime = 0;
  karta.setAttribute("aria-pressed", "false");
}

function spustVideo(karta) {
  // hraje vzdy jen jedno
  karty.forEach((jina) => {
    if (jina !== karta) zastavVideo(jina);
  });

  karta.setAttribute("aria-pressed", "true");
  // rychle odjeti prerusi play(), to neni chyba
  karta.querySelector("video").play().catch(() => {});
}

function prepniVideo(karta) {
  if (karta.getAttribute("aria-pressed") === "true") zastavVideo(karta);
  else spustVideo(karta);
}

karty.forEach((karta) => {
  let mys = false;

  karta.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !omezenyPohyb.matches) spustVideo(karta);
  });

  karta.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !omezenyPohyb.matches) zastavVideo(karta);
  });

  karta.addEventListener("focus", () => {
    if (karta.matches(":focus-visible") && !omezenyPohyb.matches) spustVideo(karta);
  });

  karta.addEventListener("blur", () => zastavVideo(karta));

  karta.addEventListener("pointerdown", (e) => {
    mys = e.pointerType === "mouse";
  });

  // mys uz video spustila najetim, klik prepina jen na dotyku a pri omezenem pohybu
  karta.addEventListener("click", () => {
    if (!mys || omezenyPohyb.matches) prepniVideo(karta);
  });

  karta.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat) prepniVideo(karta);
  });
});
