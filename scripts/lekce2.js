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


camera.position.set(1, 2, 6);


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

const geometry = new THREE.BoxGeometry(2, 2, 2); 

const positionAttribute = geometry.getAttribute('position');

const originalXPositions = [];
for (let i = 0; i < positionAttribute.count; i++) {
    originalXPositions.push(positionAttribute.getX(i));
}

var material = new THREE.MeshPhongMaterial( {
    visible: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
} );
var mesh = new THREE.Mesh( geometry, material );

var geo = new THREE.EdgesGeometry( mesh.geometry );
var mat = new THREE.LineBasicMaterial( { color: 0x091434 } );
var wireframe = new THREE.LineSegments( geo, mat );
mesh.add( wireframe );

const box = new THREE.Box3().setFromObject(mesh);
const center = box.getCenter(new THREE.Vector3());
mesh.position.sub(center);

scene.add(mesh); 

const clock = new THREE.Clock(); 
const animationSpeed = 1;

animate();

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    const stretchFactor = (Math.sin(time * animationSpeed) * 0.3) + 0.3;
    const maxWidth = 2.0; 

    for (let i = 0; i < positionAttribute.count; i++) {
        const originalX = originalXPositions[i];
        const newX = originalX * (1 + stretchFactor * maxWidth);
        positionAttribute.setX(i, newX);
    }
    
 
    mesh.rotation.y = Math.sin(time * 0.5) * 0.2;
    

    positionAttribute.needsUpdate = true;

    mesh.remove(wireframe);
    geo.dispose(); 
    geo = new THREE.EdgesGeometry( mesh.geometry ); 
    wireframe = new THREE.LineSegments( geo, mat );
    mesh.add( wireframe ); 


    controls.update();
    renderer.render(scene, camera);
}


//LIGHTBOX
document.addEventListener("DOMContentLoaded", () => {
  const obrazky = document.querySelectorAll("img.obrazek");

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



//TREFA DO DUCHA
const hraScena = document.getElementById("hra-scena");
const hraStav = document.getElementById("hra-stav");
const hraUkol = document.getElementById("hra-ukol");
const hraNapoveda = document.getElementById("hra-napoveda");
const hraHotovo = document.getElementById("hra-hotovo");

const hRenderer = new THREE.WebGLRenderer({ antialias: true });
hRenderer.outputColorSpace = THREE.SRGBColorSpace;
hRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
hraScena.prepend(hRenderer.domElement);

const hScena = new THREE.Scene();
hScena.background = new THREE.Color(0x3d3d3d);

const hKamera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
hKamera.position.set(7.5, 6.5, 10);

// otaceni pohledu jako v blenderu: MMB
const hOvladani = new OrbitControls(hKamera, hRenderer.domElement);
hOvladani.mouseButtons = { LEFT: -1, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: -1 };
hOvladani.target.set(1, 0.5, 0);
hOvladani.enableZoom = false;
hOvladani.enableDamping = true;

hScena.add(new THREE.AmbientLight(0xffffff, 0.9));
const hSvetlo = new THREE.DirectionalLight(0xffffff, 1.6);
hSvetlo.position.set(4, 10, 6);
hScena.add(hSvetlo);

hScena.add(new THREE.GridHelper(30, 30, 0x555555, 0x4a4a4a));

function cara(od, kam, barva) {
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([od, kam]),
    new THREE.LineBasicMaterial({ color: barva })
  );
}

hScena.add(cara(new THREE.Vector3(-15, 0.01, 0), new THREE.Vector3(15, 0.01, 0), 0xff3352));
hScena.add(cara(new THREE.Vector3(0, 0.01, 15), new THREE.Vector3(0, 0.01, -15), 0x8bdc00));

// skupina otocena tak, aby uvnitr platily blenderovske osy (Z nahoru)
const svet = new THREE.Group();
svet.rotation.x = -Math.PI / 2;
hScena.add(svet);

const kostkaGeo = new THREE.BoxGeometry(2, 2, 2);
const SEDA = 0xa8a8a8;
const ORANZOVA = 0xff923e;

const hKostka = new THREE.Mesh(kostkaGeo, new THREE.MeshStandardMaterial({ color: SEDA }));
hKostka.rotation.order = "ZYX"; // stejne poradi jako XYZ Euler v blenderu
hKostka.add(new THREE.LineSegments(
  new THREE.EdgesGeometry(kostkaGeo),
  new THREE.LineBasicMaterial({ color: 0xffa034 })
));
svet.add(hKostka);

const duch = new THREE.Mesh(
  kostkaGeo,
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false })
);
duch.rotation.order = "ZYX";
duch.add(new THREE.LineSegments(
  new THREE.EdgesGeometry(kostkaGeo),
  new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })
));
svet.add(duch);

// cara osy, kdyz je pohyb omezeny na osu
const BARVY_OS = { x: 0xff3352, y: 0x8bdc00, z: 0x2890ff };
const SMERY_OS = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};
const caraOsy = cara(new THREE.Vector3(-50, 0, 0), new THREE.Vector3(50, 0, 0), 0xffffff);
caraOsy.visible = false;
svet.add(caraOsy);

const ukoly = [
  { text: "POSUŇ KOSTKU O 2 M DOPRAVA.", napoveda: "G X 2 ENTER", loc: [2, 0, 0] },
  { text: "ZVEDNI KOSTKU O 1 M NAHORU.", napoveda: "G Z 1 ENTER", loc: [0, 0, 1] },
  { text: "UDĚLEJ Z KOSTKY DVAKRÁT VYŠŠÍ KVÁDR.", napoveda: "S Z 2 ENTER", scale: [1, 1, 2] },
  { text: "OTOČ KOSTKU O 45° KOLEM OSY Z.", napoveda: "R Z 45 ENTER", rot: [0, 0, 45] },
  { text: "ZMENŠI KOSTKU NA POLOVINU.", napoveda: "S 0.5 ENTER", scale: [0.5, 0.5, 0.5] },
];

let ukolIndex = 0;
let pocetHotovo = 0;
let ukolSplnen = false;

const STUPNE = Math.PI / 180;

function nastavTransformaci(objekt, loc = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  objekt.position.set(...loc);
  objekt.rotation.set(rot[0] * STUPNE, rot[1] * STUPNE, rot[2] * STUPNE);
  objekt.scale.set(...scale);
}

function nastavUkol(i) {
  ukolIndex = i;
  ukolSplnen = false;
  zrusRezim();

  const ukol = ukoly[i];
  nastavTransformaci(hKostka);
  nastavTransformaci(duch, ukol.loc, ukol.rot, ukol.scale);
  duch.visible = true;
  hKostka.material.color.set(SEDA);

  hraUkol.textContent = `Úkol ${i + 1} z ${ukoly.length}: ${ukol.text}`;
  hraNapoveda.innerHTML = ukol.napoveda.split(" ").map((k) => `<kbd>${k}</kbd>`).join(" ");
  hraNapoveda.hidden = true;
  hraStav.textContent = "";
  aktualizujPanel();
}

// porovnani s duchem, rotace kostky se opakuje po 90 stupnich
function sedi() {
  const ukol = ukoly[ukolIndex];
  const cilLoc = new THREE.Vector3(...(ukol.loc || [0, 0, 0]));
  const cilScale = new THREE.Vector3(...(ukol.scale || [1, 1, 1]));
  const cilRot = ukol.rot || [0, 0, 0];

  if (hKostka.position.distanceTo(cilLoc) > 0.05) return false;
  if (hKostka.scale.distanceTo(cilScale) > 0.03) return false;

  return ["x", "y", "z"].every((osa, i) => {
    const rozdil = (((hKostka.rotation[osa] / STUPNE - cilRot[i]) % 90) + 90) % 90;
    return rozdil < 1 || rozdil > 89;
  });
}

function zkontroluj() {
  if (ukolSplnen || !sedi()) return;

  ukolSplnen = true;
  pocetHotovo++;
  hraHotovo.textContent = pocetHotovo;
  hKostka.material.color.set(ORANZOVA);
  duch.visible = false;
  hraStav.textContent = "Trefa!";

  setTimeout(() => {
    if (ukolIndex + 1 < ukoly.length) {
      nastavUkol(ukolIndex + 1);
    } else {
      hraUkol.textContent = "Všechny úkoly splněné! Zkus to klidně znovu.";
      hraStav.textContent = "";
    }
  }, 1300);
}

// panel transform
const skupiny = document.querySelectorAll(".hra-skupina");

function hodnotaPanelu(typ, osa) {
  if (typ === "loc") return hKostka.position[osa].toFixed(2);
  if (typ === "rot") return (hKostka.rotation[osa] / STUPNE).toFixed(1);
  return hKostka.scale[osa].toFixed(3);
}

function aktualizujPanel() {
  skupiny.forEach((skupina) => {
    skupina.querySelectorAll("input").forEach((input) => {
      if (input !== document.activeElement) {
        input.value = hodnotaPanelu(skupina.dataset.typ, input.dataset.osa);
      }
    });
  });
}

skupiny.forEach((skupina) => {
  skupina.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      const cislo = parseFloat(input.value.replace(",", "."));
      if (!isNaN(cislo) && !ukolSplnen) {
        const osa = input.dataset.osa;
        if (skupina.dataset.typ === "loc") hKostka.position[osa] = cislo;
        if (skupina.dataset.typ === "rot") hKostka.rotation[osa] = cislo * STUPNE;
        if (skupina.dataset.typ === "scale") hKostka.scale[osa] = cislo;
      }
      input.blur();
      aktualizujPanel();
      zkontroluj();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") input.blur();
    });
  });
});

// zkratky G, S, R jako v blenderu
let rezim = null;
let osaRezimu = null;
let cisloRezimu = "";
let zacatek = null;
const mys = new THREE.Vector2();
const mysStart = new THREE.Vector2();

const NAZVY = { G: "Move", S: "Scale", R: "Rotation" };

function ulozMys(e) {
  const r = hraScena.getBoundingClientRect();
  mys.set(e.clientX - r.left, e.clientY - r.top);
}

hraScena.addEventListener("pointermove", (e) => {
  ulozMys(e);
  if (rezim) aplikuj();
});

function zacniRezim(r) {
  if (ukolSplnen) return;
  if (rezim) obnovZacatek();

  rezim = r;
  osaRezimu = null;
  cisloRezimu = "";
  zacatek = {
    pozice: hKostka.position.clone(),
    otoceni: hKostka.quaternion.clone(),
    velikost: hKostka.scale.clone(),
  };
  mysStart.copy(mys);
  aplikuj();
}

function obnovZacatek() {
  hKostka.position.copy(zacatek.pozice);
  hKostka.quaternion.copy(zacatek.otoceni);
  hKostka.scale.copy(zacatek.velikost);
}

function zrusRezim() {
  if (rezim) obnovZacatek();
  rezim = null;
  caraOsy.visible = false;
  hraStav.textContent = "";
  aktualizujPanel();
}

function potvrdRezim() {
  rezim = null;
  caraOsy.visible = false;
  hraStav.textContent = "";
  aktualizujPanel();
  zkontroluj();
}

// stred kostky na obrazovce, kolem nej se pocita zmena velikosti a otaceni
function stredNaObrazovce() {
  const v = zacatek.pozice.clone().applyMatrix4(svet.matrixWorld).project(hKamera);
  return new THREE.Vector2((v.x + 1) / 2 * hraScena.clientWidth, (1 - v.y) / 2 * hraScena.clientHeight);
}

function aplikuj() {
  obnovZacatek();

  const cislo = parseFloat(cisloRezimu);
  const maCislo = cisloRezimu !== "" && !isNaN(cislo);
  const smer = osaRezimu ? SMERY_OS[osaRezimu] : null;
  let popis = "";

  if (rezim === "G") {
    let posun;

    if (maCislo) {
      posun = (smer || SMERY_OS.x).clone().multiplyScalar(cislo);
    } else {
      // pohyb mysi prepocteny na metry ve vzdalenosti kostky
      const vzdalenost = hKamera.position.distanceTo(svet.localToWorld(zacatek.pozice.clone()));
      const naPixel = 2 * vzdalenost * Math.tan((hKamera.fov * STUPNE) / 2) / hraScena.clientHeight;
      const vpravo = new THREE.Vector3().setFromMatrixColumn(hKamera.matrixWorld, 0);
      const nahoru = new THREE.Vector3().setFromMatrixColumn(hKamera.matrixWorld, 1);

      posun = vpravo.multiplyScalar((mys.x - mysStart.x) * naPixel)
        .add(nahoru.multiplyScalar(-(mys.y - mysStart.y) * naPixel))
        .applyQuaternion(svet.quaternion.clone().invert());

      if (smer) posun = smer.clone().multiplyScalar(posun.dot(smer));
    }

    hKostka.position.add(posun);
    popis = smer
      ? `Move ${osaRezimu.toUpperCase()}: ${posun.dot(smer).toFixed(2)} m`
      : `Move D: ${posun.x.toFixed(2)} | ${posun.y.toFixed(2)} | ${posun.z.toFixed(2)} m`;
  }

  if (rezim === "S") {
    let faktor = cislo;

    if (!maCislo) {
      const stred = stredNaObrazovce();
      faktor = mys.distanceTo(stred) / Math.max(mysStart.distanceTo(stred), 10);
    }

    if (smer) {
      hKostka.scale[osaRezimu] *= faktor;
    } else {
      hKostka.scale.multiplyScalar(faktor);
    }
    popis = `Scale ${smer ? osaRezimu.toUpperCase() + ": " : ""}${faktor.toFixed(3)}`;
  }

  if (rezim === "R") {
    let uhel = cislo * STUPNE;

    if (!maCislo) {
      const stred = stredNaObrazovce();
      const a = Math.atan2(mysStart.y - stred.y, mysStart.x - stred.x);
      const b = Math.atan2(mys.y - stred.y, mys.x - stred.x);
      uhel = a - b;
    }

    // bez osy se otaci kolem smeru pohledu
    const osaOtoceni = smer
      ? smer.clone()
      : hKamera.position.clone().sub(svet.localToWorld(zacatek.pozice.clone()))
          .normalize().applyQuaternion(svet.quaternion.clone().invert());

    hKostka.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(osaOtoceni, uhel));
    popis = `Rotation ${smer ? osaRezimu.toUpperCase() + ": " : ""}${(uhel / STUPNE).toFixed(1)}°`;
  }

  if (cisloRezimu !== "") popis += `   [${cisloRezimu}]`;
  hraStav.textContent = popis;

  caraOsy.visible = !!smer;
  if (smer) {
    caraOsy.position.copy(zacatek.pozice);
    caraOsy.quaternion.setFromUnitVectors(SMERY_OS.x, smer);
    caraOsy.material.color.set(BARVY_OS[osaRezimu]);
  }

  aktualizujPanel();
}

hraScena.addEventListener("keydown", (e) => {
  const klic = e.key.toLowerCase();

  // alt + g/s/r vrati hodnotu na vychozi
  if (e.altKey && ["g", "s", "r"].includes(klic)) {
    e.preventDefault();
    if (ukolSplnen) return;
    zrusRezim();
    if (klic === "g") hKostka.position.set(0, 0, 0);
    if (klic === "s") hKostka.scale.set(1, 1, 1);
    if (klic === "r") hKostka.rotation.set(0, 0, 0);
    aktualizujPanel();
    zkontroluj();
    return;
  }

  if (e.key === "Alt") {
    e.preventDefault();
    return;
  }

  if (["g", "s", "r"].includes(klic)) {
    e.preventDefault();
    zacniRezim(klic.toUpperCase());
    return;
  }

  if (!rezim) return;

  if (["x", "y", "z"].includes(klic)) {
    osaRezimu = osaRezimu === klic ? null : klic;
  } else if (/^[0-9]$/.test(e.key)) {
    cisloRezimu += e.key;
  } else if (e.key === "." || e.key === "," || ["Period", "Comma", "NumpadDecimal"].includes(e.code)) {
    if (!cisloRezimu.includes(".")) cisloRezimu += ".";
  } else if (e.key === "-") {
    cisloRezimu = cisloRezimu.startsWith("-") ? cisloRezimu.slice(1) : "-" + cisloRezimu;
  } else if (e.key === "Backspace") {
    cisloRezimu = cisloRezimu.slice(0, -1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    potvrdRezim();
    return;
  } else if (e.key === "Escape") {
    zrusRezim();
    return;
  } else {
    return;
  }

  e.preventDefault();
  aplikuj();
});

hraScena.addEventListener("pointerdown", (e) => {
  hraScena.focus({ preventScroll: true });
  if (!rezim) ulozMys(e);
  if (!rezim) return;
  if (e.button === 0) potvrdRezim();
  if (e.button === 2) zrusRezim();
});

hraScena.addEventListener("contextmenu", (e) => e.preventDefault());

// prostredni tlacitko jinak spusti automaticke posouvani stranky
hraScena.addEventListener("mousedown", (e) => {
  if (e.button === 1) e.preventDefault();
});

// zoom jen po kliknuti do sceny, jinak by blokoval scrollovani stranky
hraScena.addEventListener("focus", () => (hOvladani.enableZoom = true));
hraScena.addEventListener("blur", () => {
  hOvladani.enableZoom = false;
  zrusRezim();
});

document.getElementById("hra-napoveda-btn").addEventListener("click", () => {
  hraNapoveda.hidden = !hraNapoveda.hidden;
});

document.getElementById("hra-znovu").addEventListener("click", () => {
  pocetHotovo = 0;
  hraHotovo.textContent = 0;
  nastavUkol(0);
});

function hZmenaVelikosti() {
  const w = hraScena.clientWidth;
  const h = hraScena.clientHeight;
  hKamera.aspect = w / h;
  hKamera.updateProjectionMatrix();
  hRenderer.setSize(w, h, false);
}

new ResizeObserver(hZmenaVelikosti).observe(hraScena);
hZmenaVelikosti();
nastavUkol(0);

hRenderer.setAnimationLoop(() => {
  hOvladani.update();
  hRenderer.render(hScena, hKamera);
});
