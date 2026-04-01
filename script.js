const MODELOS = {
  TC: [
    {
      id: "TC_LIVIANO",
      nombre: "TC Liviano",
      tipoBase: "Refuerzos / Adecuaciones",
      rangoMin: 20,
      densidad: 30,
      rangoMax: 35,
      costoKg: 9039.97,
      costoM2: 273846.61,
      margenObjetivo: 30.63,
      margenMinimo: 26,
      riesgo: "ALTO",
      reglaComercial: "Solo si hay claridad total del alcance",
      fuenteCosto: "Base historica calibrada"
    },
    {
      id: "TC_ESTRUCTURAL",
      nombre: "TC Estructural",
      tipoBase: "Bodegas / Edificios",
      rangoMin: 40,
      densidad: 55,
      rangoMax: 65,
      costoKg: 12500,
      costoM2: 172632.6,
      margenObjetivo: 15.56,
      margenMinimo: 12,
      riesgo: "BAJO",
      reglaComercial: "Modelo principal del core negocio",
      fuenteCosto: "Base historica calibrada"
    },
    {
      id: "TC_COMPLEJO",
      nombre: "TC Complejo",
      tipoBase: "Industrial especial",
      rangoMin: 60,
      densidad: 75,
      rangoMax: 90,
      costoKg: 3618.77,
      costoM2: 254240.78,
      margenObjetivo: 18.67,
      margenMinimo: 15.56,
      riesgo: "ALTO",
      reglaComercial: "Solo con validacion de PM + Ingenieria",
      fuenteCosto: "Calibracion proxy desde historico TC Estructural"
    }
  ],
  MO: [
    {
      id: "MO_LIVIANO",
      nombre: "MO Liviano",
      tipoBase: "Cubiertas / Intervenciones",
      rangoMin: 20,
      densidad: 35,
      rangoMax: 45,
      costoKg: 1206.26,
      costoM2: 39548.57,
      margenObjetivo: 11.2,
      margenMinimo: 7.47,
      riesgo: "MEDIO",
      reglaComercial: "No tomar si hay alta incertidumbre",
      fuenteCosto: "Calibracion proxy desde historico TC Estructural"
    },
    {
      id: "MO_PESADO",
      nombre: "MO Pesado",
      tipoBase: "Bodegas / Industrial",
      rangoMin: 45,
      densidad: 52,
      rangoMax: 60,
      costoKg: 1474.31,
      costoM2: 71815.17,
      margenObjetivo: 13.69,
      margenMinimo: 11.2,
      riesgo: "MEDIO",
      reglaComercial: "Competir por eficiencia operativa",
      fuenteCosto: "Calibracion proxy desde historico TC Estructural"
    }
  ]
};

function actualizarTiposBase() {
  aplicarClasificacionAsistida();
}

function irPaso(paso) {
  for (let index = 1; index <= 3; index += 1) {
    const pantalla = document.getElementById(`pantalla${index}`);
    const indicador = document.getElementById(`stepIndicator${index}`);

    if (pantalla) {
      pantalla.classList.toggle("is-active", index === paso);
    }

    if (indicador) {
      indicador.classList.toggle("is-active", index === paso);
    }
  }
}

function obtenerModeloSeleccionado() {
  const tipo = document.getElementById("tipo").value;
  const modeloId = document.getElementById("recomendacionModelo").dataset.modeloId;
  return {
    tipo,
    modelo: MODELOS[tipo].find((item) => item.id === modeloId)
  };
}

function actualizarClasificacionAsistida() {
  const tipo = document.getElementById("tipo").value;
  const naturalezaSelect = document.getElementById("naturalezaProyecto");
  const pesoSelect = document.getElementById("pesoAlcance");

  if (tipo === "MO") {
    naturalezaSelect.innerHTML = `
      <option value="cubiertas">Cubiertas / Intervenciones</option>
      <option value="bodega" selected>Bodegas / Industrial</option>
    `;
    pesoSelect.innerHTML = `
      <option value="liviano" selected>Solucion puntual</option>
      <option value="pesado">Proyecto estandar</option>
    `;
  } else {
    naturalezaSelect.innerHTML = `
      <option value="refuerzo">Refuerzo / Adecuacion</option>
      <option value="bodega" selected>Bodega / Edificio</option>
      <option value="industrial">Industrial especial</option>
    `;
    pesoSelect.innerHTML = `
      <option value="liviano">Solucion puntual</option>
      <option value="estructural" selected>Proyecto estandar</option>
      <option value="complejo">Proyecto especial</option>
    `;
  }

  aplicarClasificacionAsistida();
}

function aplicarClasificacionAsistida() {
  const tipo = document.getElementById("tipo").value;
  const naturaleza = document.getElementById("naturalezaProyecto").value;
  const peso = document.getElementById("pesoAlcance").value;
  let recomendadoId = "";

  if (tipo === "TC") {
    if (peso === "liviano") {
      recomendadoId = "TC_LIVIANO";
    } else if (peso === "complejo") {
      recomendadoId = "TC_COMPLEJO";
    } else if (naturaleza === "industrial") {
      recomendadoId = "TC_COMPLEJO";
    } else if (naturaleza === "bodega" || peso === "estructural") {
      recomendadoId = "TC_ESTRUCTURAL";
    } else {
      recomendadoId = "TC_LIVIANO";
    }
  } else if (naturaleza === "bodega" || peso === "pesado") {
    recomendadoId = "MO_PESADO";
  } else {
    recomendadoId = "MO_LIVIANO";
  }

  const recommendation = document.getElementById("recomendacionModelo");
  recommendation.dataset.modeloId = recomendadoId;
  const modelo = MODELOS[tipo].find((item) => item.id === recomendadoId);
  recommendation.innerHTML = `
    <strong>Modelo recomendado:</strong> ${modelo.nombre}<br>
    <span>${modelo.tipoBase}</span><br>
    <span>${modelo.rangoMin} - ${modelo.rangoMax} kg/m2 | $${Math.round(modelo.costoM2).toLocaleString()} / m2 | riesgo ${modelo.riesgo.toLowerCase()}</span>
  `;
}

function calcularCotizacion() {
  const empresa = document.getElementById("clienteEmpresa").value.trim() || "Prueba interna";
  const proyecto = document.getElementById("proyectoNombre").value.trim();
  const m2 = Number(document.getElementById("m2").value);
  const complejidad = Number(document.getElementById("complejidad").value);
  const reservaTecnica = Number(document.getElementById("reservaTecnica").value) / 100;
  const riesgoCliente = document.getElementById("clienteRiesgo").value;
  const { tipo, modelo } = obtenerModeloSeleccionado();

  if (!proyecto || m2 <= 0 || !modelo) {
    alert("Completa los datos del proyecto");
    irPaso(2);
    return;
  }

  const factorRiesgoCliente = riesgoCliente === "ALTO" ? 1.04 : riesgoCliente === "MEDIO" ? 1.02 : 1;
  const kgEstimados = modelo.densidad * m2;
  const costoBaseM2 = modelo.costoM2;
  const costoBaseTotal = costoBaseM2 * m2;
  const costoAjustadoTotal = costoBaseTotal * complejidad * factorRiesgoCliente;
  const costoProtegidoTotal = costoAjustadoTotal * (1 + reservaTecnica);
  const precioMinimoTotal = costoProtegidoTotal / (1 - modelo.margenMinimo / 100);
  const precioObjetivoTotal = costoProtegidoTotal / (1 - modelo.margenObjetivo / 100);
  const precioMinimoM2 = precioMinimoTotal / m2;
  const precioObjetivoM2 = precioObjetivoTotal / m2;

  document.getElementById("resultado").innerHTML = `
    <article class="result-card">
      <h3>Resumen Comercial</h3>
      <div class="metric"><span>Cliente</span><strong>${empresa}</strong></div>
      <div class="metric"><span>Proyecto</span><strong>${proyecto}</strong></div>
      <div class="metric"><span>Ciudad</span><strong>${document.getElementById("clienteCiudad").value || "Sin definir"}</strong></div>
      <div class="metric"><span>Contacto</span><strong>${document.getElementById("clienteContacto").value || "Sin definir"}</strong></div>
      <div class="metric"><span>Linea</span><strong>${tipo}</strong></div>
      <div class="metric"><span>Modelo estandar</span><strong>${modelo.nombre}</strong></div>
      <div class="metric"><span>Tipo base</span><strong>${modelo.tipoBase}</strong></div>
      <div class="metric"><span>Area cotizada</span><strong>${m2.toLocaleString()} m2</strong></div>
      <div class="metric"><span>Riesgo del modelo</span><strong><span class="risk-pill ${claseRiesgo(modelo.riesgo)}">${capitalizar(modelo.riesgo)}</span></strong></div>
    </article>
    <article class="result-card price-highlight">
      <h3>Precio Recomendado</h3>
      <p class="price-big">$${Math.round(precioObjetivoTotal).toLocaleString()}</p>
      <p class="price-sub">$${Math.round(precioObjetivoM2).toLocaleString()} / m2</p>
      <div class="metric"><span>Precio minimo total</span><strong>$${Math.round(precioMinimoTotal).toLocaleString()}</strong></div>
      <div class="metric"><span>Precio minimo por m2</span><strong>$${Math.round(precioMinimoM2).toLocaleString()}</strong></div>
      <div class="metric"><span>Margen objetivo</span><strong>${modelo.margenObjetivo}%</strong></div>
      <div class="metric"><span>Margen minimo</span><strong>${modelo.margenMinimo}%</strong></div>
    </article>
    <article class="result-card">
      <h3>Base Del Costeo</h3>
      <div class="metric"><span>Costo base por m2</span><strong>$${Math.round(costoBaseM2).toLocaleString()}</strong></div>
      <div class="metric"><span>Fuente base</span><strong>${modelo.fuenteCosto || "Modelo estandar"}</strong></div>
      <div class="metric"><span>Costo base total</span><strong>$${Math.round(costoBaseTotal).toLocaleString()}</strong></div>
      <div class="metric"><span>Factor complejidad</span><strong>x${complejidad.toFixed(2)}</strong></div>
      <div class="metric"><span>Factor riesgo cliente</span><strong>x${factorRiesgoCliente.toFixed(2)}</strong></div>
      <div class="metric"><span>Reserva tecnica</span><strong>${(reservaTecnica * 100).toFixed(1)}%</strong></div>
      <div class="metric"><span>Costo protegido total</span><strong>$${Math.round(costoProtegidoTotal).toLocaleString()}</strong></div>
    </article>
    <article class="result-card">
      <h3>Referencia Tecnica</h3>
      <div class="metric"><span>Rango referencial</span><strong>${modelo.rangoMin} - ${modelo.rangoMax} kg/m2</strong></div>
      <div class="metric"><span>Densidad promedio</span><strong>${modelo.densidad} kg/m2</strong></div>
      <div class="metric"><span>Kg estimados</span><strong>${Math.round(kgEstimados).toLocaleString()} kg</strong></div>
      <div class="metric"><span>Costo kg prom</span><strong>$${modelo.costoKg.toLocaleString()}</strong></div>
      <div class="metric"><span>Regla comercial</span><strong>${modelo.reglaComercial}</strong></div>
    </article>
  `;

  irPaso(3);
}

function reiniciarFormulario() {
  document.getElementById("clienteEmpresa").value = "";
  document.getElementById("clienteNit").value = "";
  document.getElementById("clienteCiudad").value = "";
  document.getElementById("clienteRiesgo").value = "BAJO";
  document.getElementById("clienteContacto").value = "";
  document.getElementById("clienteTelefono").value = "";
  document.getElementById("proyectoNombre").value = "";
  document.getElementById("m2").value = "";
  document.getElementById("tipo").value = "TC";
  document.getElementById("complejidad").value = "1";
  document.getElementById("reservaTecnica").value = "0";
  actualizarTiposBase();
  actualizarClasificacionAsistida();
  document.getElementById("resultado").innerHTML = "";
  irPaso(2);
}

function claseRiesgo(riesgo) {
  if (riesgo === "BAJO") {
    return "riesgo-bajo";
  }

  if (riesgo === "MEDIO") {
    return "riesgo-medio";
  }

  return "riesgo-alto";
}

function capitalizar(valor) {
  return valor.charAt(0) + valor.slice(1).toLowerCase();
}

actualizarTiposBase();
actualizarClasificacionAsistida();
irPaso(2);
