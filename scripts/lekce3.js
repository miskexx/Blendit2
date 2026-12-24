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


//CVICENI S LAMPOU
document.addEventListener("DOMContentLoaded", () => {
  const kroky = document.querySelectorAll(".krok");
  const stav = document.getElementById("kroky-stav");

  function aktualizujStav() {
    const hotovo = document.querySelectorAll('.krok-check[aria-pressed="true"]').length;
    const vse = hotovo === kroky.length;

    stav.textContent = vse
      ? "Hotovo! Dobrá práce, lampu máš."
      : `${hotovo} ze ${kroky.length} kroků hotovo`;
    stav.classList.toggle("vse-hotovo", vse);
  }

  kroky.forEach((krok) => {
    const check = krok.querySelector(".krok-check");

    check.addEventListener("click", () => {
      const hotovy = check.getAttribute("aria-pressed") !== "true";
      check.setAttribute("aria-pressed", hotovy);
      krok.classList.toggle("hotovy", hotovy);
      aktualizujStav();
    });
  });

  // napovedy ke krokum
  document.querySelectorAll(".napoveda-btn").forEach((tlacitko) => {
    const napoveda = document.getElementById(tlacitko.getAttribute("aria-controls"));

    tlacitko.addEventListener("click", () => {
      const otevrit = tlacitko.getAttribute("aria-expanded") !== "true";
      tlacitko.setAttribute("aria-expanded", otevrit);
      tlacitko.textContent = otevrit ? "Skrýt nápovědu" : "Nápověda";
      napoveda.hidden = !otevrit;
    });
  });

  // vyzvy pro rychle
  document.querySelectorAll(".vyzva-btn").forEach((tlacitko) => {
    const text = document.getElementById(tlacitko.getAttribute("aria-controls"));

    tlacitko.addEventListener("click", () => {
      const otevrit = tlacitko.getAttribute("aria-expanded") !== "true";
      tlacitko.setAttribute("aria-expanded", otevrit);
      text.hidden = !otevrit;
    });
  });
});


import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const container = document.getElementById("objekty");
// renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 2000);

camera.position.set(0, 2, 8);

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


const sharedMaterial = new THREE.MeshStandardMaterial({ color: 0xEEEEEE });

//cube
const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
const cube = new THREE.Mesh(cubeGeometry, sharedMaterial.clone());
cube.material.color.setHex(0xF5EFE6);
cube.position.x = -7;
scene.add(cube);

//cylinder
const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 2, 32);
const cylinder = new THREE.Mesh(cylinderGeometry, sharedMaterial.clone());
cylinder.material.color.setHex(0xF5EFE6);
cylinder.position.x = 0;
scene.add(cylinder);

//sphere
const sphereGeometry = new THREE.SphereGeometry(1.2, 32, 32);
const sphere = new THREE.Mesh(sphereGeometry, sharedMaterial.clone());
sphere.material.color.setHex(0xF5EFE6);
sphere.position.x = 7;
scene.add(sphere);

animate();


function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}


