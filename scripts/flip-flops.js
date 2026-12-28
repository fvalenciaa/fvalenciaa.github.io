(() => {
  const lista = document.querySelector('.latches');
  const en = document.documentElement.lang.startsWith('en');

  // null representa uma saída indefinida após uma borda inválida.
  function capturar(tipo, bits, q) {
    if (bits.EN === false) return q;
    if (tipo === 'D') return bits.D;
    const [a,b] = tipo === 'SR' ? [bits.S,bits.R] : [bits.J,bits.K];
    if (a && b) return tipo === 'SR' || q === null ? null : !q;
    if (a || b) return a;
    return q;
  }

  function montar(tipo, habilitavel) {
    const grupo = document.createElement('div');
    grupo.className = 'latch ff';
    const titulo = (en ? tipo+' Flip-Flop' : 'Flip-flop '+tipo) +
      (habilitavel ? (en ? ' with enable' : ' com enable') : '');
    grupo.setAttribute('role','group');
    grupo.setAttribute('aria-label',titulo);
    const nomes = [...tipo];
    if (habilitavel) nomes.push('EN');
    nomes.push('CLK');
    const bits = Object.fromEntries(nomes.map(id=>[id,false]));
    let q = false;
    const alturas = nomes.map((_,i)=>32+180*i/(nomes.length-1));
    const fios = alturas.map(y=>`<path class="sinal" d="M60 ${y}H112"/>`).join('');
    const rotulos = nomes.map((id,i)=>`<text x="${id==='CLK'?139:125}" y="${alturas[i]+5}">${id}</text>`).join('');
    const botoes = nomes.map((id,i)=>`<button type="button" aria-label="${id}" style="top:${alturas[i]/244*100}%">0</button>`).join('');
    grupo.innerHTML = `
      <h3>${titulo}</h3>
      <div class="esquema">
        <svg viewBox="0 0 360 244" aria-hidden="true">
          ${fios}
          <path class="sinal" d="M248 52H320"/>
          <path class="sinal" d="M248 192H320"/>
          <rect x="112" y="6" width="136" height="232" rx="4" fill="white"/>
          <path d="M112 201L126 212L112 223"/>
          <g fill="#123865" stroke="none" font-size="16" font-weight="bold">
            ${rotulos}
            <text x="220" y="57">Q</text>
            <text x="220" y="197">Q</text>
          </g>
          <path d="M220 180h13" stroke-width="2"/>
        </svg>
        ${botoes}
        <output aria-label="Q" style="top:21.31%"></output>
        <output aria-label="${en?'Inverted Q':'Q invertido'}" style="top:78.69%"></output>
      </div>
      <div class="estado" role="status"></div>`;
    const controles = grupo.querySelectorAll('button');
    const leds = grupo.querySelectorAll('output');
    const linhas = grupo.querySelectorAll('.sinal');
    const aviso = grupo.querySelector('.estado');
    function atualizar() {
      controles.forEach((botao,i)=>{
        const bit = bits[nomes[i]];
        botao.textContent = Number(bit);
        botao.setAttribute('aria-pressed',String(bit));
        linhas[i].classList.toggle('ativo',bit);
      });
      leds.forEach((led,i)=>{
        const alto = q !== null && (i===0 ? q : !q);
        led.textContent = q === null ? 'X' : Number(alto);
        led.classList.toggle('ativo',alto);
        linhas[nomes.length+i].classList.toggle('ativo',alto);
      });
      aviso.textContent = q !== null ? '' : en ? 'Invalid SR input at rising edge' : 'SR inválido na borda de subida';
    }
    controles.forEach((botao,i)=>botao.addEventListener('click',()=>{
      const id = nomes[i];
      bits[id] = !bits[id];
      if (id === 'CLK' && bits.CLK) q = capturar(tipo,bits,q);
      atualizar();
    }));
    atualizar();
    lista.append(grupo);
  }
  for (const tipo of ['SR','D','JK']) {
    montar(tipo,false);
    montar(tipo,true);
  }

  const blocos = document.querySelector('.blocos-sequenciais');
  function montarRegistrador(comEnable) {
    const grupo = document.createElement('div');
    grupo.className = 'latch ff registrador';
    const titulo = (en ? '4-bit Register' : 'Registrador de 4 bits') +
      (comEnable ? (en ? ' with enable' : ' com enable') : '');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', titulo);
    const dados = ['D3', 'D2', 'D1', 'D0'];
    const comando = comEnable ? ['EN', 'CLK'] : ['CLK'];
    const entradas = [...dados, ...comando];
    const bits = Object.fromEntries(entradas.map(id => [id, false]));
    const q = dados.map(() => false);
    const y = id => id === 'CLK' ? 190 : 130;
    grupo.innerHTML = `
      <h3>${titulo}</h3>
      <div class="esquema">
        <div class="vetor" role="group" aria-label="D[3:0]">
          ${dados.map(id => `<button type="button" aria-label="${id}" title="${id}"></button>`).join('')}
        </div>
        <svg viewBox="0 0 360 320" aria-hidden="true">
          ${comando.map(id => `<path class="sinal" d="M60 ${y(id)}H104"/>`).join('')}
          <path d="M180 54V94 M180 226V266" stroke-width="5"/>
          <path d="M171 81l18 -14 M171 253l18 -14"/>
          <rect x="104" y="94" width="152" height="132" rx="4" fill="white"/>
          <path d="M104 179L118 190L104 201"/>
          <g fill="#123865" stroke="none" font-size="16" font-weight="bold">
            <text x="195" y="78">4</text><text x="195" y="251">4</text>
            <text x="180" y="116" text-anchor="middle">D[3:0]</text>
            <text x="180" y="216" text-anchor="middle">Q[3:0]</text>
            ${comando.map(id => `<text x="${id==='CLK'?128:116}" y="${y(id)+5}">${id}</text>`).join('')}
          </g>
        </svg>
        ${comando.map(id => `<button type="button" aria-label="${id}" style="top:${y(id)/320*100}%"></button>`).join('')}
        <div class="vetor saidas" role="group" aria-label="Q[3:0]">
          ${dados.map(id => `<output aria-label="Q${id[1]}" title="Q${id[1]}"></output>`).join('')}
        </div>
      </div>`;
    const controles = grupo.querySelectorAll('button');
    const leds = grupo.querySelectorAll('output');
    const fios = grupo.querySelectorAll('.sinal');
    function atualizar() {
      controles.forEach((botao,i) => {
        const ativo = bits[entradas[i]];
        botao.textContent = Number(ativo);
        botao.setAttribute('aria-pressed', String(ativo));
      });
      comando.forEach((id,i) => fios[i].classList.toggle('ativo', bits[id]));
      leds.forEach((led,i) => {
        led.textContent = Number(q[i]);
        led.classList.toggle('ativo', q[i]);
      });
    }
    controles.forEach((botao,i) => botao.addEventListener('click', () => {
      const id = entradas[i];
      bits[id] = !bits[id];
      if (id === 'CLK' && bits.CLK && (!comEnable || bits.EN)) {
        dados.forEach((d,j) => { q[j] = bits[d]; });
      }
      atualizar();
    }));
    atualizar();
    blocos.append(grupo);
  }
  montarRegistrador(false);
  montarRegistrador(true);

  function montarContador(limite) {
    const grupo = document.createElement('div');
    grupo.className = 'latch ff registrador';
    const titulo = limite === 15
      ? (en ? '4-bit Binary Counter' : 'Contador binário de 4 bits')
      : (en ? '4-bit Decimal Counter' : 'Contador decimal de 4 bits');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', titulo);
    const entradas = ['CLR', 'EN', 'CLK'];
    const bits = { CLR: false, EN: false, CLK: false };
    let valor = 0;
    grupo.innerHTML = `
      <h3>${titulo}</h3>
      <div class="esquema">
        <svg viewBox="0 0 360 320" aria-hidden="true">
          ${entradas.map((_,i) => `<path class="sinal" d="M60 ${44+64*i}H104"/>`).join('')}
          <path class="sinal" d="M256 108H320"/>
          <path d="M180 226V266" stroke-width="5"/>
          <path d="M171 253l18 -14"/>
          <rect x="104" y="6" width="152" height="220" rx="4" fill="white"/>
          <path d="M104 161L118 172L104 183"/>
          <g fill="#123865" stroke="none" font-size="16" font-weight="bold">
            ${entradas.map((id,i) => `<text x="${id==='CLK'?128:116}" y="${49+64*i}">${id}</text>`).join('')}
            <text x="244" y="113" text-anchor="end">RCO</text>
            <text x="180" y="216" text-anchor="middle">Q[3:0]</text>
            <text x="195" y="251">4</text>
          </g>
        </svg>
        ${entradas.map((id,i) => `<button type="button" aria-label="${id}" style="top:${(44+64*i)/320*100}%"></button>`).join('')}
        <output aria-label="RCO" style="top:33.75%"></output>
        <div class="vetor saidas" role="group" aria-label="Q[3:0]">
          ${[3,2,1,0].map(i => `<output aria-label="Q${i}" title="Q${i}"></output>`).join('')}
        </div>
      </div>`;
    const controles = grupo.querySelectorAll('button');
    const leds = grupo.querySelectorAll('output');
    const fios = grupo.querySelectorAll('.sinal');
    function atualizar() {
      controles.forEach((botao,i) => {
        const ativo = bits[entradas[i]];
        botao.textContent = Number(ativo);
        botao.setAttribute('aria-pressed', String(ativo));
        fios[i].classList.toggle('ativo', ativo);
      });
      const rco = bits.EN && valor === limite;
      fios[3].classList.toggle('ativo', rco);
      leds.forEach((led,i) => {
        const ativo = i === 0 ? rco : Boolean(valor & (1 << (4-i)));
        led.textContent = Number(ativo);
        led.classList.toggle('ativo', ativo);
      });
    }
    controles.forEach((botao,i) => botao.addEventListener('click', () => {
      const id = entradas[i];
      bits[id] = !bits[id];
      if (bits.CLR) valor = 0;
      else if (id === 'CLK' && bits.CLK && bits.EN) valor = (valor + 1) % (limite + 1);
      atualizar();
    }));
    atualizar();
    blocos.append(grupo);
  }
  montarContador(15);
  montarContador(9);
  blocos.parentElement.hidden = false;

})();
