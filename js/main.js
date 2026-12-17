/* =====================================
   ARREGLOS PRINCIPALES
===================================== */

let nodos = [];
let conexiones = [];

// Mejor ruta calculada (se resalta en la gráfica)
let rutaActual = [];


/* =====================================
   ELEMENTOS DEL HTML
===================================== */

const nombreCiudad = document.getElementById("nombreCiudad");

const puntoA = document.getElementById("puntoA");
const puntoB = document.getElementById("puntoB");
const distancia = document.getElementById("distancia");

const origen = document.getElementById("origen");
const destino = document.getElementById("destino");

const listaConexiones = document.getElementById("listaConexiones");

const rutaDirecta = document.getElementById("rutaDirecta");
const mejorRuta = document.getElementById("mejorRuta");
const distanciaTotal = document.getElementById("distanciaTotal");
const graficaRuta = document.getElementById("graficaRuta");
const recomendacion = document.getElementById("recomendacion");


/* =====================================
   UTILIDAD: AVISO DESPUÉS DE REPINTAR
   (alert() bloquea la pantalla, por eso se
   espera un instante para que el campo ya
   se vea vacío cuando aparezca el mensaje)
===================================== */

function avisar(mensaje) {
    setTimeout(() => alert(mensaje), 50);
}


/* =====================================
   1. REGISTRAR CIUDADES
===================================== */

function registrarCiudad() {

    let nombre = nombreCiudad.value.trim();

    if (nombre === "") {
        alert("Ingrese el nombre de una ciudad.");
        return;
    }

    // Evitar ciudades repetidas
    let existe = nodos.some(
        ciudad => ciudad.toLowerCase() === nombre.toLowerCase()
    );

    if (existe) {
        alert("Esta ciudad ya está registrada.");
        return;
    }

    // Agregar ciudad al arreglo
    nodos.push(nombre);

    // Actualizar los selectores
    actualizarSelectores();

    // Redibujar el grafo con la nueva ciudad
    rutaActual = [];
    mostrarConexiones();

    // Borrar el campo automáticamente y dejarlo listo para otra ciudad
    nombreCiudad.value = "";
    nombreCiudad.focus();

    avisar("Ciudad registrada correctamente.");
}


/* =====================================
   2. ACTUALIZAR SELECTORES
===================================== */

function actualizarSelectores() {

    let selectores = [puntoA, puntoB, origen, destino];

    selectores.forEach(selector => {

        // Conservar la selección actual si sigue existiendo
        let seleccionado = selector.value;

        selector.innerHTML = '<option value="">Seleccione una ciudad</option>';

        nodos.forEach(ciudad => {

            let opcion = document.createElement("option");

            opcion.value = ciudad;
            opcion.textContent = ciudad;

            selector.appendChild(opcion);

        });

        selector.value = seleccionado;

    });

}


/* =====================================
   3. REGISTRAR CONEXIONES
===================================== */

function registrarConexion() {

    let ciudadA = puntoA.value;
    let ciudadB = puntoB.value;
    let km = Number(distancia.value);

    // Validar ciudades
    if (ciudadA === "" || ciudadB === "") {
        alert("Seleccione las dos ciudades.");
        return;
    }

    // Evitar conectar una ciudad consigo misma
    if (ciudadA === ciudadB) {
        alert("No puede conectar una ciudad consigo misma.");
        return;
    }

    // Validar distancia
    if (distancia.value.trim() === "" || !Number.isFinite(km) || km <= 0) {
        alert("Ingrese una distancia válida mayor que cero.");
        return;
    }

    // Comprobar si ya existe la conexión
    let existe = conexiones.some(conexion =>
        (conexion.origen === ciudadA && conexion.destino === ciudadB) ||
        (conexion.origen === ciudadB && conexion.destino === ciudadA)
    );

    if (existe) {
        alert("Esta conexión ya está registrada.");
        return;
    }

    // Guardar conexión
    conexiones.push({
        origen: ciudadA,
        destino: ciudadB,
        distancia: km
    });

    // Mostrar conexiones en el grafo y en la lista
    rutaActual = [];
    mostrarConexiones();

    // Limpiar campos
    puntoA.value = "";
    puntoB.value = "";
    distancia.value = "";

    avisar("Conexión registrada correctamente.");
}


/* =====================================
   4. MOSTRAR CONEXIONES REGISTRADAS
===================================== */

// Dibuja todo el grafo (nodos y conexiones) dentro de "Gráfica de ruta"
// y debajo la lista de conexiones registradas. Así se cumple el punto 4
// sin agregar nada nuevo al HTML del mockup.
function mostrarConexiones() {

    graficaRuta.innerHTML = "";

    if (nodos.length === 0) {
        graficaRuta.textContent = "Registre ciudades y conexiones para ver el grafo.";
        return;
    }

    // ---------- Dibujo del grafo (SVG) ----------
    const NS = "http://www.w3.org/2000/svg";

    function crear(nombre, atributos, texto) {
        let el = document.createElementNS(NS, nombre);
        for (let clave in atributos) {
            el.setAttribute(clave, atributos[clave]);
        }
        if (texto !== undefined) {
            el.textContent = texto;
        }
        return el;
    }

    // ¿La conexión a-b forma parte de la mejor ruta?
    function enRuta(a, b) {
        for (let i = 0; i < rutaActual.length - 1; i++) {
            let p = rutaActual[i];
            let q = rutaActual[i + 1];
            if ((p === a && q === b) || (p === b && q === a)) {
                return true;
            }
        }
        return false;
    }

    const cx = 240, cy = 160, rx = 145, ry = 95, radio = 18;

    let svg = crear("svg", { viewBox: "0 0 480 320" });

    // Posiciones de los nodos repartidos en una elipse
    let pos = {};
    nodos.forEach((ciudad, i) => {
        let angulo = -Math.PI / 2 + (2 * Math.PI * i) / nodos.length;
        pos[ciudad] = {
            x: cx + rx * Math.cos(angulo),
            y: cy + ry * Math.sin(angulo)
        };
    });

    // Líneas de las conexiones
    conexiones.forEach(c => {
        let resaltada = enRuta(c.origen, c.destino);
        svg.appendChild(crear("line", {
            x1: pos[c.origen].x, y1: pos[c.origen].y,
            x2: pos[c.destino].x, y2: pos[c.destino].y,
            stroke: resaltada ? "#22C55E" : "#64748B",
            "stroke-width": resaltada ? 5 : 2,
            "stroke-linecap": "round"
        }));
    });

    // Distancias sobre cada línea
    conexiones.forEach(c => {
        let resaltada = enRuta(c.origen, c.destino);
        svg.appendChild(crear("text", {
            x: (pos[c.origen].x + pos[c.destino].x) / 2,
            y: (pos[c.origen].y + pos[c.destino].y) / 2 + 5,
            "text-anchor": "middle",
            "font-size": 13,
            "font-weight": "bold",
            fill: resaltada ? "#86EFAC" : "#F1F5F9",
            stroke: "#000000",
            "stroke-width": 4,
            "paint-order": "stroke"
        }, c.distancia + " km"));
    });

    // Nodos (círculo con la inicial) y nombre de la ciudad
    nodos.forEach(ciudad => {
        let p = pos[ciudad];
        let activo = rutaActual.includes(ciudad);

        svg.appendChild(crear("circle", {
            cx: p.x, cy: p.y, r: radio,
            fill: activo ? "#86EFAC" : "#BFDBFE",
            stroke: "#FFFFFF",
            "stroke-width": 2
        }));

        svg.appendChild(crear("text", {
            x: p.x, y: p.y + 5,
            "text-anchor": "middle",
            "font-size": 16,
            "font-weight": "bold",
            fill: "#0F172A"
        }, ciudad.charAt(0).toUpperCase()));

        // Nombre fuera del círculo, hacia afuera del grafo
        let dx = p.x - cx;
        let etiqueta = { "font-size": 14, fill: "#F1F5F9" };

        if (Math.abs(dx) < 20) {
            etiqueta.x = p.x;
            etiqueta.y = p.y < cy ? p.y - radio - 8 : p.y + radio + 18;
            etiqueta["text-anchor"] = "middle";
        } else {
            etiqueta.x = dx > 0 ? p.x + radio + 6 : p.x - radio - 6;
            etiqueta.y = p.y + 5;
            etiqueta["text-anchor"] = dx > 0 ? "start" : "end";
        }

        // Si el nombre es una sola letra, ya se ve dentro del círculo
        if (ciudad.length > 1) {
            svg.appendChild(crear("text", etiqueta, ciudad));
        }
    });

    graficaRuta.appendChild(svg);

    // ---------- Lista de conexiones registradas ----------
    let lista = document.createElement("div");
    lista.className = "lista-conexiones";

    let titulo = document.createElement("h3");
    titulo.textContent = "Conexiones registradas";
    lista.appendChild(titulo);

    if (conexiones.length === 0) {

        let mensaje = document.createElement("p");
        mensaje.textContent = "No hay conexiones registradas.";
        lista.appendChild(mensaje);

    } else {

        conexiones.forEach((conexion, indice) => {

            let elemento = document.createElement("p");

            elemento.textContent =
                (indice + 1) + ". " +
                conexion.origen + " ↔ " +
                conexion.destino + " | " +
                conexion.distancia + " km";

            lista.appendChild(elemento);

        });

    }

    graficaRuta.appendChild(lista);

}


/* =====================================
   5. BUSCAR CONEXIÓN DIRECTA
===================================== */

function buscarConexionDirecta(ciudadA, ciudadB) {

    return conexiones.find(conexion =>
        (conexion.origen === ciudadA && conexion.destino === ciudadB) ||
        (conexion.origen === ciudadB && conexion.destino === ciudadA)
    );

}


/* =====================================
   5.1 BUSCAR TODAS LAS RUTAS POSIBLES
   (recorre el grafo sin repetir ciudades,
   con cualquier cantidad de nodos intermedios)
===================================== */

function buscarTodasLasRutas(inicio, fin) {

    let rutas = [];

    function explorar(actual, recorrido, total) {

        if (actual === fin) {
            rutas.push({
                recorrido: [...recorrido],
                distancia: total
            });
            return;
        }

        conexiones.forEach(conexion => {

            let siguiente = null;

            if (conexion.origen === actual) {
                siguiente = conexion.destino;
            } else if (conexion.destino === actual) {
                siguiente = conexion.origen;
            }

            if (siguiente !== null && !recorrido.includes(siguiente)) {
                recorrido.push(siguiente);
                explorar(siguiente, recorrido, total + conexion.distancia);
                recorrido.pop();
            }

        });

    }

    explorar(inicio, [inicio], 0);

    return rutas;
}


/* =====================================
   6. CALCULAR RUTAS
===================================== */

function calcularRuta() {

    let ciudadOrigen = origen.value;
    let ciudadDestino = destino.value;

    // Validar selección
    if (ciudadOrigen === "" || ciudadDestino === "") {
        alert("Seleccione el punto de partida y el destino.");
        return;
    }

    if (ciudadOrigen === ciudadDestino) {
        alert("El origen y el destino deben ser diferentes.");
        return;
    }

    // Buscar conexión directa
    let directa = buscarConexionDirecta(
        ciudadOrigen,
        ciudadDestino
    );

    // Todas las rutas posibles (directa, con 1 intermedio, con varios...)
    let rutas = buscarTodasLasRutas(ciudadOrigen, ciudadDestino);

    // Si existe conexión directa
    if (directa !== undefined) {

        rutaDirecta.textContent =
            "Existe una conexión directa de " +
            directa.distancia + " km.";

    } else {

        rutaDirecta.textContent =
            "No existe una conexión directa.";
    }


    // Mostrar resultados
    mostrarResultados(rutas);

}


/* =====================================
   7. MOSTRAR RESULTADOS
===================================== */

function mostrarResultados(rutas) {

    mejorRuta.innerHTML = "";

    if (rutas.length === 0) {

        mejorRuta.textContent =
            "No se encontraron rutas disponibles.";

        distanciaTotal.textContent =
            "Distancia total: No disponible.";

        recomendacion.textContent =
            "No existe una conexión entre las ciudades seleccionadas.";

        // Sin ruta: se muestra el grafo sin resaltar nada
        rutaActual = [];
        mostrarConexiones();

        return;
    }

    // Ordenar rutas de menor a mayor distancia
    rutas.sort((a, b) => a.distancia - b.distancia);

    // La primera ruta será la de menor distancia
    let mejor = rutas[0];

    // Mostrar todas las rutas encontradas
    rutas.forEach((ruta, indice) => {

        let elemento = document.createElement("div");

        elemento.textContent =
            "Ruta " + (indice + 1) + ": " +
            ruta.recorrido.join(" → ") +
            " | " + ruta.distancia + " km" +
            (indice === 0 ? " (MEJOR RUTA)" : "");

        mejorRuta.appendChild(elemento);

    });

    // Mostrar distancia de la mejor ruta
    distanciaTotal.textContent =
        "Distancia de la mejor ruta: " +
        mejor.distancia + " km";

    // Dibujar el grafo resaltando la mejor ruta
    rutaActual = mejor.recorrido;
    mostrarConexiones();

    // Mostrar recomendación
    recomendacion.textContent =
        "Se recomienda la ruta: " +
        mejor.recorrido.join(" → ") +
        ", con una distancia de " +
        mejor.distancia + " km.";

}


/* =====================================
   8. CONECTAR BOTONES
   (se usa nth-of-type porque dentro de <main>
   los <section> ya no son los primeros hijos:
   antes van el <h2> y el <p> del slogan)
===================================== */

document.querySelector("section:nth-of-type(1) button")
    .addEventListener("click", registrarCiudad);

document.querySelector("section:nth-of-type(2) button")
    .addEventListener("click", registrarConexion);

document.querySelector("section:nth-of-type(3) button")
    .addEventListener("click", calcularRuta);

// Permitir registrar la ciudad con Enter
nombreCiudad.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        evento.preventDefault();
        registrarCiudad();
    }
});


/* =====================================
   INICIALIZAR APLICACIÓN
===================================== */

mostrarConexiones();