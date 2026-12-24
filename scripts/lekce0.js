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


//MAPA BLENDERU
document.addEventListener("DOMContentLoaded", () => {
  const cisla = document.querySelectorAll(".mapa-cislo");

  cisla.forEach((cislo) => {
    cislo.addEventListener("click", () => {
      const vybrat = !cislo.classList.contains("aktivni");

      // zvyraznena muze byt jen jedna polozka
      cisla.forEach((jine) => {
        const aktivni = jine === cislo && vybrat;
        jine.classList.toggle("aktivni", aktivni);
        jine.setAttribute("aria-pressed", aktivni);
        document.getElementById("okno-" + jine.dataset.okno).classList.toggle("aktivni", aktivni);
      });

      if (vybrat) {
        document.getElementById("okno-" + cislo.dataset.okno).scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });
});


//VYZKOUSEJ SI
document.addEventListener("DOMContentLoaded", () => {
  const ukoly = document.querySelectorAll(".ukol input");
  const hotovo = document.getElementById("ukoly-hotovo");

  ukoly.forEach((ukol) => {
    ukol.addEventListener("change", () => {
      hotovo.textContent = document.querySelectorAll(".ukol input:checked").length;
    });
  });
});


import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const clock = new THREE.Clock();

const container = document.getElementById("model-container");

// renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

//scena, kamera, svetlo
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 2000);
camera.position.set(0, 0, 3);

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
const loader = new GLTFLoader();
loader.load(
    "./assets/blender-logo.glb",
    (gltf) => {
        loadedModel = gltf.scene;
        scene.add(loadedModel);

        loadedModel.scale.set(3.5, 3.5, 3.5);

        const box = new THREE.Box3().setFromObject(loadedModel);
        const center = box.getCenter(new THREE.Vector3());
        loadedModel.position.sub(center);

        animate();
    },
    undefined,
    (err) => console.error("GLB load error:", err)
);


function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime();

    renderer.render(scene, camera);
}
