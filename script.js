const MODELOS = {
  TC: [
    {
      id: "TC_LIVIANO",
      nombreInterno: "TC Liviano",
      etiquetaCliente: "Solucion puntual",
      tipoBase: "Refuerzos / Adecuaciones",
      rangoMin: 20,
      densidad: 30,
      rangoMax: 35,
      costoKg: 9039.97,
      costoM2: 273846.61,
      margenObjetivo: 30.63,
      margenMinimo: 26,
      riesgo: "ALTO"
    },
    {
      id: "TC_ESTRUCTURAL",
      nombreInterno: "TC Estructural",
      etiquetaCliente: "Proyecto estandar",
      tipoBase: "Bodegas / Edificios",
      rangoMin: 40,
      densidad: 55,
      rangoMax: 65,
      costoKg: 12500,
      costoM2: 172632.6,
      margenObjetivo: 15.56,
      margenMinimo: 12,
      riesgo: "BAJO"
    },
    {
      id: "TC_COMPLEJO",
      nombreInterno: "TC Complejo",
      etiquetaCliente: "Proyecto especial",
      tipoBase: "Industrial especial",
      rangoMin: 60,
      densidad: 75,
      rangoMax: 90,
      costoKg: 3618.77,
      costoM2: 254240.78,
      margenObjetivo: 18.67,
      margenMinimo: 15.56,
      riesgo: "ALTO"
    }
  ],
  MO: [
    {
      id: "MO_LIVIANO",
      nombreInterno: "MO Liviano",
      etiquetaCliente: "Solucion puntual",
      tipoBase: "Cubiertas / Intervenciones",
      rangoMin: 20,
      densidad: 35,
      rangoMax: 45,
      costoKg: 1206.26,
      costoM2: 39548.57,
      margenObjetivo: 11.2,
      margenMinimo: 7.47,
      riesgo: "MEDIO"
    },
    {
      id: "MO_PESADO",
      nombreInterno: "MO Pesado",
      etiquetaCliente: "Proyecto estandar",
      tipoBase: "Bodegas / Industrial",
      rangoMin: 45,
      densidad: 52,
      rangoMax: 60,
      costoKg: 1474.31,
      costoM2: 71815.17,
      margenObjetivo: 13.69,
      margenMinimo: 11.2,
      riesgo: "MEDIO"
    }
  ]
};

const VERSION_MODELO = "corecost-m2-v2.0.0";
const RESERVA_TECNICA_MIN = 2;
const RESERVA_TECNICA_MAX = 5;

const FACTORES = {
  complejidad: {
    BAJA: 1,
    MEDIA: 1.05,
    ALTA: 1.1
  },
  riesgoCliente: {
    BAJO: 1,
    MEDIO: 1.05,
    ALTO: 1.1
  },
  condicionProyecto: {
    NORMAL: 1,
    AJUSTADO: 1.03,
    CRITICO: 1.07
  },
  condicionNegociacion: {
    NORMAL: 0,
    COMPETIDO: -1.5,
    ESTRATEGICO: -3
  }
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

function resolverModeloInterno(tipoProyecto, tipoAlcance) {
  const proyectosMO = new Set(["CUBIERTA"]);
  const lineaInterna = proyectosMO.has(tipoProyecto) ? "MO" : "TC";
  let modeloId = "";

  if (lineaInterna === "TC") {
    if (tipoAlcance === "PUNTUAL" || tipoProyecto === "REFUERZO") {
      modeloId = "TC_LIVIANO";
    } else if (tipoAlcance === "ESPECIAL") {
      modeloId = "TC_COMPLEJO";
    } else {
      modeloId = "TC_ESTRUCTURAL";
    }
  } else if (tipoAlcance === "PUNTUAL") {
    modeloId = "MO_LIVIANO";
  } else {
    modeloId = "MO_PESADO";
  }

  return {
    lineaInterna,
    modelo: MODELOS[lineaInterna].find((item) => item.id === modeloId)
  };
}

function aplicarClasificacionAsistida() {
  const tipoProyecto = document.getElementById("tipoProyecto").value;
  const tipoAlcance = document.getElementById("tipoAlcance").value;
  const { lineaInterna, modelo } = resolverModeloInterno(tipoProyecto, tipoAlcance);
  const recommendation = document.getElementById("recomendacionModelo");

  recommendation.dataset.modeloId = modelo.id;
  recommendation.dataset.lineaInterna = lineaInterna;
  recommendation.innerHTML = `
    <strong>Perfil recomendado:</strong> ${modelo.etiquetaCliente}<br>
    <span>${etiquetaProyecto(tipoProyecto)} • ${etiquetaAlcance(tipoAlcance)}</span><br>
    <span>Costo referencial: $${Math.round(modelo.costoM2).toLocaleString()} / m2</span>
  `;
}

function calcularCotizacion() {
  const proyecto = document.getElementById("proyectoNombre").value.trim();
  const m2 = Number(document.getElementById("m2").value);
  const tipoProyecto = document.getElementById("tipoProyecto").value;
  const tipoAlcance = document.getElementById("tipoAlcance").value;
  const complejidadProyecto = document.getElementById("complejidadProyecto").value;
  const riesgoCliente = document.getElementById("riesgoCliente").value;
  const condicionProyecto = document.getElementById("condicionProyecto").value;
  const condicionNegociacion = document.getElementById("condicionNegociacion").value;
  const reservaTecnicaInput = Number(document.getElementById("reservaTecnica").value);
  const reservaTecnica = reservaTecnicaInput / 100;
  const { lineaInterna, modelo } = resolverModeloInterno(tipoProyecto, tipoAlcance);

  if (!proyecto || m2 <= 0 || !modelo) {
    alert("Completa el nombre del proyecto y el area para calcular.");
    irPaso(2);
    return;
  }

  if (reservaTecnicaInput < RESERVA_TECNICA_MIN || reservaTecnicaInput > RESERVA_TECNICA_MAX) {
    alert(`La reserva tecnica debe estar entre ${RESERVA_TECNICA_MIN}% y ${RESERVA_TECNICA_MAX}%`);
    document.getElementById("reservaTecnica").value = "3";
    irPaso(2);
    return;
  }

  const factorComplejidad = FACTORES.complejidad[complejidadProyecto];
  const factorRiesgoCliente = FACTORES.riesgoCliente[riesgoCliente];
  const factorCondicionProyecto = FACTORES.condicionProyecto[condicionProyecto];
  const factorEscalaProyecto = calcularFactorEscalaProyecto(m2);
  const ajusteMargenContexto = calcularAjusteMargenContexto({
    complejidadProyecto,
    riesgoCliente,
    condicionProyecto,
    riesgoModelo: modelo.riesgo
  });
  const ajusteNegociacion = FACTORES.condicionNegociacion[condicionNegociacion];

  const costoBaseTotal = modelo.costoM2 * m2;
  const costoAjustadoTotal = costoBaseTotal * factorComplejidad * factorRiesgoCliente * factorCondicionProyecto * factorEscalaProyecto;
  const costoProtegidoTotal = costoAjustadoTotal * (1 + reservaTecnica);
  const costoProtegidoM2 = costoProtegidoTotal / m2;

  const margenMinimoAjustado = Math.max(8, Math.min(modelo.margenMinimo + ajusteMargenContexto + ajusteNegociacion, 40));
  const margenObjetivoAjustado = Math.max(
    margenMinimoAjustado + 1.5,
    Math.min(modelo.margenObjetivo + ajusteMargenContexto + ajusteNegociacion, 50)
  );

  const precioMinimoTotal = costoProtegidoTotal / (1 - margenMinimoAjustado / 100);
  const precioObjetivoTotal = costoProtegidoTotal / (1 - margenObjetivoAjustado / 100);
  const precioObjetivoM2 = precioObjetivoTotal / m2;

  const nivelRiesgo = obtenerNivelRiesgo({
    complejidadProyecto,
    riesgoCliente,
    condicionProyecto,
    riesgoModelo: modelo.riesgo
  });

  document.getElementById("resultado").innerHTML = `
    <article class="result-card">
      <h3>Resumen De Oferta</h3>
      <div class="metric"><span>Proyecto</span><strong>${proyecto}</strong></div>
      <div class="metric"><span>Tipo de proyecto</span><strong>${etiquetaProyecto(tipoProyecto)}</strong></div>
      <div class="metric"><span>Tipo de alcance</span><strong>${etiquetaAlcance(tipoAlcance)}</strong></div>
      <div class="metric"><span>Area cotizada</span><strong>${m2.toLocaleString()} m2</strong></div>
      <div class="metric"><span>Reserva tecnica</span><strong>${reservaTecnicaInput.toFixed(1)}%</strong></div>
    </article>
    <article class="result-card price-highlight">
      <h3>Precio Recomendado</h3>
      <p class="price-big">$${Math.round(precioObjetivoTotal).toLocaleString()}</p>
      <p class="price-sub">$${Math.round(precioObjetivoM2).toLocaleString()} / m2</p>
      <div class="metric"><span>Costo estimado total</span><strong>$${Math.round(costoProtegidoTotal).toLocaleString()}</strong></div>
      <div class="metric"><span>Costo estimado por m2</span><strong>$${Math.round(costoProtegidoM2).toLocaleString()}</strong></div>
      <div class="metric"><span>Precio base de seguridad</span><strong>$${Math.round(precioMinimoTotal).toLocaleString()}</strong></div>
    </article>
    <article class="result-card">
      <h3>Margen Y Riesgo</h3>
      <div class="metric"><span>Margen recomendado</span><strong>${margenObjetivoAjustado.toFixed(2)}%</strong></div>
      <div class="metric"><span>Margen minimo negociable</span><strong>${margenMinimoAjustado.toFixed(2)}%</strong></div>
      <div class="metric"><span>Condicion de negociacion</span><strong>${etiquetaNegociacion(condicionNegociacion)}</strong></div>
      <div class="metric"><span>Nivel de riesgo</span><strong><span class="risk-pill ${claseRiesgo(nivelRiesgo)}">${capitalizar(nivelRiesgo)}</span></strong></div>
    </article>
    <article class="result-card">
      <h3>Mensaje Comercial</h3>
      <p class="price-sub">Esta oferta incluye protecciones para mantener alcance, plazo y calidad con un nivel de riesgo ${nivelRiesgo.toLowerCase()}.</p>
      <p class="price-sub">El sistema recomienda esta cotizacion con base en tipologia de proyecto, alcance y condiciones de negociacion.</p>
    </article>
  `;

  guardarTrazabilidad({
    versionModelo: VERSION_MODELO,
    fechaCalculo: new Date().toISOString(),
    proyecto,
    tipoProyecto,
    tipoAlcance,
    lineaInterna,
    modeloInternoId: modelo.id,
    areaM2: m2,
    reservaTecnicaPct: reservaTecnicaInput,
    ajustesComerciales: {
      complejidadProyecto,
      riesgoCliente,
      condicionProyecto,
      condicionNegociacion
    },
    valores: {
      costoEstimadoTotal: Math.round(costoProtegidoTotal),
      precioMinimoTotal: Math.round(precioMinimoTotal),
      precioObjetivoTotal: Math.round(precioObjetivoTotal)
    }
  });

  irPaso(3);
}

function reiniciarFormulario() {
  document.getElementById("proyectoNombre").value = "";
  document.getElementById("m2").value = "";
  document.getElementById("tipoProyecto").value = "BODEGA";
  document.getElementById("tipoAlcance").value = "ESTANDAR";
  document.getElementById("complejidadProyecto").value = "BAJA";
  document.getElementById("riesgoCliente").value = "BAJO";
  document.getElementById("condicionProyecto").value = "NORMAL";
  document.getElementById("condicionNegociacion").value = "NORMAL";
  document.getElementById("reservaTecnica").value = "3";
  document.getElementById("resultado").innerHTML = "";
  actualizarClasificacionAsistida();
  irPaso(2);
}

function etiquetaProyecto(tipoProyecto) {
  const etiquetas = {
    BODEGA: "Bodega",
    EDIFICIO: "Edificio",
    CASA: "Casa",
    CUBIERTA: "Cubierta",
    MEZZANINE: "Mezzanine",
    FACHADA: "Fachada",
    REFUERZO: "Refuerzo"
  };

  return etiquetas[tipoProyecto] || tipoProyecto;
}

function etiquetaAlcance(tipoAlcance) {
  const etiquetas = {
    PUNTUAL: "Trabajo puntual",
    ESTANDAR: "Proyecto estandar",
    ESPECIAL: "Proyecto especial"
  };

  return etiquetas[tipoAlcance] || tipoAlcance;
}

function etiquetaNegociacion(condicionNegociacion) {
  const etiquetas = {
    NORMAL: "Normal",
    COMPETIDO: "Competido",
    ESTRATEGICO: "Estrategico"
  };

  return etiquetas[condicionNegociacion] || condicionNegociacion;
}

function calcularFactorEscalaProyecto(m2) {
  if (m2 < 700) {
    return 1.06;
  }

  if (m2 < 2000) {
    return 1.03;
  }

  if (m2 > 12000) {
    return 0.98;
  }

  return 1;
}

function calcularAjusteMargenContexto(contexto) {
  let ajuste = 0;

  if (contexto.complejidadProyecto === "MEDIA") {
    ajuste += 1;
  } else if (contexto.complejidadProyecto === "ALTA") {
    ajuste += 2;
  }

  if (contexto.riesgoCliente === "MEDIO") {
    ajuste += 0.75;
  } else if (contexto.riesgoCliente === "ALTO") {
    ajuste += 1.5;
  }

  if (contexto.condicionProyecto === "AJUSTADO") {
    ajuste += 0.75;
  } else if (contexto.condicionProyecto === "CRITICO") {
    ajuste += 1.25;
  }

  if (contexto.riesgoModelo === "ALTO") {
    ajuste += 1;
  } else if (contexto.riesgoModelo === "MEDIO") {
    ajuste += 0.5;
  }

  return ajuste;
}

function obtenerNivelRiesgo(contexto) {
  let puntaje = 0;

  if (contexto.complejidadProyecto === "MEDIA") {
    puntaje += 1;
  } else if (contexto.complejidadProyecto === "ALTA") {
    puntaje += 2;
  }

  if (contexto.riesgoCliente === "MEDIO") {
    puntaje += 1;
  } else if (contexto.riesgoCliente === "ALTO") {
    puntaje += 2;
  }

  if (contexto.condicionProyecto === "AJUSTADO") {
    puntaje += 1;
  } else if (contexto.condicionProyecto === "CRITICO") {
    puntaje += 2;
  }

  if (contexto.riesgoModelo === "MEDIO") {
    puntaje += 1;
  } else if (contexto.riesgoModelo === "ALTO") {
    puntaje += 2;
  }

  if (puntaje >= 6) {
    return "ALTO";
  }

  if (puntaje >= 3) {
    return "MEDIO";
  }

  return "BAJO";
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

function guardarTrazabilidad(registro) {
  try {
    const clave = "corecost_auditoria_cotizaciones";
    const historial = JSON.parse(localStorage.getItem(clave) || "[]");
    historial.push(registro);
    localStorage.setItem(clave, JSON.stringify(historial.slice(-100)));
  } catch (error) {
    console.warn("No se pudo guardar la trazabilidad local.", error);
  }
}

actualizarTiposBase();
actualizarClasificacionAsistida();
irPaso(2);
