(() => {
  const estrela = document.querySelector('.estrela-sonhos');
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  let origem = null;
  let timer;
  let chuva;

  function novaCamada() {
    chuva?.remove();
    const camada = document.createElement('div');
    chuva = camada;
    camada.className = 'chuva-estrelas';
    camada.setAttribute('role', 'status');
    return camada;
  }

  function mostrarChave(camada, chave, dica) {
    const mensagem = document.createElement('span');
    mensagem.className = 'chave-estrela';
    mensagem.textContent = chave;
    if (dica) {
      const pista = document.createElement('span');
      pista.textContent = dica;
      mensagem.append(pista);
    }
    camada.replaceChildren(mensagem);
    camada.classList.add('com-mensagem');
    camada.style.pointerEvents = 'auto';
    camada.addEventListener('click', () => camada.remove(), { once: true });
  }

  const ingles = document.documentElement.lang.startsWith('en');
  const campos = [...document.querySelectorAll('.cadeados input')];
  const carta = document.querySelector('.carta-final');
  carta?.addEventListener('click', evento => {
    if (evento.target !== carta) return;
    const area = carta.getBoundingClientRect();
    if (evento.clientX < area.left || evento.clientX > area.right ||
        evento.clientY < area.top || evento.clientY > area.bottom) carta.close();
  });
  const chaves = ['01001101', '01000001', '01001100', '01000101'];
  let resolvido = false;
  for (const campo of campos) {
    campo.addEventListener('input', () => {
      campo.value = campo.value.replace(/[^01]/g, '').slice(0, 8);
      const corretas = chaves.every((chave, i) => campos[i]?.value === chave);
      if (corretas && !resolvido) {
        chuva?.remove();
        carta.showModal();
        carta.scrollTop = 0;
      }
      resolvido = corretas;
    });
  }
  document.addEventListener('segunda-chave', () => {
    const camada = novaCamada();
    document.body.append(camada);
    mostrarChave(camada, ingles ? '2nd key: 01000001' : '2a chave: 01000001',
      ingles ? 'Life is a sequence of challenges. Even so, keep all your memories positive.'
        : 'A vida é uma sequência de desafios. Ainda assim, mantenha todas as suas memórias positivas.');
  });

  document.addEventListener('terceira-chave', () => {
    const camada = novaCamada();
    document.body.append(camada);
    mostrarChave(camada, ingles ? '3rd key: 01001100' : '3a chave: 01001100',
      ingles ? 'Even when the path seems uncertain, trust your instincts. Some can sniff out happiness in the simplest things in life.'
        : 'Mesmo quando o caminho parecer incerto, confie nos seus instintos. Há quem consiga farejar a felicidade nas coisas mais simples da vida.');
  });

  document.querySelector('.focinho')?.addEventListener('click', () => {
    const camada = novaCamada();
    document.body.append(camada);
    mostrarChave(camada, ingles ? '4th key: 01000101' : '4a chave: 01000101');
  });

  function celebrar() {
    const camada = novaCamada();
    const total = reduzir.matches ? 12 : Math.min(80, Math.ceil(innerWidth / 15));
    let restantes = total;
    function aoTerminar(evento) {
      if (evento.animationName !== 'cair-estrela' && evento.animationName !== 'piscar-estrela') return;
      if (--restantes > 0) return;
      mostrarChave(camada, ingles ? '1st key: 01001101' : '1a chave: 01001101',
        ingles ? 'Among so many publications, search for what they say dies last.'
          : 'Entre tantas publicações, procure aquilo que dizem ser a última coisa a morrer.');
    }
    camada.addEventListener('animationend', aoTerminar);
    for (let i = 0; i < total; i++) {
      const ponto = document.createElement('i');
      const x = (i + Math.random()) / total;
      const inicio = reduzir.matches ? x * 100 : 72 + x * 28;
      ponto.style.left = inicio + '%';
      ponto.style.width = (7 + Math.random() * 13) + 'px';
      ponto.style.setProperty('--vento', (Math.random() * 28 - inicio) + 'vw');
      ponto.style.animationDelay = Math.random() * 1.2 + 's';
      ponto.style.animationDuration = (reduzir.matches ? 1 : 2.3 + Math.random() * 1.6) + 's';
      if (reduzir.matches) ponto.style.top = Math.random() * 95 + '%';
      camada.append(ponto);
    }
    document.body.append(camada);
  }

  function iniciar(id) {
    origem = id;
    estrela.classList.add('carregando');
    timer = setTimeout(celebrar, 3000);
  }
  function cancelar() {
    clearTimeout(timer);
    origem = null;
    estrela.classList.remove('carregando');
  }
  estrela.addEventListener('pointerdown', e => {
    if (origem !== null || !e.isPrimary || e.button !== 0) return;
    estrela.setPointerCapture(e.pointerId);
    iniciar(e.pointerId);
  });
  for (const evento of ['pointerup','pointercancel','lostpointercapture']) {
    estrela.addEventListener(evento, e => { if (origem === e.pointerId) cancelar(); });
  }
  estrela.addEventListener('contextmenu', e => e.preventDefault());
  estrela.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat && origem === null) iniciar(e.key);
  });
  estrela.addEventListener('keyup', e => { if (origem === e.key) cancelar(); });
  estrela.addEventListener('blur', cancelar);
  window.addEventListener('blur', cancelar);
  document.addEventListener('visibilitychange', cancelar);
})();
