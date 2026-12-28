(() => {
  const en = document.documentElement.lang.startsWith('en');
  const lista = document.querySelector('.blocos');
  const modelos = [
    {
      nome: 'MUX 2×1',
      forma: 'M76 10L164 32V122L76 144Z',
      entradas: [['I₀',49],['I₁',105],['S',184]],
      saidas: [['Y',77]],
      calcular: (i0,i1,s) => [s ? i1 : i0]
    },
    {
      nome: en ? '2-to-4 Decoder' : 'Decodificador 2×4',
      forma: 'M76 8H164V196H76Z',
      entradas: [['A₀',74],['A₁',130]],
      saidas: [['Y₀',30],['Y₁',78],['Y₂',126],['Y₃',174]],
      calcular: (a0,a1) => [0,1,2,3].map(i => Number(i === 2*a1+a0))
    },
    {
      nome: en ? 'Half Adder' : 'Meio somador',
      forma: 'M76 19H164V185H76Z',
      entradas: [['A',74],['B',130]],
      saidas: [['S',74],['Cout',130]],
      calcular: (a,b) => [a^b, a&b]
    },
    {
      nome: 'DEMUX 1×2',
      forma: 'M76 32L164 10V144L76 122Z',
      entradas: [['I',77],['S',184]],
      saidas: [['Y₀',49],['Y₁',105]],
      calcular: (i,s) => s ? [0,i] : [i,0]
    },
    {
      nome: en ? '4-to-2 Encoder' : 'Codificador 4×2',
      forma: 'M76 8H164V196H76Z',
      entradas: [['I₀',30],['I₁',78],['I₂',126],['I₃',174]],
      saidas: [['A₀',74],['A₁',130]],
      exclusiva: true,
      calcular: (i0,i1,i2,i3) => [i1|i3, i2|i3]
    },
    {
      nome: en ? '1-bit Full Adder' : 'Somador de 1 bit',
      forma: 'M76 19H164V185H76Z',
      entradas: [['A',46],['B',102],['Cin',158]],
      saidas: [['S',74],['Cout',130]],
      calcular: (a,b,c) => [(a+b+c)%2, Math.floor((a+b+c)/2)]
    }
  ];
  for (const {nome,forma,entradas,saidas,calcular,exclusiva} of modelos) {
    const grupo = document.createElement('div');
    grupo.className = 'porta';
    grupo.setAttribute('role','group');
    grupo.setAttribute('aria-label',nome);
    const valores = entradas.map(() => 0);
    if (exclusiva) valores[0] = 1;
    const fios = entradas.map(([id,y]) => id === 'S' ? 'M120 164V132' : 'M40 '+y+'H76')
      .concat(saidas.map(([,y]) => 'M164 '+y+'H206'));
    const botoes = entradas.map(([id,y]) =>
      '<button type="button" style="top:'+y+'px;left:'+(id==='S'?100:6)+'px" aria-label="'+
      (en?'Input ':'Entrada ')+id+'"></button>');
    const leds = saidas.map(([id,y]) =>
      '<output style="top:'+y+'px" aria-label="'+(en?'Output ':'Saída ')+id+'"></output>');
    const rotulos = entradas.map(([id,y]) => id==='S' ? [id,120,120] : [id,93,y])
      .concat(saidas.map(([id,y])=>[id,144,y]));
    grupo.innerHTML = '<h3>'+nome+'</h3><div class="circuito">'+
      '<svg viewBox="0 0 240 208" aria-hidden="true">'+
      fios.map(d=>'<path class="fio" d="'+d+'"/>').join('')+
      '<path d="'+forma+'"/><g text-anchor="middle" fill="#123865" stroke="none" font-size="14">'+
      rotulos.map(([id,x,y])=>'<text x="'+x+'" y="'+(y+5)+'">'+id+'</text>').join('')+
      '</g></svg>'+
      botoes.join('')+leds.join('')+'</div>';
    const controles = grupo.querySelectorAll('button');
    const luzes = grupo.querySelectorAll('output');
    const linhas = grupo.querySelectorAll('.fio');
    function atualizar() {
      const resultado = calcular(...valores);
      controles.forEach((botao,i) => {
        botao.textContent = valores[i];
        botao.setAttribute('aria-pressed', String(Boolean(valores[i])));
      });
      luzes.forEach((led,i) => {
        led.textContent = resultado[i];
        led.classList.toggle('ativo', Boolean(resultado[i]));
      });
      [...valores,...resultado].forEach((bit,i)=>linhas[i].classList.toggle('ativo',Boolean(bit)));
    }
    controles.forEach((botao,i)=>botao.addEventListener('click',()=>{
      if (exclusiva) valores.fill(0);
      valores[i] ^= 1;
      atualizar();
    }));
    atualizar();
    lista.append(grupo);
  }
  lista.parentElement.hidden = false;
})();
