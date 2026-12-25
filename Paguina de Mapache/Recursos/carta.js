(function () {
  const C = Object.assign(
    {
      para: "ti",
      de: "",
      firma: "",
      titulo: "Una carta para ti",
      texto: "Aquí irá tu carta.",
      desde: "2026-12-24",
      hasta: "2026-12-31",
      imagen: "",
      fuente: "Georgia, serif",
      colores: { fondo: "#fbf4e8", tinta: "#3a2a24", acento: "#b0453a", detalle: "#d9b98a", boton: "#3a2a24", textoBoton: "#fff" }
    },
    window.CARTA || {}
  );
  const col = C.colores;

  const hoy = new Date();
  const dia = (s, fin) => {
    const [y, m, d] = s.split("-").map(Number);
    return fin ? new Date(y, m - 1, d, 23, 59, 59) : new Date(y, m - 1, d, 0, 0, 0);
  };
  const forzar = new URLSearchParams(location.search).has("carta");
  if (!forzar && (hoy < dia(C.desde) || hoy > dia(C.hasta, true))) return;

  const css = `
  .carta-noti{position:fixed;right:18px;bottom:22px;z-index:99990;display:flex;align-items:center;gap:12px;
    max-width:min(340px,calc(100vw - 36px));padding:12px 14px 12px 12px;border:0;border-radius:14px;cursor:pointer;
    font-family:${C.fuente};text-align:left;color:${col.tinta};background:${col.fondo};
    box-shadow:0 14px 34px rgba(0,0,0,.35),0 0 0 1px ${col.detalle};transform:translateX(130%);
    transition:transform .7s cubic-bezier(.2,1.3,.4,1)}
  .carta-noti.visible{transform:none}
  .carta-noti.visible .carta-sobre{animation:cartaMeneo 2.6s ease-in-out 1s infinite}
  .carta-noti b{display:block;font-size:17px;line-height:1.15}
  .carta-noti small{display:block;margin-top:2px;font-size:13px;opacity:.75}
  .carta-sobre{flex:none;width:52px;height:40px;position:relative}
  .carta-sobre svg{width:100%;height:100%;display:block}
  .carta-punto{position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:50%;background:${col.acento};
    box-shadow:0 0 0 3px ${col.fondo};animation:cartaLatido 1.4s ease-in-out infinite}
  .carta-x{position:absolute;top:-9px;left:-9px;width:24px;height:24px;border-radius:50%;border:0;cursor:pointer;
    font:700 15px/24px system-ui,Arial,sans-serif;padding:0;color:${col.textoBoton};background:${col.boton};box-shadow:0 2px 6px rgba(0,0,0,.3)}
  .carta-pestana{position:fixed;right:0;bottom:90px;z-index:99989;width:46px;height:44px;border:0;border-radius:12px 0 0 12px;
    cursor:pointer;background:${col.fondo};box-shadow:0 6px 16px rgba(0,0,0,.3),0 0 0 1px ${col.detalle};
    transform:translateX(100%);transition:transform .4s ease}
  .carta-pestana.visible{transform:none}
  .carta-pestana svg{width:28px;height:22px}
  .carta-velo{position:fixed;inset:0;z-index:99995;display:grid;place-items:center;padding:20px;
    background:rgba(10,8,8,.6);backdrop-filter:blur(4px);animation:cartaAparece .3s ease}
  .carta-velo[hidden]{display:none}
  .carta-hoja{position:relative;width:min(560px,100%);max-height:calc(100vh - 40px);overflow:auto;padding:38px 40px 26px;
    font-family:${C.fuente};color:${col.tinta};
    background:repeating-linear-gradient(0deg,transparent 0 31px,${col.detalle}55 31px 32px),${col.fondo};
    border-radius:6px;box-shadow:0 30px 70px rgba(0,0,0,.5);transform:rotate(-1deg);animation:cartaSale .6s cubic-bezier(.2,1.2,.4,1)}
  .carta-hoja::before{content:"";position:absolute;inset:10px;border:1px solid ${col.detalle};border-radius:4px;pointer-events:none}
  .carta-hoja h2{margin:0 0 4px;font-size:30px;line-height:1.1;color:${col.acento};font-weight:600}
  .carta-para{margin:0 0 18px;font-size:16px;opacity:.75}
  .carta-texto{white-space:pre-wrap;font-size:19px;line-height:32px;margin:0}
  .carta-firma{margin:22px 0 0;text-align:right;font-size:19px;font-style:italic}
  .carta-img{display:block;width:100%;border-radius:4px}
  .carta-botones{position:relative;display:flex;justify-content:flex-end;gap:10px;margin-top:24px}
  .carta-botones button{padding:10px 18px;font:inherit;font-size:15px;border-radius:99px;cursor:pointer;border:1px solid ${col.boton}}
  .carta-bajar{background:${col.boton};color:${col.textoBoton}}
  .carta-cerrar{background:none;color:${col.tinta}}
  @keyframes cartaMeneo{0%,70%,100%{transform:none}75%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}85%{transform:rotate(-5deg)}90%{transform:rotate(3deg)}}
  @keyframes cartaLatido{50%{transform:scale(1.25)}}
  @keyframes cartaAparece{from{opacity:0}}
  @keyframes cartaSale{from{opacity:0;transform:translateY(60px) rotate(4deg) scale(.9)}}
  @media (max-width:520px){.carta-hoja{padding:30px 22px 20px}.carta-texto{font-size:17px}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.append(st);

  const sobre = `<svg viewBox="0 0 52 40" aria-hidden="true">
      <rect x="1.5" y="1.5" width="49" height="37" rx="4" fill="${col.fondo}" stroke="${col.tinta}" stroke-width="2"/>
      <path d="M2.5 4 26 22 49.5 4" fill="none" stroke="${col.tinta}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="26" cy="22" r="5" fill="${col.acento}"/>
    </svg>`;

  const noti = document.createElement("div");
  noti.className = "carta-noti";
  noti.setAttribute("role", "button");
  noti.tabIndex = 0;
  noti.innerHTML = `<button class="carta-x" type="button" aria-label="Cerrar aviso">×</button>
    <span class="carta-sobre">${sobre}<span class="carta-punto"></span></span>
    <span><b>¡Tienes una carta!</b><small>Para ${C.para}. Tócala para abrirla.</small></span>`;

  const pestana = document.createElement("button");
  pestana.className = "carta-pestana";
  pestana.type = "button";
  pestana.title = "Ver tu carta";
  pestana.setAttribute("aria-label", "Ver tu carta");
  pestana.innerHTML = sobre;

  const velo = document.createElement("div");
  velo.className = "carta-velo";
  velo.hidden = true;
  const cuerpo = C.imagen
    ? `<img class="carta-img" src="${C.imagen}" alt="${C.titulo}">`
    : `<h2></h2><p class="carta-para"></p><p class="carta-texto"></p>${C.firma || C.de ? '<p class="carta-firma"></p>' : ""}`;
  velo.innerHTML = `<div class="carta-hoja" role="dialog" aria-modal="true" aria-label="${C.titulo}">
      ${cuerpo}
      <div class="carta-botones">
        <button class="carta-cerrar" type="button">Cerrar</button>
        <button class="carta-bajar" type="button">Descargar carta</button>
      </div>
    </div>`;
  if (!C.imagen) {
    velo.querySelector("h2").textContent = C.titulo;
    velo.querySelector(".carta-para").textContent = `Para: ${C.para}`;
    velo.querySelector(".carta-texto").textContent = C.texto;
    const firma = C.firma || (C.de ? `Con cariño, ${C.de}` : "");
    if (firma) velo.querySelector(".carta-firma").textContent = firma;
  }

  document.body.append(noti, pestana, velo);

  function abrir() {
    noti.classList.remove("visible");
    pestana.classList.add("visible");
    velo.hidden = false;
  }
  function cerrar() {
    velo.hidden = true;
  }
  noti.addEventListener("click", (e) => {
    if (e.target.closest(".carta-x")) {
      noti.classList.remove("visible");
      pestana.classList.add("visible");
      return;
    }
    abrir();
  });
  noti.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && abrir());
  pestana.addEventListener("click", abrir);
  velo.querySelector(".carta-cerrar").addEventListener("click", cerrar);
  velo.addEventListener("click", (e) => e.target === velo && cerrar());
  addEventListener("keydown", (e) => e.key === "Escape" && cerrar());
  velo.querySelector(".carta-bajar").addEventListener("click", descargar);

  const espera = forzar ? 1200 : 4000 + Math.random() * 6000;
  setTimeout(() => noti.classList.add("visible"), espera);

  function bajarArchivo(url, nombre) {
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.append(a);
    a.click();
    a.remove();
  }

  async function descargar() {
    const nombre = `Carta para ${C.para}`;
    if (C.imagen) {
      bajarArchivo(C.imagen, nombre + C.imagen.slice(C.imagen.lastIndexOf(".")));
      return;
    }
    try {
      await document.fonts.ready;
    } catch (e) {}
    const W = 1200,
      M = 110,
      linea = 54;
    const cv = document.createElement("canvas");
    const g = cv.getContext("2d");
    const familia = C.fuente;
    g.font = `36px ${familia}`;
    const renglones = [];
    C.texto.split("\n").forEach((parrafo) => {
      if (!parrafo.trim()) return renglones.push("");
      let actual = "";
      parrafo.split(/\s+/).forEach((pal) => {
        const prueba = actual ? actual + " " + pal : pal;
        if (g.measureText(prueba).width > W - M * 2 && actual) {
          renglones.push(actual);
          actual = pal;
        } else actual = prueba;
      });
      renglones.push(actual);
    });
    const firmaTxt = C.firma || (C.de ? `Con cariño, ${C.de}` : "");
    const H = Math.max(900, 300 + renglones.length * linea + (firmaTxt ? 180 : 80));
    cv.width = W;
    cv.height = H;
    g.fillStyle = col.fondo;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = col.detalle + "88";
    g.lineWidth = 2;
    const y0 = 300;
    for (let y = y0; y < H - 60; y += linea) {
      g.beginPath();
      g.moveTo(M - 20, y);
      g.lineTo(W - M + 20, y);
      g.stroke();
    }
    g.strokeStyle = col.detalle;
    g.lineWidth = 3;
    g.strokeRect(28, 28, W - 56, H - 56);
    g.textBaseline = "alphabetic";
    g.fillStyle = col.acento;
    g.font = `600 64px ${familia}`;
    g.fillText(C.titulo, M, 150);
    g.fillStyle = col.tinta;
    g.globalAlpha = 0.75;
    g.font = `32px ${familia}`;
    g.fillText(`Para: ${C.para}`, M, 205);
    g.globalAlpha = 1;
    g.font = `36px ${familia}`;
    renglones.forEach((r, i) => g.fillText(r, M, y0 + linea * i - 10));
    if (firmaTxt) {
      g.font = `italic 38px ${familia}`;
      g.textAlign = "right";
      g.fillText(firmaTxt, W - M, y0 + linea * (renglones.length + 1) - 10);
      g.textAlign = "left";
    }
    g.fillStyle = col.acento;
    g.beginPath();
    g.arc(W - 130, 130, 34, 0, Math.PI * 2);
    g.fill();
    cv.toBlob((b) => {
      const url = URL.createObjectURL(b);
      bajarArchivo(url, nombre + ".png");
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, "image/png");
  }
})();
