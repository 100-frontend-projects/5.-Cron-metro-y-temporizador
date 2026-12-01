//===========Para el cambio del cronometro
const tabCrhonometer = document.getElementById('tab-chronometer') as HTMLButtonElement;
const tabTimer = document.getElementById('tab-timer') as HTMLButtonElement;
const viewCrhonometer = document.getElementById('panel-chronometer') as HTMLElement;
const viewTimer = document.getElementById('panel-timer') as HTMLElement;

//Cambio entre reloj y temporizador

type Vista = 'chronometer' | 'timer';

const vistas: Record<Vista, { tab: HTMLButtonElement; panel: HTMLElement }> = {
  chronometer: { tab: tabCrhonometer, panel: viewCrhonometer },
  timer: { tab: tabTimer, panel: viewTimer }
};

let vistaActiva: Vista = 'chronometer';

const renderVistas = (): void => {
  (Object.keys(vistas) as Vista[]).forEach((nombre) => {
    const { tab, panel } = vistas[nombre];
    const activa = nombre === vistaActiva;

    panel.hidden = !activa;
    tab.setAttribute('aria-selected', String(activa));
    tab.tabIndex = activa ? 0 : -1;
  });
};

const mostrarVista = (vista: Vista): void => {
  if(vista === vistaActiva) return;
  vistaActiva = vista;
  renderVistas();
};

tabCrhonometer?.addEventListener('click', () => mostrarVista('chronometer'));
tabTimer?.addEventListener('click', () => mostrarVista('timer'));

renderVistas();

//Agregado extra de calidad de vida para usar por teclado

const orden: Vista[] = ['chronometer', 'timer'];

[tabCrhonometer, tabTimer].forEach((tab, i) => {
  tab.addEventListener('keydown', (event: KeyboardEvent) => {
    let destino: number;

    if (event.key === 'ArrowRight') destino = (i + 1) % orden.length;
    else if (event.key === 'ArrowLeft') destino = (i - 1 + orden.length) % orden.length;
    else if (event.key === 'Home') destino = 0;
    else if (event.key === 'End') destino = orden.length - 1;
    else return;

    event.preventDefault();
    mostrarVista(orden[destino]);
    vistas[orden[destino]].tab.focus();
  });
});

//===========Primera parte: Manejo del cronometro
//Variables a usar

const hours = document.getElementById('hours') as HTMLElement; //Horas del contador
const minutes = document.getElementById('minutes') as HTMLElement; //Minutos del contador
const seconds = document.getElementById('seconds') as HTMLElement; //Segundos del contador
const pauseMessage = document.getElementById('message-pause') as HTMLElement; //Mensaje de pausa
const continueMessage = document.getElementById('message-continue') as HTMLElement; //Mensaje de reanudar
const startChronometer = document.getElementById('start-chronometer') as HTMLButtonElement; //Boton de inicio-pausa
const startIcon = document.getElementById('start-icon') as HTMLElement; //Icono de pausa
const restartChronometer = document.getElementById('restart-chronometer') as HTMLButtonElement;//Boton de reiniciar
const lapChronometer = document.getElementById('lap-chronometer') as HTMLButtonElement;//Boton para las vueltas
const lapList = document.getElementById('laps-chronometer') as HTMLElement; //Contenedor del listado de vueltas

type EstadoCrono = 'idle' | 'running' | 'paused';

let estadoCrono: EstadoCrono = 'idle';
let cronoAcumulado = 0;
let cronoInicio = 0;
let cronoIntervalo: number | null = null;

// Funcion para calcular el valor real en el momento
const tiempoTranscurrido = (): number => 
  estadoCrono === 'running' 
  ? cronoAcumulado + (Date.now() - cronoInicio) 
  : cronoAcumulado;

const renderCronometro = (): void => {
  const totalSeg = Math.floor(tiempoTranscurrido() / 1000);

  hours.textContent = String(Math.floor(totalSeg / 3600)).padStart(2, '0');
  minutes.textContent = String(Math.floor((totalSeg % 3600) / 60)).padStart(2, '0');
  seconds.textContent = String(totalSeg % 60).padStart(2, '0');

  //Controles del cronometro
  const corriendo = estadoCrono === 'running'

  startIcon.classList.toggle('bx-pause', corriendo);
  startIcon.classList.toggle('bx-play', !corriendo);

  startChronometer.setAttribute('aria-label', corriendo ? 'Pausar' : estadoCrono === 'paused' ? 'Continuar' : 'Iniciar');

  lapChronometer.disabled = !corriendo;
  restartChronometer.disabled = estadoCrono === 'idle';
};

const iniciarCrono = (): void => {
  if (estadoCrono == 'running') return;
  
  const reanudando = estadoCrono === 'paused';
  if (estadoCrono == 'idle') cronoAcumulado = 0;

  cronoInicio = Date.now();
  estadoCrono = 'running';
  cronoIntervalo = window.setInterval(renderCronometro, 100);

  renderCronometro();
  if (reanudando) mostrarMensaje('continue');
};

const pausarCrono = (): void => {
  if (estadoCrono !== 'running') return;

  cronoAcumulado = tiempoTranscurrido();
  estadoCrono = 'paused';

  if (cronoIntervalo !== null) {
    clearInterval(cronoIntervalo);
    cronoIntervalo = null;
  };

  renderCronometro();
  mostrarMensaje('pause');
}

const reiniciarCrono = (): void => {
  if (cronoIntervalo !== null) {
    clearInterval(cronoIntervalo);
    cronoIntervalo = null;
  }
  estadoCrono = 'idle';
  cronoAcumulado = 0;
  cronoInicio = 0;

  vueltas.length = 0; //Para vaciar el array
  renderVueltas();    //Deja vacio el listado de vueltas
  renderCronometro();
};

//Registro de vueltas

interface Vuelta {
  numero: number;
  parcial: number;
  total: number;
}

const vueltas: Vuelta[] = []

const registrarVuelta = (): void => {
  if (estadoCrono !== 'running') return;

  const total = tiempoTranscurrido();
  const anterior = vueltas.length > 0 ? vueltas[vueltas.length - 1].total : 0;
  const parcial = total - anterior;

  vueltas.push({
    numero: vueltas.length + 1,
    parcial,
    total
  });

  renderVueltas();
};

//Pintamos las vueltas
const formatearTiempo = (ms: number): string => {
  const totalSeg = Math.floor(ms / 1000);
  const h = Math.floor(totalSeg / 3600);
  const m = Math.floor((totalSeg % 3600) / 60);
  const s = totalSeg % 60;
  const cc = Math.floor((ms % 1000) / 10); //Calculo de las centesimas

  const dd = (n: number): string => String(n).padStart(2, '0'); //Para ponerle los ceros delante
  return `${dd(h)}:${dd(m)}:${dd(s)}.${dd(cc)}`;
};

const renderVueltas = (): void => {
  if (vueltas.length === 0) {
    lapList.replaceChildren();
    return;
  }

  //Calculamos la mejor y peor vuelta aqui
  const menor = Math.min(...vueltas.map((v) => v.parcial)); //Los tres puntos son para descomponerlo y volverlo cadena de numeros
  const mayor = Math.max(...vueltas.map((v) => v.parcial));
  const hayDiferencia = menor !== mayor;

  const items = [...vueltas].reverse().map((v) => {
    const li = document.createElement('li');

    const numero = document.createElement('span');
    numero.textContent = `Vuelta ${v.numero}`;

    const parcial = document.createElement('span');
    parcial.textContent = formatearTiempo(v.parcial);

    const total = document.createElement('span');
    total.textContent = formatearTiempo(v.total);

    const etiqueta = (texto: string): HTMLSpanElement => {
      const span = document.createElement('span');
      span.className = 'lap-tag';
      span.textContent = texto;
      return span;
    };

    if (hayDiferencia && v.parcial === menor) {
      li.classList.add('best-lap');
      numero.append(' ', etiqueta('mejor'));
    }

    else if (hayDiferencia && v.parcial === mayor) {
      li.classList.add('worse-lap');
      numero.append(' ', etiqueta('peor'));
    }

    li.append(numero, parcial, total);
    return li;

  });

  lapList.replaceChildren(...items); //El mas reciente antes
};

//Manejo de muestra de mensajes al pausar y reanudar

type MensajeCrono = 'pause' | 'continue';
let mensajeTimeout: number | null = null;

const mostrarMensaje = (tipo: MensajeCrono): void => {
  pauseMessage.classList.toggle('is-visible', tipo === 'pause') ;
  continueMessage.classList.toggle('is-visible', tipo === 'continue');

  if (mensajeTimeout !== null) clearTimeout(mensajeTimeout);

  mensajeTimeout = window.setTimeout(() => {
    pauseMessage.classList.remove('is-visible')
    continueMessage.classList.remove('is-visible')
    mensajeTimeout = null
  }, 3000)
}

//Botones del cronometro
startChronometer.addEventListener('click', () => {
  if (estadoCrono === 'running') pausarCrono();
  else iniciarCrono();
}); //Para iniciar el conteo

restartChronometer.addEventListener('click', reiniciarCrono)

lapChronometer.addEventListener('click', registrarVuelta) //Para implementar vueltas

//============Manejo del temporizador

const tMinutes = document.getElementById('tMinutes') as HTMLSpanElement;
const tSeconds = document.getElementById('tSeconds') as HTMLSpanElement;
const minutesTimer = document.getElementById('minutes-timer') as HTMLInputElement;
const secondsTimer = document.getElementById('seconds-timer') as HTMLInputElement;
const presets = document.getElementById('presets') as HTMLElement;
const resetTimer = document.getElementById('restart-timer') as HTMLButtonElement;
const cancelTimer = document.getElementById('cancel-timer') as HTMLButtonElement;
const startTimer = document.getElementById('start-timer') as HTMLButtonElement;
const timerStatus = document.getElementById('status-timer') as HTMLElement;
const timerIcon = startTimer.querySelector('i') as HTMLElement;

type EstadoTimer = 'idle' | 'running' | 'paused' | 'finished';

let estadoTimer: EstadoTimer = 'idle';
let duracionMs = 5 * 60 * 1000;
let tiempoRestanteMs = duracionMs;
let finTemporizador = 0;
let intervaloTimer: number | null = null;
let entradasValidas = true;

const limpiarIntervaloTimer = (): void => {
  if (intervaloTimer !== null) {
    clearInterval(intervaloTimer);
    intervaloTimer = null;
  }
};

const leerDuracionMs = (): number | null => {
  const minutos = minutesTimer.valueAsNumber;
  const segundos = secondsTimer.valueAsNumber;
  if (
    !minutesTimer.validity.valid ||
    !secondsTimer.validity.valid ||
    !Number.isInteger(minutos) ||
    !Number.isInteger(segundos) ||
    minutos < 0 ||
    segundos < 0 ||
    segundos > 59 ||
    minutos > 99
  ) {
    return null;
  }

  return (minutos * 60 + segundos) * 1000;
};

const sincronizarEntradas = (): void => {
  const totalSegundos = Math.floor(duracionMs / 1000);
  minutesTimer.value = String(Math.floor(totalSegundos / 60));
  secondsTimer.value = String(totalSegundos % 60);
};

const renderTimer = (): void => {
  const totalSegundos = Math.ceil(tiempoRestanteMs / 1000);

  tMinutes.textContent = String(Math.floor(totalSegundos / 60)).padStart(2, '0');
  tSeconds.textContent = String(totalSegundos % 60).padStart(2, '0');

  const corriendo = estadoTimer === 'running';
  timerIcon.classList.toggle('bx-pause', corriendo);
  timerIcon.classList.toggle('bx-play', !corriendo);

  startTimer.setAttribute(
    'aria-label',
    corriendo ? 'Pausar' : estadoTimer === 'paused' ? 'Continuar' : 'Iniciar'
  );

  startTimer.disabled =
    !corriendo &&
    (!entradasValidas || duracionMs === 0 || estadoTimer === 'finished');
  resetTimer.disabled =
    estadoTimer === 'idle' && tiempoRestanteMs === duracionMs;
  cancelTimer.disabled = estadoTimer === 'idle';

  minutesTimer.disabled = corriendo;
  secondsTimer.disabled = corriendo;

  presets.querySelectorAll<HTMLButtonElement>('.preset').forEach((boton) => {
    boton.disabled = corriendo;
  });
};

const actualizarDesdeEntradas = (): void => {
  if (estadoTimer === 'running') return;

  const nuevaDuracion = leerDuracionMs();
  if (nuevaDuracion === null) {
    entradasValidas = false;
    timerStatus.textContent =
      'Introduce minutos entre 0 y 99 y segundos entre 0 y 59.';
    renderTimer();
    return;
  }

  entradasValidas = true;
  duracionMs = nuevaDuracion;
  tiempoRestanteMs = duracionMs;
  estadoTimer = 'idle';
  timerStatus.textContent =
    duracionMs === 0 ? 'Elige una duración mayor que 00:00.' : '';
  renderTimer();
};

const actualizarTemporizador = (): void => {
  tiempoRestanteMs = Math.max(0, finTemporizador - Date.now());

  if (tiempoRestanteMs === 0) {
    limpiarIntervaloTimer();
    estadoTimer = 'finished';
    timerStatus.textContent = '¡Tiempo terminado!';
    reproducirSonido();
  }

  renderTimer();
};

const iniciarTemporizador = (): void => {
  if (estadoTimer === 'running' || estadoTimer === 'finished') return;

  if (estadoTimer === 'idle') {
    const nuevaDuracion = leerDuracionMs();

    if (nuevaDuracion === null || nuevaDuracion === 0) {
      entradasValidas = nuevaDuracion !== null;
      timerStatus.textContent = 'Elige una duración mayor que 00:00.';
      renderTimer();
      return;
    }

    duracionMs = nuevaDuracion;
    tiempoRestanteMs = duracionMs;
  }

  finTemporizador = Date.now() + tiempoRestanteMs;
  estadoTimer = 'running';
  timerStatus.textContent = '';
  intervaloTimer = window.setInterval(actualizarTemporizador, 100);
  renderTimer();
};

const pausarTemporizador = (): void => {
  if (estadoTimer !== 'running') return;

  tiempoRestanteMs = Math.max(0, finTemporizador - Date.now());
  if (tiempoRestanteMs === 0) {
    actualizarTemporizador();
    return;
  }

  limpiarIntervaloTimer();
  estadoTimer = 'paused';
  timerStatus.textContent = 'Temporizador pausado.';
  renderTimer();
};

const reiniciarTemporizador = (): void => {
  limpiarIntervaloTimer();
  estadoTimer = 'idle';
  tiempoRestanteMs = duracionMs;
  timerStatus.textContent = '';
  renderTimer();
};

const cancelarTemporizador = (): void => {
  limpiarIntervaloTimer();
  estadoTimer = 'idle';
  tiempoRestanteMs = 0;
  timerStatus.textContent = 'Temporizador cancelado.';
  renderTimer();
};

minutesTimer.addEventListener('input', actualizarDesdeEntradas);
secondsTimer.addEventListener('input', actualizarDesdeEntradas);

presets.addEventListener('click', (evento) => {
  if (!(evento.target instanceof Element)) return;

  const boton = evento.target.closest<HTMLButtonElement>('.preset');
  if (boton === null) return;

  const minutos = Number(boton.dataset.minutos);
  if (!Number.isInteger(minutos) || minutos < 1 || minutos > 99) return;

  duracionMs = minutos * 60 * 1000;
  tiempoRestanteMs = duracionMs;
  estadoTimer = 'idle';
  entradasValidas = true;
  sincronizarEntradas();
  timerStatus.textContent = '';
  renderTimer();
});

startTimer.addEventListener('click', () => {
  obtenerContextoAudio();

  if (estadoTimer === 'running') {
    pausarTemporizador();
  } else {
    iniciarTemporizador();
  }
});

resetTimer.addEventListener('click', reiniciarTemporizador);
cancelTimer.addEventListener('click', cancelarTemporizador);

//===========Sonido de alarma

let contextoAudio: AudioContext | null = null;

const obtenerContextoAudio = (): AudioContext => {
  if (contextoAudio === null) {
    contextoAudio = new AudioContext();
  }

  if (contextoAudio.state === 'suspended') {
    void contextoAudio.resume();
  }

  return contextoAudio;
};

const reproducirSonido = (): void => {
  const contexto = obtenerContextoAudio();
  const inicio = contexto.currentTime;
  const separacion = 0.35;
  const duracion = 0.18;

  for (let i = 0; i < 3; i++) {
    const instante = inicio + i * separacion;
    const oscillator = contexto.createOscillator();
    const ganancia = contexto.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, instante);

    ganancia.gain.setValueAtTime(0.0001, instante);
    ganancia.gain.exponentialRampToValueAtTime(0.25, instante + 0.01);
    ganancia.gain.exponentialRampToValueAtTime(
      0.0001,
      instante + duracion
    );

    oscillator.connect(ganancia);
    ganancia.connect(contexto.destination);

    oscillator.start(instante);
    oscillator.stop(instante + duracion);

    oscillator.onended = () => {
      oscillator.disconnect();
      ganancia.disconnect();
    };
  }
};

renderTimer();