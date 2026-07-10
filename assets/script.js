"use strict";

/* ==========================================================================
   Datos de respaldo (por si el navegador bloquea fetch() en file://)
   ========================================================================== */
const FALLBACK_DATA = {
  meta: {
    guia: "AP1.1_GA1_FISICA",
    instrumento: "GA1_IE_AA1_EV1ADSO_T_FISICA",
    programa: "Análisis y Desarrollo de Software",
    ficha: "3065273",
    instructor: "JAIME HERNANDO GONZALEZ",
    ciudad: "Villeta, Cundinamarca",
    actividad: "Interpretar cambios físicos"
  },
  ejercicio: {
    numero: 2,
    titulo: "Caída libre",
    enunciado:
      "Un objeto cae libremente y pasa por delante de un observador situado a 300 m del suelo. A los dos segundos pasa por delante de otro observador que está a 200 m del suelo. Calcular la altura desde la que cae.",
    datos: { y1: 300, y2: 200, deltaT: 2, g: 9.8 },
    unidades: { y1: "m", y2: "m", deltaT: "s", g: "m/s²", h: "m" },
    opciones: [
      { letra: "a", valor: 250.88 },
      { letra: "b", valor: 100.66 },
      { letra: "c", valor: 382.45 },
      { letra: "d", valor: 50.32 }
    ],
    respuestaCorrecta: "c"
  }
};

/* ==========================================================================
   Algoritmo físico — caída libre con dos observadores
   y(t) = h - (g/2)·t²
   Restando las dos ecuaciones de posición se despeja t1 y luego h.
   ========================================================================== */
function resolverCaidaLibre(y1, y2, deltaT, g) {
  if (![y1, y2, deltaT, g].every((n) => Number.isFinite(n))) {
    throw new Error("Todos los valores deben ser números válidos.");
  }
  if (g <= 0) throw new Error("La gravedad (g) debe ser mayor que 0.");
  if (deltaT <= 0) throw new Error("Δt debe ser mayor que 0.");
  if (y1 <= y2) throw new Error("y1 debe ser mayor que y2 (el objeto va cayendo).");

  const t1 = ((y1 - y2) - (g / 2) * deltaT ** 2) / (g * deltaT);
  if (t1 < 0) {
    throw new Error("Con estos datos el objeto no habría llegado aún al primer observador (t1 < 0). Revisa los valores.");
  }
  const t2 = t1 + deltaT;
  const h = y1 + (g / 2) * t1 ** 2;
  const v1 = g * t1;
  const v2 = g * t2;

  return { t1, t2, h, v1, v2 };
}

function fmt(n, dec = 2) {
  return Number(n).toLocaleString("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

/* ==========================================================================
   Construcción de los pasos (HTML) para mostrar el procedimiento
   ========================================================================== */
function construirPasos({ y1, y2, deltaT, g }, { t1, t2, h }) {
  return [
    `Planteamos la posición en caída libre respecto al suelo: <span class="eq">y(t) = h − (g/2)·t²</span>, con <span class="val">g = ${fmt(g, 1)} m/s²</span>.`,
    `Evaluamos en el instante del observador A (altura <span class="val">y1 = ${fmt(y1, 0)} m</span>) y en el instante del observador B, <span class="val">Δt = ${fmt(deltaT, 0)} s</span> después (altura <span class="val">y2 = ${fmt(y2, 0)} m</span>): <span class="eq">h − (g/2)t₁² = y1</span> y <span class="eq">h − (g/2)(t₁+Δt)² = y2</span>.`,
    `Restamos ambas ecuaciones para eliminar <span class="eq">h</span> y despejamos <span class="eq">t₁</span>: <span class="eq">t₁ = [(y1 − y2) − (g/2)·Δt²] / (g·Δt)</span>.`,
    `Sustituimos los valores: t₁ = [(${fmt(y1, 0)} − ${fmt(y2, 0)}) − (${fmt(g / 2, 2)})(${fmt(deltaT, 0)})²] / (${fmt(g, 1)} × ${fmt(deltaT, 0)}) = <span class="val">${fmt(t1, 4)} s</span>. El objeto pasa por B en t₂ = t₁ + Δt = <span class="val">${fmt(t2, 4)} s</span>.`,
    `Calculamos la altura total con <span class="eq">h = y1 + (g/2)·t₁²</span> = ${fmt(y1, 0)} + (${fmt(g / 2, 2)})(${fmt(t1, 4)})² = <span class="val">${fmt(h, 2)} m</span>.`
  ];
}

/* ==========================================================================
   Kinetic typography — divide el título en letras animadas
   ========================================================================== */
function splitKinetic() {
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.getAttribute("data-split");
    el.textContent = "";
    let delay = 0;
    [...text].forEach((ch) => {
      const span = document.createElement("span");
      span.className = "kinetic-letter";
      span.style.setProperty("--d", `${delay}s`);
      span.textContent = ch === " " ? " " : ch;
      el.appendChild(span);
      delay += 0.045;
    });
  });
}

/* ==========================================================================
   Scroll reveal
   ========================================================================== */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => io.observe(el));
}

/* ==========================================================================
   Contador animado para el resultado principal
   ========================================================================== */
function animarContador(el, valorFinal, duracion = 1400) {
  const inicio = performance.now();
  function tick(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const easeOut = 1 - Math.pow(1 - progreso, 3);
    el.textContent = fmt(valorFinal * easeOut, 2);
    if (progreso < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ==========================================================================
   Simulación visual de la caída
   ========================================================================== */
function initSimulacion(t2) {
  const ball = document.getElementById("simBall");
  const timeEl = document.getElementById("simTime");
  const heightEl = document.getElementById("simHeight");
  const replayBtn = document.getElementById("simReplay");
  const track = ball.parentElement;
  const DURATION = 3.5; // s, coincide con la animación CSS "fall"

  let rafId = null;

  function correr() {
    ball.classList.remove("is-falling");
    // forzar reflow para reiniciar la animación
    void ball.offsetWidth;
    ball.classList.add("is-falling");
    const start = performance.now();

    if (rafId) cancelAnimationFrame(rafId);
    function frame(now) {
      const elapsed = Math.min((now - start) / 1000, DURATION);
      const trackH = track.clientHeight;
      const progreso = elapsed / DURATION;
      const yPix = progreso * trackH;
      // altura aproximada mostrada de forma proporcional al recorrido (0 -> h)
      timeEl.textContent = `${fmt(elapsed, 2)} s`;
      heightEl.textContent = `${fmt((1 - progreso) * 100, 0)} %`;
      if (elapsed < DURATION) {
        rafId = requestAnimationFrame(frame);
      } else {
        timeEl.textContent = `${fmt(DURATION, 2)} s`;
        heightEl.textContent = `0 %`;
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  replayBtn.addEventListener("click", correr);
  // primera corrida tras un pequeño respiro visual
  setTimeout(correr, 600);
}

/* ==========================================================================
   Render de enunciado, opciones y resultado principal
   ========================================================================== */
function renderEjercicio(data) {
  const ej = data.ejercicio;
  document.getElementById("enunciadoTexto").textContent = ej.enunciado;

  const lista = document.getElementById("opcionesList");
  lista.innerHTML = "";
  ej.opciones.forEach((op) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${op.letra})</strong> ${fmt(op.valor, 2)} m`;
    if (op.letra === ej.respuestaCorrecta) li.classList.add("is-correct");
    lista.appendChild(li);
  });

  const { y1, y2, deltaT, g } = ej.datos;
  const resultado = resolverCaidaLibre(y1, y2, deltaT, g);

  const stepsList = document.getElementById("stepsList");
  stepsList.innerHTML = construirPasos({ y1, y2, deltaT, g }, resultado)
    .map((paso) => `<li>${paso}</li>`)
    .join("");

  const counter = document.getElementById("resultCounter");
  const matchEl = document.getElementById("resultMatch");
  const opcionCorrecta = ej.opciones.find((o) => o.letra === ej.respuestaCorrecta);
  matchEl.textContent = `Coincide con la opción ${ej.respuestaCorrecta}) ${fmt(opcionCorrecta.valor, 2)} m`;

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animarContador(counter, resultado.h);
          revealObserver.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );
  revealObserver.observe(counter.closest(".panel"));

  document.getElementById("footerFicha").textContent = `Ficha ${data.meta.ficha}`;
  document.getElementById("footerInstructor").textContent = `Instructor: ${data.meta.instructor}`;

  initSimulacion(resultado.t2);

  return ej;
}

/* ==========================================================================
   Calculadora interactiva
   ========================================================================== */
function initCalculadora(ejercicioBase) {
  const form = document.getElementById("calcForm");
  const inputY1 = document.getElementById("inputY1");
  const inputY2 = document.getElementById("inputY2");
  const inputDt = document.getElementById("inputDt");
  const inputG = document.getElementById("inputG");
  const output = document.getElementById("calcOutput");
  const stepsEl = document.getElementById("calcSteps");
  const resultEl = document.getElementById("calcResultValue");
  const errorEl = document.getElementById("calcError");
  const resetBtn = document.getElementById("btnReset");

  function cargarValoresBase() {
    inputY1.value = ejercicioBase.datos.y1;
    inputY2.value = ejercicioBase.datos.y2;
    inputDt.value = ejercicioBase.datos.deltaT;
    inputG.value = ejercicioBase.datos.g;
    errorEl.hidden = true;
    output.hidden = true;
  }

  cargarValoresBase();
  resetBtn.addEventListener("click", cargarValoresBase);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const y1 = parseFloat(inputY1.value);
    const y2 = parseFloat(inputY2.value);
    const deltaT = parseFloat(inputDt.value);
    const g = parseFloat(inputG.value);

    try {
      const resultado = resolverCaidaLibre(y1, y2, deltaT, g);
      stepsEl.innerHTML = construirPasos({ y1, y2, deltaT, g }, resultado)
        .map((paso) => `<li>${paso}</li>`)
        .join("");
      resultEl.textContent = fmt(resultado.h, 2);
      output.hidden = false;
      errorEl.hidden = true;
    } catch (err) {
      errorEl.textContent = `⚠ ${err.message}`;
      errorEl.hidden = false;
      output.hidden = true;
    }
  });
}

/* ==========================================================================
   Carga de datos (fetch con respaldo embebido)
   ========================================================================== */
async function cargarDatos() {
  try {
    const res = await fetch("assets/data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("respuesta no válida");
    return await res.json();
  } catch (err) {
    console.warn("No se pudo cargar assets/data.json (probablemente por abrir el archivo con file://). Usando datos embebidos.", err);
    return FALLBACK_DATA;
  }
}

/* ==========================================================================
   Init
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  splitKinetic();
  initReveal();

  const data = await cargarDatos();
  const ej = renderEjercicio(data);
  initCalculadora(ej);
});
