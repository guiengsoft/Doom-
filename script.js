const critter = document.getElementById('critter');
const inner = critter.querySelector('.in');
const say = document.getElementById('critter-say');

const falasNotebook = [
  'oxe,mais uma reunião...',
  'Oxe, bug na linha sem código?',
  'Vou trancar essa faculdade!',
  'Esqueci de colocar ;',
  'A daily não era só 15 minutos?',
  'Na minha máquina funciona!'
];

const falasClique = [
  'Oxe, me assustou!',
  'Tô ocupadíssimo aqui!',
  'Não salva assim não...'
];

let x = 40;
let dir = 1;
let estado = 'walking';
let alvoX = null;
let ultimaFalaMesa = '';
let sayTimer;
let workTimer;
let hopTimer;
let nextHopTimeout;

function sortearFalaMesa() {
  if (falasNotebook.length === 1) return falasNotebook[0];
  let escolhida = falasNotebook[Math.floor(Math.random() * falasNotebook.length)];
  while (escolhida === ultimaFalaMesa) {
    escolhida = falasNotebook[Math.floor(Math.random() * falasNotebook.length)];
  }
  ultimaFalaMesa = escolhida;
  return escolhida;
}

function posicionarBalao() {
  if (!say) return;
  const largura = say.offsetWidth || 140;
  const centro = x + 22;
  const minLeft = 12;
  const maxLeft = Math.max(minLeft, window.innerWidth - largura - 12);
  const left = Math.max(minLeft, Math.min(maxLeft, centro - largura / 2));

  say.style.position = 'fixed';
  say.style.bottom = '78px';
  say.style.left = `${Math.round(left)}px`;
  say.style.opacity = '1';
  say.style.visibility = 'visible';
  say.style.zIndex = '9999';
}

function falar(texto, duracao = 5500) {
  if (!say) return;
  say.textContent = texto;
  say.classList.add('on');
  posicionarBalao();

  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => {
    say.classList.remove('on');
    say.style.opacity = '0';
  }, duracao);
}

// Dá apenas 1 pulo com fumaça quando sorteado ("do nada")
function darPulinho() {
  if (!critter || estado === 'working' || estado === 'scared') return;

  critter.classList.remove('hopping');
  void critter.offsetWidth;
  critter.classList.add('hopping');

  clearTimeout(hopTimer);
  hopTimer = setTimeout(() => {
    critter.classList.remove('hopping');
  }, 500);
}

function agendarProximoPulinho() {
  clearTimeout(nextHopTimeout);
  const intervaloAleatorio = 2500 + Math.random() * 4500; // De 2.5s a 7s
  nextHopTimeout = setTimeout(() => {
    if (estado === 'walking' || estado === 'going_to_corner') {
      darPulinho();
    }
    agendarProximoPulinho();
  }, intervaloAleatorio);
}

function sentarNaMesa() {
  estado = 'working';
  critter.classList.remove('idle', 'scared', 'hopping');
  critter.classList.add('working');

  const frase = sortearFalaMesa();
  falar(frase, 5500);

  clearTimeout(workTimer);
  workTimer = setTimeout(() => {
    if (estado === 'working') {
      estado = 'walking';
      critter.classList.remove('working');
      dir *= -1;
    }
  }, 7500);
}

function irParaCanto() {
  const minX = 24;
  const maxX = Math.max(minX, window.innerWidth - 110);
  alvoX = Math.random() < 0.5 ? minX : maxX;
  dir = alvoX >= x ? 1 : -1;
  estado = 'going_to_corner';
  critter.classList.remove('idle', 'working', 'scared');
}

if (inner) {
  inner.addEventListener('click', () => {
    clearTimeout(workTimer);
    alvoX = null;
    estado = 'scared';
    critter.classList.remove('idle', 'working', 'hopping');
    critter.classList.add('scared');
    falar(falasClique[Math.floor(Math.random() * falasClique.length)], 2200);

    setTimeout(() => {
      if (estado === 'scared') {
        estado = 'walking';
        critter.classList.remove('scared');
      }
    }, 950);
  });
}

setInterval(() => {
  if (estado === 'walking') {
    if (Math.random() < 0.65) {
      irParaCanto();
    } else if (Math.random() < 0.5) {
      dir *= -1;
    }
  }
}, 3200);

function loop() {
  const minX = 24;
  const maxX = Math.max(minX, window.innerWidth - 110);

  if (estado === 'going_to_corner' && alvoX !== null) {
    const destino = Math.max(minX, Math.min(maxX, alvoX));
    const diff = destino - x;
    const speed = 2.1;

    if (Math.abs(diff) <= speed) {
      x = destino;
      alvoX = null;
      dir = x > window.innerWidth / 2 ? -1 : 1;
      sentarNaMesa();
    } else {
      dir = diff > 0 ? 1 : -1;
      x += dir * speed;
    }
  } else if (estado === 'walking' || estado === 'scared') {
    const speed = estado === 'scared' ? 3.4 : 1.3;
    x += dir * speed;

    if (x >= maxX) {
      x = maxX;
      dir = -1;
    } else if (x <= minX) {
      x = minX;
      dir = 1;
    }
  }

  if (critter) critter.style.transform = `translateX(${x}px)`;
  if (inner) inner.style.transform = `scaleX(${dir})`;
  if (say && say.classList.contains('on')) posicionarBalao();

  requestAnimationFrame(loop);
}

setTimeout(() => {
  if (estado === 'walking') irParaCanto();
}, 3000);

agendarProximoPulinho();
loop();