const RANGO_MINIMO_ESCALA = -500;
const RANGO_MAXIMO_ESCALA = 500;

const vehiculo    = document.getElementById("vehiculo");
const carretera   = document.getElementById("carretera");

const tiempoTexto   = document.getElementById("tiempo");
const velocidadTexto = document.getElementById("velocidadVehiculo");

const posicionInicial  = document.getElementById("posicionInicial");
const velocidadInicial = document.getElementById("velocidadInicial");
const aceleracion      = document.getElementById("aceleracion");

const valorPosicion    = document.getElementById("valorPosicion");
const valorVelocidad   = document.getElementById("valorVelocidad");
const valorAceleracion = document.getElementById("valorAceleracion");

const btnIniciar  = document.getElementById("btnIniciar");
const btnPausar   = document.getElementById("btnPausar");
const btnReiniciar = document.getElementById("btnReiniciar");

const btnGraficas      = document.getElementById("btnGraficas");
const pantallaGraficas = document.getElementById("pantallaGraficas");
const btnCerrarGraficas = document.getElementById("btnCerrarGraficas");

let tiempo    = 0;
let intervalo = null;
let simulando = false;
let pausado   = false;

let graficaPosicion   = null;
let graficaVelocidad  = null;
let graficaAceleracion = null;

/* ── Utilidades ─────────────────────────────── */

function limitarValor(valor, minimo, maximo) {
    const numero = Number(valor);
    if (Number.isNaN(numero)) return minimo;
    return Math.min(Math.max(numero, minimo), maximo);
}

function obtenerPixelesPorMetro() {
    const ancho = carretera.clientWidth || 1000;
    return ancho / (RANGO_MAXIMO_ESCALA - RANGO_MINIMO_ESCALA);
}

function moverVehiculo(elemento, posicionMetros) {
    const limitada = limitarValor(posicionMetros, RANGO_MINIMO_ESCALA, RANGO_MAXIMO_ESCALA);
    const px = limitada * obtenerPixelesPorMetro();
    elemento.style.transform = `translateX(calc(-50% + ${px}px))`;
}

/* ── Controles numéricos ────────────────────── */

function actualizarValores() {
    valorPosicion.value    = posicionInicial.value;
    valorVelocidad.value   = velocidadInicial.value;
    valorAceleracion.value = aceleracion.value;
}

function sincronizarControl(slider, input, callback) {
    slider.addEventListener("input", () => {
        input.value = slider.value;
        if (callback) callback();
    });

    input.addEventListener("input", () => {
        if (input.value === "" || input.value === "-" || input.value === "+") return;
        const v = limitarValor(input.value, Number(slider.min), Number(slider.max));
        input.value = v;
        slider.value = v;
        if (callback) callback();
    });

    input.addEventListener("blur", () => {
        const v = limitarValor(input.value, Number(slider.min), Number(slider.max));
        input.value = v;
        slider.value = v;
        if (callback) callback();
    });
}

function prepararControlesNumericos() {
    sincronizarControl(posicionInicial,  valorPosicion,    reiniciarPosicionVisualSiNoSimula);
    sincronizarControl(velocidadInicial, valorVelocidad);
    sincronizarControl(aceleracion,      valorAceleracion);
}

/* ── Escala ─────────────────────────────────── */

function crearEscalaDetallada() {
    const lineaEscala = document.getElementById("lineaEscala");
    if (!lineaEscala) return;

    lineaEscala.innerHTML = "";

    for (let valor = -500; valor <= 500; valor += 50) {
        const marca    = document.createElement("span");
        const posicion = ((valor + 500) / 1000) * 100;

        marca.classList.add("marca-escala");
        marca.style.left = `${posicion}%`;

        if (valor % 100 === 0) {
            marca.classList.add("mayor");
            marca.textContent = `${valor} m`;
        } else {
            marca.classList.add("etiqueta-menor");
            marca.textContent = `${valor}`;
        }

        if (valor === 0) {
            marca.classList.add("cero");
            marca.textContent = "0 m";
        }

        lineaEscala.appendChild(marca);
    }
}

/* ── Posición visual ────────────────────────── */

function reiniciarPosicionVisualSiNoSimula() {
    if (simulando) return;
    moverVehiculo(vehiculo, Number(posicionInicial.value));
}

/* ── Simulación ─────────────────────────────── */

function finalizarSimulacionPorLimite() {
    clearInterval(intervalo);
    simulando = false;
    pausado   = false;
    btnPausar.textContent = "Pausar";
    setTimeout(() => abrirGraficas(), 400);
}

function verificarLimite(posicion) {
    if (posicion <= RANGO_MINIMO_ESCALA || posicion >= RANGO_MAXIMO_ESCALA) {
        finalizarSimulacionPorLimite();
        return true;
    }
    return false;
}

function calcularMovimiento() {
    const x0 = Number(posicionInicial.value);
    const v0 = Number(velocidadInicial.value);
    const a  = Number(aceleracion.value);

    tiempo += 0.05;

    const posicion  = x0 + (v0 * tiempo) + (0.5 * a * tiempo * tiempo);
    const velocidad = v0 + (a * tiempo);

    moverVehiculo(vehiculo, posicion);
    tiempoTexto.textContent    = tiempo.toFixed(2);
    velocidadTexto.textContent = `${velocidad.toFixed(2)} m/s`;

    if (verificarLimite(posicion)) {
        moverVehiculo(vehiculo,
            posicion < RANGO_MINIMO_ESCALA ? RANGO_MINIMO_ESCALA : RANGO_MAXIMO_ESCALA
        );
    }
}

function iniciarSimulacion() {
    if (simulando && !pausado) return;
    simulando = true;
    pausado   = false;
    btnPausar.textContent = "Pausar";
    clearInterval(intervalo);
    intervalo = setInterval(calcularMovimiento, 50);
}

function pausarSimulacion() {
    if (!simulando) return;
    if (!pausado) {
        clearInterval(intervalo);
        pausado = true;
        btnPausar.textContent = "Continuar";
    } else {
        pausado = false;
        btnPausar.textContent = "Pausar";
        clearInterval(intervalo);
        intervalo = setInterval(calcularMovimiento, 50);
    }
}

function reiniciarSimulacion() {
    clearInterval(intervalo);
    tiempo    = 0;
    simulando = false;
    pausado   = false;

    tiempoTexto.textContent    = "0.00";
    velocidadTexto.textContent = "0 m/s";
    btnPausar.textContent      = "Pausar";

    posicionInicial.value  = 0;
    velocidadInicial.value = 0;
    aceleracion.value      = 0;

    actualizarValores();
    moverVehiculo(vehiculo, 0);
}

/* ── Gráficas ───────────────────────────────── */

function abrirGraficas() {
    pantallaGraficas.classList.add("activa");
    setTimeout(() => crearGraficas(), 50);
}

function cerrarGraficas() {
    pantallaGraficas.classList.remove("activa");
}

function generarDatosGraficas() {
    const x0 = Number(posicionInicial.value);
    const v0 = Number(velocidadInicial.value);
    const a  = Number(aceleracion.value);

    const tiempos       = [];
    const posiciones    = [];
    const velocidades   = [];
    const aceleraciones = [];

    for (let t = 0; t <= 10; t += 0.5) {
        tiempos.push(t.toFixed(1));
        posiciones.push(Number((x0 + v0 * t + 0.5 * a * t * t).toFixed(2)));
        velocidades.push(Number((v0 + a * t).toFixed(2)));
        aceleraciones.push(Number(a.toFixed(2)));
    }

    return { tiempos, posiciones, velocidades, aceleraciones };
}

function destruirGraficasAnteriores() {
    if (graficaPosicion)   { graficaPosicion.destroy();   graficaPosicion   = null; }
    if (graficaVelocidad)  { graficaVelocidad.destroy();  graficaVelocidad  = null; }
    if (graficaAceleracion){ graficaAceleracion.destroy(); graficaAceleracion = null; }
}

function crearDataset(label, data, color) {
    return {
        label,
        data,
        borderColor: color,
        backgroundColor: color.replace("1)", "0.18)"),
        pointBackgroundColor: color,
        pointBorderColor: "#ffffff",
        pointRadius: 4,
        tension: 0.35,
        fill: true
    };
}

function crearOpciones(tituloY) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
            legend: { labels: { color: "#ffffff", font: { weight: "bold" } } },
            tooltip: {
                backgroundColor: "rgba(15,23,42,0.95)",
                titleColor: "#ffffff",
                bodyColor: "#e0f2fe",
                borderColor: "rgba(125,211,252,0.4)",
                borderWidth: 1
            }
        },
        scales: {
            x: {
                title: { display: true, text: "Tiempo (s)", color: "#cbd5e1" },
                ticks: { color: "#cbd5e1" },
                grid:  { color: "rgba(255,255,255,0.08)" }
            },
            y: {
                title: { display: true, text: tituloY, color: "#cbd5e1" },
                ticks: { color: "#cbd5e1" },
                grid:  { color: "rgba(255,255,255,0.08)" }
            }
        }
    };
}

function crearGraficas() {
    if (typeof Chart === "undefined") { console.error("Chart.js no cargado."); return; }

    destruirGraficasAnteriores();

    const datos = generarDatosGraficas();

    graficaPosicion = new Chart(document.getElementById("graficaPosicion"), {
        type: "line",
        data: { labels: datos.tiempos, datasets: [crearDataset("Posición (m)", datos.posiciones, "rgba(56,189,248,1)")] },
        options: crearOpciones("Posición (m)")
    });

    graficaVelocidad = new Chart(document.getElementById("graficaVelocidad"), {
        type: "line",
        data: { labels: datos.tiempos, datasets: [crearDataset("Velocidad (m/s)", datos.velocidades, "rgba(34,197,94,1)")] },
        options: crearOpciones("Velocidad (m/s)")
    });

    graficaAceleracion = new Chart(document.getElementById("graficaAceleracion"), {
        type: "line",
        data: { labels: datos.tiempos, datasets: [crearDataset("Aceleración (m/s²)", datos.aceleraciones, "rgba(245,158,11,1)")] },
        options: crearOpciones("Aceleración (m/s²)")
    });
}

/* ── Eventos ────────────────────────────────── */

function inicializarEventos() {
    btnIniciar.addEventListener("click", iniciarSimulacion);
    btnPausar.addEventListener("click", pausarSimulacion);
    btnReiniciar.addEventListener("click", reiniciarSimulacion);

    btnGraficas.addEventListener("click", abrirGraficas);
    btnCerrarGraficas.addEventListener("click", cerrarGraficas);

    pantallaGraficas.addEventListener("click", (e) => {
        if (e.target === pantallaGraficas) cerrarGraficas();
    });

    window.addEventListener("resize", reiniciarPosicionVisualSiNoSimula);
}

/* ── Init ───────────────────────────────────── */

function inicializarSimulador() {
    crearEscalaDetallada();
    prepararControlesNumericos();
    inicializarEventos();
    actualizarValores();
    moverVehiculo(vehiculo, 0);
}

inicializarSimulador();