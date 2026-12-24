// vetsi obrazek v lightboxu + priblizovani (kolecko mysi, kliknuti)
(() => {
  const MAX_ZVETSENI = 2;   // max nasobek puvodni velikosti obrazku
  const MAX_ZOOM = 4;
  const ZOOM_KLIK = 2.5;

  let zoom = 1;

  const obrazekVPrekryvu = () => document.querySelector("#lightbox-overlay img");

  function nastavVelikost(img) {
    if (!img.naturalWidth) return;

    const pomer = Math.min(
      (window.innerWidth * 0.9) / img.naturalWidth,
      (window.innerHeight * 0.9) / img.naturalHeight,
      MAX_ZVETSENI
    );

    img.style.maxWidth = "none";
    img.style.maxHeight = "none";
    img.style.width = img.naturalWidth * pomer + "px";
    img.style.height = img.naturalHeight * pomer + "px";
  }

  function nastavZoom(img, novyZoom, e) {
    zoom = Math.min(Math.max(novyZoom, 1), MAX_ZOOM);

    if (e) {
      // pozice bez zvetseni (obrazek je v prekryvu na stredu)
      const w = img.offsetWidth;
      const h = img.offsetHeight;
      const left = (window.innerWidth - w) / 2;
      const top = (window.innerHeight - h) / 2;

      const x = Math.min(Math.max((e.clientX - left) / w, 0), 1) * 100;
      const y = Math.min(Math.max((e.clientY - top) / h, 0), 1) * 100;
      img.style.transformOrigin = `${x}% ${y}%`;
    }

    img.style.transform = `scale(${zoom})`;
    img.style.cursor = zoom > 1 ? "zoom-out" : "zoom-in";
  }

  function reset(img) {
    zoom = 1;
    img.style.transform = "";
    img.style.transformOrigin = "";
    img.style.cursor = "zoom-in";
  }

  // load nebubla, proto capture
  document.addEventListener("load", (e) => {
    const img = e.target;
    if (img.tagName === "IMG" && img.parentElement?.id === "lightbox-overlay") {
      img.style.transition = "transform 0.15s";
      reset(img);
      nastavVelikost(img);
    }
  }, true);

  document.addEventListener("click", (e) => {
    const img = obrazekVPrekryvu();
    if (!img) return;

    if (e.target === img) {
      nastavZoom(img, zoom > 1 ? 1 : ZOOM_KLIK, e);
    } else {
      reset(img);
    }
  });

  document.addEventListener("wheel", (e) => {
    const img = obrazekVPrekryvu();
    if (!img || e.target !== img) return;

    e.preventDefault();
    nastavZoom(img, zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e);
  }, { passive: false });

  // pri priblizeni se obrazek posouva za mysi
  document.addEventListener("mousemove", (e) => {
    const img = obrazekVPrekryvu();
    if (img && zoom > 1 && e.target === img) {
      nastavZoom(img, zoom, e);
    }
  });

  window.addEventListener("resize", () => {
    const img = obrazekVPrekryvu();
    if (img) nastavVelikost(img);
  });
})();
