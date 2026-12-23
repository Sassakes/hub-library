/**
 * La bulle d'un sigle. Une seule pour toute la page, posée au-dessus de tout : dans
 * un tableau qui défile, une bulle placée dans le texte était coupée. Souris :
 * survol. Clavier : focus. Doigt : on touche, on touche ailleurs pour fermer.
 */
export function glossaryTips(root) {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.id = "gl-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.body.append(tip);
  const off = [];
  const on = (el, type, fn, o) => {
    el.addEventListener(type, fn, o);
    off.push(() => el.removeEventListener(type, fn, o));
  };
  let at = null;
  let timer = 0;
  let touch = false;

  const bars = () =>
    Math.max(0, ...Array.from(document.querySelectorAll(".nav, .tocm")).map((b) => {
      const r = b.getBoundingClientRect();
      return r.height && r.top < 80 ? r.bottom : 0;
    }));
  const show = (g) => {
    clearTimeout(timer);
    if (at === g) return;
    hide();
    at = g;
    tip.innerHTML = g.querySelector(".gl-pop").innerHTML;
    tip.hidden = false;
    g.setAttribute("aria-describedby", tip.id);
    g.classList.add("on");
    const w = document.documentElement.clientWidth;
    const r = g.getClientRects()[0];
    const box = tip.getBoundingClientRect();
    const left = Math.min(Math.max(12, r.left + r.width / 2 - box.width / 2), w - 12 - box.width);
    const above = r.top - box.height - 10;
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(above > bars() + 6 ? above : r.bottom + 10)}px`;
  };
  const hide = () => {
    clearTimeout(timer);
    if (!at) return;
    at.removeAttribute("aria-describedby");
    at.classList.remove("on");
    at = null;
    tip.hidden = true;
  };
  // Le temps de passer du sigle à sa bulle, pour y suivre le lien.
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(hide, 160);
  };

  const of = (e) => e.target.closest?.(".gl");
  on(document, "pointerdown", (e) => {
    touch = e.pointerType !== "mouse";
    if (at && of(e) !== at && !tip.contains(e.target)) hide();
  });
  on(root, "pointerover", (e) => e.pointerType === "mouse" && of(e) && show(of(e)));
  on(root, "pointerout", (e) => e.pointerType === "mouse" && of(e) && later());
  on(tip, "pointerenter", () => clearTimeout(timer));
  on(tip, "pointerleave", (e) => e.pointerType === "mouse" && later());
  on(root, "click", (e) => {
    const g = of(e);
    if (!g || !touch) return;
    if (at === g) hide();
    else show(g);
  });
  on(root, "focusin", (e) => of(e)?.matches(":focus-visible") && !touch && show(of(e)));
  on(root, "focusout", (e) => of(e) && !touch && later());
  on(document, "keydown", (e) => {
    if (e.key === "Escape") hide();
    const g = document.activeElement;
    if ((e.key === "Enter" || e.key === " ") && g?.classList.contains("gl")) {
      e.preventDefault();
      const link = tip.querySelector("a");
      if (at === g && link) window.location.assign(link.href);
      else show(g);
    }
  });
  on(window, "scroll", hide, { passive: true, capture: true });
  return () => {
    off.forEach((f) => f());
    clearTimeout(timer);
    tip.remove();
  };
}
