const raiz = document.documentElement;
const recorrido = document.querySelector(".recorrido");
const enredaderas = document.querySelectorAll("#foreground li");

enredaderas.forEach((li) => {
  li.style.setProperty("--rotate", `rotate(${Math.floor(Math.random() * 360)}deg)`);
});

const CAMBIO_INICIO = 0.26;
const CAMBIO_FIN = 0.4;

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
let pendiente = false;

function actualizar() {
  pendiente = false;
  const total = recorrido.offsetHeight - innerHeight;
  const p = limitar(scrollY / total, 0, 1);
  raiz.style.setProperty("--p", p.toFixed(4));

  let s = limitar((p - CAMBIO_INICIO) / (CAMBIO_FIN - CAMBIO_INICIO), 0, 1);
  s = s * s * (3 - 2 * s);
  raiz.style.setProperty("--swap", s.toFixed(3));
  raiz.classList.toggle("listo", s > 0.85);
}

function escalar() {
  const k = Math.min(1, Math.min(innerWidth, innerHeight) / 620);
  raiz.style.setProperty("--k", k.toFixed(3));
  actualizar();
}

addEventListener(
  "scroll",
  () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(actualizar);
    }
  },
  { passive: true }
);
addEventListener("resize", escalar);
escalar();

const info = document.getElementById("info");
function conocerMapache() {
  if (!raiz.classList.contains("listo")) return;
  if (info.hidden) {
    info.hidden = false;
    info.classList.add("entrando");
  }
  requestAnimationFrame(() => info.scrollIntoView({ behavior: "smooth" }));
}
const amiga = document.querySelector(".amiga");
amiga.addEventListener("click", conocerMapache);
amiga.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    conocerMapache();
  }
});
document.querySelector(".aviso-tocar").addEventListener("click", conocerMapache);

const aviso = document.getElementById("galeria-aviso");
document.querySelector(".boton-galeria").addEventListener("click", () => {
  aviso.classList.remove("salto");
  void aviso.offsetWidth;
  aviso.classList.add("salto");
});

document.querySelector(".volver-arriba").addEventListener("click", () => {
  scrollTo({ top: 0, behavior: "smooth" });
});
