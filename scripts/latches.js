(() => {
  const lista = document.querySelector('.latches');
  const en = document.documentElement.lang.startsWith('en');
  function calcular(nand, topo, base, anterior) {
    const set = nand ? !topo : base;
    const reset = nand ? !base : topo;
    if (set && reset) return [nand, nand];
    const q = set || (!reset && anterior);
    return [q, !q];
  }

  for (const nand of [false,true]) {
    const tipo = nand ? 'NAND' : 'NOR';
    const nomes = nand ? ['S','R'] : ['R','S'];
    const entradas = [nand,nand];
    let q = false;
    const grupo = document.createElement('div');
    grupo.className = 'latch';
    const porta = nand
      ? '<path d="M125 14H170A38 38 0 0 1 170 90H125Z"/>'
      : '<path d="M114 14Q181 11 208 52Q181 93 114 90Q144 52 114 14Z"/>';
    const desenho = porta + '<circle cx="215" cy="52" r="7"/>';
    const botoes = nomes.map((nome,i) =>
      '<button type="button" aria-label="'+nome+(nand ? (en?' active low':' ativo em nível baixo'):'')+
      '" style="top:'+(i?87:13)+'%"><span>'+nome+'</span><b></b></button>').join('');
    grupo.innerHTML = `
      <h3>${en ? tipo+' SR Latch' : 'Latch SR com '+tipo}</h3>
      <div class="esquema ${nand?'negado':''}">
        <svg viewBox="0 0 360 244" aria-hidden="true">
          <g class="sinal"><path d="M50 32H143"/></g>
          <g class="sinal"><path d="M50 212H143"/></g>
          <g class="sinal">
            <path d="M222 52H320M252 52V96L86 148V172H143"/>
            <circle cx="252" cy="52" r="3"/>
          </g>
          <path stroke="white" stroke-width="10" d="M155 117L183 126"/>
          <g class="sinal">
            <path d="M222 192H320M252 192V148L86 96V72H143"/>
            <circle cx="252" cy="192" r="3"/>
          </g>
          <g fill="white">${desenho}<g transform="translate(0 140)">${desenho}</g></g>
        </svg>
        ${botoes}
        <output aria-label="Q" style="top:21.31%"></output>
        <output aria-label="${en?'Inverted Q':'Q invertido'}" style="top:78.69%"></output>
      </div>
      <div class="estado" role="status"></div>`;
    const controles = grupo.querySelectorAll('button');
    const leds = grupo.querySelectorAll('output');
    const fios = grupo.querySelectorAll('.sinal');
    const aviso = grupo.querySelector('.estado');
    function atualizar() {
      const saidas = calcular(nand, ...entradas, q);
      const invalido = saidas[0] === saidas[1];
      if (!invalido) q = saidas[0];
      controles.forEach((botao,i) => {
        botao.setAttribute('aria-pressed', String(entradas[i]));
        botao.querySelector('b').textContent = Number(entradas[i]);
      });
      leds.forEach((led,i) => {
        led.textContent = Number(saidas[i]);
        led.classList.toggle('ativo', saidas[i]);
      });
      [...entradas,...saidas].forEach((bit,i)=>fios[i].classList.toggle('ativo',bit));
      aviso.textContent = invalido ? (en?'Invalid input combination':'Combinação de entradas inválida') : '';
    }
    controles.forEach((botao,i)=>botao.addEventListener('click',()=>{
      entradas[i] = !entradas[i];
      atualizar();
    }));
    atualizar();
    lista.append(grupo);
  }
  lista.parentElement.hidden = false;
})();
