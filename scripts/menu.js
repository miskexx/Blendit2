//HAMBURGER MENU A DROPDOWN KURZY
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const tlacitko = document.querySelector(".menu-btn");
  const dropdown = document.querySelector(".dropdown");
  const dropdownBtn = document.querySelector(".dropdown-btn");
  if (!header || !tlacitko) return;

  function nastavDropdown(otevrit) {
    if (!dropdown) return;
    dropdown.classList.toggle("otevreno", otevrit);
    dropdownBtn.setAttribute("aria-expanded", otevrit);
  }

  function nastav(otevrit) {
    header.classList.toggle("otevreno", otevrit);
    tlacitko.setAttribute("aria-expanded", otevrit);
    tlacitko.setAttribute("aria-label", otevrit ? "Zavřít menu" : "Otevřít menu");
    if (!otevrit) nastavDropdown(false);
  }

  tlacitko.addEventListener("click", () => {
    nastav(!header.classList.contains("otevreno"));
  });

  if (dropdown) {
    dropdownBtn.addEventListener("click", () => {
      nastavDropdown(!dropdown.classList.contains("otevreno"));
    });

    // na pocitaci zavrit pri kliknuti mimo nebo odchodu fokusu
    document.addEventListener("click", (e) => {
      if (window.innerWidth > 900 && !dropdown.contains(e.target)) nastavDropdown(false);
    });

    dropdown.addEventListener("focusout", (e) => {
      if (window.innerWidth > 900 && !dropdown.contains(e.relatedTarget)) nastavDropdown(false);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (dropdown && dropdown.classList.contains("otevreno")) {
      nastavDropdown(false);
      dropdownBtn.focus();
    } else if (header.classList.contains("otevreno")) {
      nastav(false);
      tlacitko.focus();
    }
  });

  // zavrit po zvetseni okna na pocitac
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && header.classList.contains("otevreno")) nastav(false);
  });
});
