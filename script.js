// 1. CONTADOR EN VIVO (12 de noviembre de 2022)
const fechaInicio = new Date(2022, 10, 12, 0, 0, 0); // Mes 10 = noviembre
const contadorFechaEl = document.getElementById('contador-fecha');
const contadorTiempoEl = document.getElementById('contador-tiempo');

function calcularDiferenciaCalendario(inicio, fin) {
  let anios = fin.getFullYear() - inicio.getFullYear();
  let meses = fin.getMonth() - inicio.getMonth();
  let dias = fin.getDate() - inicio.getDate();

  if (dias < 0) {
    meses -= 1;
    const ultimoDiaMesAnterior = new Date(fin.getFullYear(), fin.getMonth(), 0).getDate();
    dias += ultimoDiaMesAnterior;
  }

  if (meses < 0) {
    anios -= 1;
    meses += 12;
  }

  return {
    anios: Math.max(0, anios),
    meses: Math.max(0, meses),
    dias: Math.max(0, dias)
  };
}

function dosDigitos(num) {
  return String(num).padStart(2, '0');
}

function actualizarContador() {
  const ahora = new Date();
  const safeAhora = ahora < fechaInicio ? fechaInicio : ahora;

  const { anios, meses, dias } = calcularDiferenciaCalendario(fechaInicio, safeAhora);

  const textoAnios = `${anios} ${anios === 1 ? 'año' : 'años'}`;
  const textoMeses = `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  const textoDias = `${dias} ${dias === 1 ? 'día' : 'días'}`;

  contadorFechaEl.textContent = `${textoAnios}, ${textoMeses} y ${textoDias}`;

  const horas = dosDigitos(safeAhora.getHours());
  const minutos = dosDigitos(safeAhora.getMinutes());
  const segundos = dosDigitos(safeAhora.getSeconds());

  contadorTiempoEl.textContent = `${horas}h ${minutos}m ${segundos}s`;
}

actualizarContador();
setInterval(actualizarContador, 1000);

// 2. ABRIR / CERRAR CARTA
const toggleCartaBtn = document.getElementById('toggle-carta');
const cartaContenido = document.getElementById('carta-contenido');

toggleCartaBtn.addEventListener('click', () => {
  const estaOculta = cartaContenido.classList.toggle('hidden');
  toggleCartaBtn.textContent = estaOculta ? 'Abrir carta' : 'Cerrar carta';
});

// 3. DOS MAPAS: HISTORIA DE AMOR (QUITO) Y LUGARES VISITADOS
if (typeof L !== 'undefined') {
  function crearMapaConMarcadores(contenedorId, listaLugares, zoomInicial = null) {
    const el = document.getElementById(contenedorId);
    if (!el || !listaLugares.length) return;

    const mapa = L.map(contenedorId);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(mapa);

    const marcadores = listaLugares.map((lugar) => {
      const imgHtml = lugar.imagen
        ? `<img src="${lugar.imagen}" alt="${lugar.titulo}" class="popup-img" />`
        : '';

      const contenidoHtml = `
        <div class="map-popup-card">
          ${imgHtml}
          <strong>${lugar.titulo}</strong>
          <p>${lugar.nota}</p>
        </div>
      `;

      const marcador = L.marker(lugar.coords)
        .addTo(mapa)
        .bindPopup(contenidoHtml, { maxWidth: 220 });

      marcador.on('mouseover', function () {
        this.openPopup();
      });

      return marcador;
    });

    const grupo = L.featureGroup(marcadores);
    mapa.fitBounds(grupo.getBounds().pad(0.35));

    if (zoomInicial !== null) {
      mapa.once('zoomend', () => {
        if (mapa.getZoom() > zoomInicial) {
          mapa.setZoom(zoomInicial);
        }
      });
    }
  }

  // MAPA 1: NUESTRA HISTORIA DE AMOR (Solo lugares de Quito)
  const historiaLugares = [
    {
      coords: [-0.17615693926042225, -78.49312054818643], // Pega aquí las coordenadas exactas de Safaera Quito
      titulo: 'Nuestro primer beso',
      nota: 'Safaera Quito — El inicio de una chispa inolvidable.',
      imagen: 'fotos/safaera.jpg'
    },
    {
      coords: [-0.10737412852796162, -78.47465515193888], // Pega aquí las coordenadas exactas de Motel Tantra
      titulo: 'Donde comenzó todo',
      nota: 'Motel Tantra — Donde nuestra historia dio un giro para siempre.',
      imagen: 'fotos/tantra.jpg'
    },
    {
      coords: [-0.1851556242174972, -78.50384058866265], // Pega aquí las coordenadas exactas del Hospital Metropolitano
      titulo: 'Donde nació nuestro hijo',
      nota: 'Hospital Metropolitano — El día que agrandamos nuestra familia.',
      imagen: 'fotos/hospital.JPG'
    }
  ];

  // MAPA 2: LUGARES QUE HEMOS VISITADO (Incluye Panamá, Cartagena y Medellín)
  const visitasLugares = [
    {
      coords: [8.9824, -79.5199], // Ciudad de Panamá
      titulo: 'Ciudad de Panamá — Pedida de mano',
      nota: 'Un momento inolvidable donde te pedí caminar juntos para toda la vida.',
      imagen: 'fotos/panama.JPG' 
    },
    {
      coords: [10.391, -75.4794], // Cartagena
      titulo: 'Cartagena',
      nota: 'Un recuerdo bonito lleno de sol, mar y momentos contigo.',
      imagen: 'fotos/cartagena.JPG'
    },
    {
      coords: [6.2442, -75.5812], // Medellín
      titulo: 'Medellín',
      nota: 'Otro recuerdo especial que quedó guardado en nuestra historia.',
      imagen: 'fotos/medellin.JPG' 
    }
  ];

  crearMapaConMarcadores('mapa-historia', historiaLugares, 14);
  crearMapaConMarcadores('mapa-visitas', visitasLugares);
}

// 4. VALES CANJEABLES CON ANIMACIÓN DE DESTELLOS
document.querySelectorAll('.voucher-action-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('redeemed')) return;

    const row = btn.closest('.voucher-row');
    btn.textContent = 'CANJEADO ✓';
    btn.classList.add('redeemed');
    if (row) row.classList.add('is-redeemed');

    if (!row) return;

    const burst = document.createElement('span');
    burst.className = 'sparkle-burst';
    burst.setAttribute('aria-hidden', 'true');

    const simbolos = ['✦', '✧', '♥', '✺', '✨'];
    const colores = ['#c86d51', '#b85d68', '#d49a6a', '#a85339'];

    for (let i = 0; i < 14; i++) {
      const p = document.createElement('span');
      p.className = 'sparkle-particle';
      p.textContent = simbolos[i % simbolos.length];
      p.style.color = colores[i % colores.length];

      // Posición inicial cerca del botón / centro del vale
      const startLeft = 55 + Math.random() * 38;
      const startTop = 20 + Math.random() * 60;
      const tx = Math.floor(Math.random() * 110) - 55;
      const ty = -20 - Math.floor(Math.random() * 48);
      const rot = Math.floor(Math.random() * 140) - 70;

      p.style.left = `${startLeft}%`;
      p.style.top = `${startTop}%`;
      p.style.setProperty('--tx', `${tx}px`);
      p.style.setProperty('--ty', `${ty}px`);
      p.style.setProperty('--rot', `${rot}deg`);
      p.style.animationDelay = `${(i % 4) * 0.05}s`;

      burst.appendChild(p);
    }

    row.appendChild(burst);
    setTimeout(() => burst.remove(), 1100);
  });
});

// 5. RULETA CON PREGUNTA POR GAJO + BOTÓN "NO" ESQUIVO
const opcionesRuleta = [
  {
    corto: 'Cita',
    pregunta: '¿Vamos por un postre los dos hoy?',
    respuestaSi: '¡Hecho! Hoy nos damos ese gustito juntos.'
  },
  {
    corto: 'Abrazo',
    pregunta: '¿Me das un abrazo bien apretado ahorita mismo?',
    respuestaSi: '¡Ven acá! Ese abrazo ya es mío.'
  },
  {
    corto: 'Cine',
    pregunta: '¿Armamos noche de película?',
    respuestaSi: '¡Trato cerrado! Yo preparo todo.'
  },
  {
    corto: 'Sin cel',
    pregunta: '¿Hacemos un rato de cero celulares y pura charla?',
    respuestaSi: '¡Me encanta! Solo tú, yo y nuestro tiempo.'
  },
  {
    corto: 'Empresa',
    pregunta: '¿Brindamos por lo que estamos construyendo juntos?',
    respuestaSi: '¡Por nuestro equipo, nuestra empresa y todo lo que viene!'
  },
  {
    corto: 'Familia',
    pregunta: '¿Planeamos un paseo bonito para los tres con nuestro hijo?',
    respuestaSi: '¡Qué buen plan! Ya quiero ver su carita disfrutándolo.'
  },
  {
    corto: 'Viaje',
    pregunta: '¿Empezamos a soñar con nuestra próxima escapada?',
    respuestaSi: '¡Anotado! Ya vamos armando ese próximo destino.'
  },
  {
    corto: 'Nosotros',
    pregunta: '¿Me eliges otra vez para seguir hasta el final?',
    respuestaSi: '¡Y yo te elijo hoy, mañana y siempre, mi amor!'
  }
];

const wheelDisc = document.getElementById('ruleta-disco');
const spinBtn = document.getElementById('spin-btn');
const rouletteOutcome = document.getElementById('roulette-outcome');
const rouletteResult = document.getElementById('roulette-result');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const yesMessage = document.getElementById('yes-message');

let respuestaActualSi = '¡Sabía que dirías que sí! Te amo.';

if (wheelDisc && spinBtn && rouletteOutcome && rouletteResult) {
  const numGajos = opcionesRuleta.length;
  const anguloGajo = 360 / numGajos;

  opcionesRuleta.forEach((item, idx) => {
    const label = document.createElement('span');
    label.className = 'wheel-label';
    label.textContent = item.corto;
    const anguloCentral = idx * anguloGajo + anguloGajo / 2 - 90;
    label.style.transform = `rotate(${anguloCentral}deg) translate(66px) rotate(90deg) translate(-50%, -50%)`;
    wheelDisc.appendChild(label);
  });

  let rotacionActual = 0;

  spinBtn.addEventListener('click', () => {
    spinBtn.disabled = true;
    rouletteOutcome.classList.add('hidden');
    yesMessage.classList.add('hidden');
    if (noBtn) {
      noBtn.classList.remove('hidden');
      noBtn.style.transform = 'translate(0px, 0px)';
    }

    const indiceElegido = Math.floor(Math.random() * numGajos);
    const centroGajo = indiceElegido * anguloGajo + anguloGajo / 2;
    const objetivoBase = (360 - centroGajo) % 360;
    const vueltasExtra = 5 * 360;
    const actualMod = ((rotacionActual % 360) + 360) % 360;
    let delta = objetivoBase - actualMod;
    if (delta <= 0) delta += 360;

    rotacionActual += vueltasExtra + delta;
    wheelDisc.style.transform = `rotate(${rotacionActual}deg)`;

    setTimeout(() => {
      const elegida = opcionesRuleta[indiceElegido];
      rouletteResult.textContent = elegida.pregunta;
      respuestaActualSi = elegida.respuestaSi;
      rouletteOutcome.classList.remove('hidden');
      spinBtn.disabled = false;
    }, 3250);
  });
}

if (noBtn && yesBtn && yesMessage) {
  function moverBotonNo(e) {
    e.preventDefault();
    const maxX = 95;
    const maxY = 28;
    const x = Math.floor(Math.random() * (maxX * 2)) - maxX;
    const y = Math.floor(Math.random() * (maxY * 2)) - maxY;
    noBtn.style.transform = `translate(${x}px, ${y}px)`;
  }

  noBtn.addEventListener('mouseover', moverBotonNo);
  noBtn.addEventListener('touchstart', moverBotonNo, { passive: false });

  yesBtn.addEventListener('click', () => {
    yesMessage.textContent = respuestaActualSi;
    yesMessage.classList.remove('hidden');
    noBtn.classList.add('hidden');
  });
}

// 7. PORTADA CON SOBRE INTERACTIVO
const sobrePortada = document.getElementById('sobre-portada');
const abrirSobreBtn = document.getElementById('abrir-sobre-btn');
const tocaAbrirBtn = document.getElementById('toca-abrir-btn');

function abrirRegalo() {
  if (!sobrePortada) return;
  sobrePortada.classList.add('is-opening');
  setTimeout(() => {
    sobrePortada.style.display = 'none';
  }, 700);
}

if (abrirSobreBtn) {
  abrirSobreBtn.addEventListener('click', abrirRegalo);
}

if (tocaAbrirBtn) {
  tocaAbrirBtn.addEventListener('click', abrirRegalo);
}
