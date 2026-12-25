const butterfly = document.querySelector(".butterfly");
const left = document.querySelector(".wing-left");
const right = document.querySelector(".wing-right");
const shadow = document.querySelector(".butterfly-shadow");
const status = document.querySelector(".status") || {};
const replay = document.querySelector(".replay") || { disabled: false, addEventListener() {} };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const table = document.querySelector(".table");
const cover = document.querySelector(".cover-front");
const sticker = document.querySelector(".sticker");
const POSE = "rotate(14deg)";
let flying = false;
let flaps = [];
let rest = [];

function flap(duration) {
  flaps.forEach((a) => a.cancel());
  flaps = [
    left.animate(
      [{ transform: "rotateY(0deg)" }, { transform: "rotateY(72deg)" }, { transform: "rotateY(0deg)" }],
      { duration, iterations: Infinity, easing: "ease-in-out" }
    ),
    right.animate(
      [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-72deg)" }, { transform: "rotateY(0deg)" }],
      { duration, iterations: Infinity, easing: "ease-in-out" }
    )
  ];
}

function settle() {
  flaps.forEach((a) => a.cancel());
  rest = [
    left.animate(
      [
        { transform: "rotateY(8deg)" },
        { transform: "rotateY(35deg)" },
        { transform: "rotateY(8deg)" },
        { transform: "rotateY(8deg)" }
      ],
      { duration: 5800, iterations: Infinity, easing: "ease-in-out" }
    ),
    right.animate(
      [
        { transform: "rotateY(-8deg)" },
        { transform: "rotateY(-35deg)" },
        { transform: "rotateY(-8deg)" },
        { transform: "rotateY(-8deg)" }
      ],
      { duration: 5800, iterations: Infinity, easing: "ease-in-out" }
    )
  ];
}

async function fly(initial = false) {
  if (flying || table.classList.contains("closed")) return;
  flying = true;
  butterfly.classList.remove("waiting");
  replay.disabled = true;
  rest.forEach((a) => a.cancel());

  if (reduced.matches) {
    status.textContent = "Una visitante tranquila, descansando entre páginas.";
    flying = false;
    replay.disabled = false;
    return;
  }

  status.textContent = initial
    ? "Un poco de azul viene en camino."
    : "Algunas historias toman un pequeño desvío.";
  flap(170);

  const w = document.querySelector(".table").clientWidth;
  const frames = initial
    ? [
        { transform: `translate(${-w * 0.85}px,-190px) rotate(-30deg) scale(.65)`, opacity: 0 },
        { transform: `translate(${-w * 0.6}px,-100px) rotate(18deg) scale(.85)`, opacity: 1, offset: 0.22 },
        { transform: `translate(${-w * 0.16}px,-140px) rotate(35deg) scale(.93)`, offset: 0.48 },
        { transform: "translate(30px,-45px) rotate(-12deg) scale(1.07)", offset: 0.73 },
        { transform: "translate(-7px,-15px) rotate(3deg) scale(1.02)", offset: 0.9 },
        { transform: `translate(0,0) ${POSE} scale(1)` }
      ]
    : [
        { transform: `translate(0,0) ${POSE}` },
        { transform: "translate(-30px,-70px) rotate(-28deg) scale(1.05)", offset: 0.18 },
        { transform: `translate(${-w * 0.53}px,-150px) rotate(-48deg) scale(.85)`, offset: 0.4 },
        { transform: `translate(${-w * 0.35}px,-210px) rotate(30deg) scale(.78)`, offset: 0.59 },
        { transform: "translate(40px,-65px) rotate(20deg) scale(1.07)", offset: 0.8 },
        { transform: `translate(0,0) ${POSE} scale(1)` }
      ];

  const dur = initial ? 5600 : 6200;
  const flight = butterfly.animate(frames, { duration: dur, easing: "ease-in-out", fill: "forwards" });
  shadow.animate(
    [
      { opacity: 0, transform: "scale(1.6)", offset: 0 },
      { opacity: 0.04, transform: "translate(-80px,-20px) scale(1.5)", offset: 0.6 },
      { opacity: 0.14, transform: "rotate(-3deg) scale(1)", offset: 1 }
    ],
    { duration: dur, fill: "forwards" }
  );

  await flight.finished;
  settle();
  status.textContent = "Una visitante tranquila. Toca la mariposa para que vuele otra vez.";
  flying = false;
  replay.disabled = false;
}

butterfly.addEventListener("click", () => fly());
replay.addEventListener("click", () => fly());

let abierto = false;
function abrirLibro() {
  if (abierto) return;
  abierto = true;
  replay.disabled = true;
  status.textContent = "El libro se abre…";
  table.classList.remove("closed");
  setTimeout(() => sticker.classList.add("pop"), reduced.matches ? 0 : 1250);
  setTimeout(() => fly(true), reduced.matches ? 0 : 1500);
}

const paginaRedes = document.querySelector(".page-left").cloneNode(true);
paginaRedes.className = "page page-movil";
document.querySelector(".page-right").after(paginaRedes);

replay.disabled = true;
cover.addEventListener("click", abrirLibro);

reduced.addEventListener("change", () => {
  if (reduced.matches) {
    flaps.forEach((a) => a.cancel());
    rest.forEach((a) => a.cancel());
  }
});

const FOTOS_FIJAS = [];

const POR_IZQ = 3;
const POR_DER = 6;
const POR_PAGINA = POR_IZQ + POR_DER;

const hoja = document.querySelector(".hoja");
const hojaFrente = document.querySelector(".hoja-frente");
const paginaDerecha = document.querySelector(".page-right");
const fotosIzq = document.querySelector(".fotos-izq");
const fotosDer = document.querySelector(".fotos-der");
const botonSubir = document.querySelector(".subir");
const entradaFotos = botonSubir.querySelector("input");
const pagAnt = document.querySelector(".pag-ant");
const pagSig = document.querySelector(".pag-sig");
const pagNum = document.querySelector(".pag-num");
const visor = document.querySelector(".visor-foto");
const esCelular = () => matchMedia("(max-width: 650px)").matches;

let fotosSubidas = [];
let pagina = 0;
let enAlbum = false;
let girando = false;

const BD = "leza-album";
function abrirBD() {
  return new Promise((ok, mal) => {
    const req = indexedDB.open(BD, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("fotos", { keyPath: "id" });
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
}
async function bdAccion(modo, fn) {
  const db = await abrirBD();
  return new Promise((ok, mal) => {
    const tx = db.transaction("fotos", modo);
    const res = fn(tx.objectStore("fotos"));
    tx.oncomplete = () => ok(res && res.result);
    tx.onerror = () => mal(tx.error);
  });
}
const leerFotos = () => bdAccion("readonly", (st) => st.getAll()).catch(() => []);
const guardarFoto = (f) => bdAccion("readwrite", (st) => st.put(f)).catch(() => {});
const borrarFoto = (id) => bdAccion("readwrite", (st) => st.delete(id)).catch(() => {});

function prepararFoto(archivo) {
  return new Promise((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1000;
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.86));
      };
      img.onerror = mal;
      img.src = lector.result;
    };
    lector.onerror = mal;
    lector.readAsDataURL(archivo);
  });
}

const todasLasFotos = () => [
  ...FOTOS_FIJAS.map((f, i) => ({ id: "fija-" + i, src: f.src, texto: f.texto || "", fija: true })),
  ...fotosSubidas
];

function anguloDe(id, max = 6) {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % (max * 20)) / 10 - max).toFixed(1);
}

function crearPolaroid(f, nueva) {
  const fig = document.createElement("figure");
  fig.className = "polaroid" + (nueva ? " revelando" : "");
  fig.style.setProperty("--r", anguloDe(f.id) + "deg");
  fig.innerHTML = `<span class="cinta" style="--rc:${anguloDe(f.id + "c", 8)}deg"></span>
    <div class="foto"><img alt=""></div><figcaption class="crayon"></figcaption>`;
  fig.querySelector("img").src = f.src;
  const pie = fig.querySelector("figcaption");
  pie.textContent = f.texto || "";

  if (!f.fija) {
    pie.contentEditable = "true";
    pie.dataset.placeholder = "escribe algo…";
    if (!f.texto) pie.textContent = "";
    pie.addEventListener("click", (e) => e.stopPropagation());
    pie.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        pie.blur();
      }
    });
    pie.addEventListener("blur", () => {
      f.texto = pie.textContent.trim().slice(0, 40);
      pie.textContent = f.texto;
      guardarFoto(f);
    });
    const x = document.createElement("button");
    x.className = "borrar";
    x.type = "button";
    x.title = "Quitar foto";
    x.textContent = "×";
    x.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!confirm("¿Quitar esta foto del álbum?")) return;
      fotosSubidas = fotosSubidas.filter((g) => g.id !== f.id);
      await borrarFoto(f.id);
      pintarAlbum();
    });
    fig.append(x);
  }

  fig.addEventListener("click", () => verEnGrande(f));
  return fig;
}

function pintarAlbum(nuevas = [], animar = false) {
  const todas = todasLasFotos();
  const total = Math.max(1, Math.ceil(todas.length / POR_PAGINA));
  pagina = Math.min(pagina, total - 1);
  const grupo = todas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

  fotosIzq.querySelectorAll(".polaroid:not(.subir)").forEach((n) => n.remove());
  fotosDer.innerHTML = "";

  grupo.slice(0, POR_IZQ).forEach((f) => fotosIzq.append(crearPolaroid(f, nuevas.includes(f.id))));
  grupo.slice(POR_IZQ).forEach((f) => fotosDer.append(crearPolaroid(f, nuevas.includes(f.id))));

  if (!todas.length) {
    fotosDer.innerHTML = '<p class="fotos-vacio">Aún no hay fotos.<br>¡Agrega la primera!</p>';
  }

  pagNum.textContent = `${pagina + 1} / ${total}`;
  pagAnt.disabled = pagina === 0;
  pagSig.disabled = pagina >= total - 1;

  if (animar) {
    [fotosIzq, fotosDer].forEach((n) => {
      n.classList.remove("cambiando");
      void n.offsetWidth;
      n.classList.add("cambiando");
    });
  }
}

entradaFotos.addEventListener("change", async () => {
  const archivos = [...entradaFotos.files].filter((a) => a.type.startsWith("image/"));
  entradaFotos.value = "";
  if (!archivos.length) return;
  const nuevas = [];
  for (const a of archivos) {
    try {
      const f = {
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        src: await prepararFoto(a),
        texto: "",
        fecha: Date.now()
      };
      fotosSubidas.push(f);
      nuevas.push(f.id);
      await guardarFoto(f);
    } catch (e) {
    }
  }
  const i = todasLasFotos().findIndex((f) => f.id === nuevas[0]);
  if (i >= 0) pagina = Math.floor(i / POR_PAGINA);
  pintarAlbum(nuevas, true);
});

pagAnt.addEventListener("click", () => {
  pagina--;
  pintarAlbum([], true);
  fly();
});
pagSig.addEventListener("click", () => {
  pagina++;
  pintarAlbum([], true);
  fly();
});

function verEnGrande(f) {
  visor.querySelector("img").src = f.src;
  visor.querySelector("figcaption").textContent = f.texto || "";
  visor.hidden = false;
}
visor.addEventListener("click", () => (visor.hidden = true));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") visor.hidden = true;
});

function copiarPaginaDerecha() {
  hojaFrente.innerHTML = "";
  const copia = paginaDerecha.cloneNode(true);
  copia.style.visibility = "visible";
  copia.setAttribute("aria-hidden", "true");
  hojaFrente.append(copia);
}

function abrirAlbum() {
  if (girando || enAlbum || table.classList.contains("closed")) return;
  girando = true;
  pintarAlbum();
  copiarPaginaDerecha();
  table.classList.add("girando");
  void hoja.offsetWidth;
  requestAnimationFrame(() => table.classList.add("en-album"));
  fly();
  status.textContent = "Un álbum de recuerdos.";
  setTimeout(() => {
    girando = false;
    enAlbum = true;
  }, esCelular() ? 300 : 1300);
  if (esCelular()) table.scrollIntoView({ behavior: "smooth", block: "start" });
}

function cerrarAlbum() {
  if (girando || !enAlbum) return;
  girando = true;
  copiarPaginaDerecha();
  table.classList.remove("en-album");
  fly();
  setTimeout(() => {
    table.classList.remove("girando");
    girando = false;
    enAlbum = false;
    status.textContent = "Una visitante tranquila. Toca la mariposa para que vuele otra vez.";
  }, esCelular() ? 0 : 1300);
}

document.addEventListener("click", (e) => {
  const boton = e.target.closest(".galeria");
  if (!boton) return;
  e.preventDefault();
  abrirAlbum();
});
document.querySelector(".volver-libro").addEventListener("click", cerrarAlbum);

leerFotos().then((lista) => {
  fotosSubidas = (lista || []).sort((a, b) => a.fecha - b.fecha);
  pintarAlbum();
});
