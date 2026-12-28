(() => {
  const lista = document.querySelector('.memorias');
  const en = document.documentElement.lang.startsWith('en');
  const indices = [3, 2, 1, 0];

  function montar(tipo, palavras) {
    const ram = tipo === 'RAM';
    const titulo = tipo + ' 4 × 4 bits';
    const enderecoBits = ['A1', 'A0'];
    const sinais = ram ? ['WE', 'CLK'] : [];
    const entradas = ram ? [...indices.map(i => 'D' + i), ...enderecoBits, ...sinais] : enderecoBits;
    const bits = Object.fromEntries(entradas.map(id => [id, 0]));
    const altura = i => 248 + i * 58;
    const grupo = document.createElement('div');
    grupo.className = 'latch ff registrador memoria';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', titulo);
    grupo.innerHTML = `
      <h3>${titulo}</h3>
      <div class="esquema">
        ${ram ? `<div class="vetor" role="group" aria-label="D[3:0]">
          ${indices.map(i => `<button type="button" aria-label="D${i}" title="D${i}"></button>`).join('')}
        </div>` : ''}
        <div class="vetor endereco" role="group" aria-label="A[1:0]">
          ${enderecoBits.map(id => `<button type="button" aria-label="${id}" title="${id}"></button>`).join('')}
        </div>
        <svg viewBox="-40 0 400 440" aria-hidden="true">
          <path d="M64 132H88" stroke-width="5"/>
          <path d="M70 141l12 -18"/>
          ${sinais.map((_,i) => `<path class="sinal" d="M20 ${altura(i)}H88"/>`).join('')}
          <rect x="88" y="82" width="244" height="276" rx="5" fill="white"/>
          ${ram ? '<path d="M88 295l14 11 -14 11 M210 54V82 M201 75l18 -14"/>' : ''}
          <path d="M210 358V390 M201 381l18 -14"/>
          <g fill="#123865" stroke="none" font-size="16" font-weight="bold">
            ${ram ? '<text x="225" y="73">4</text><text x="210" y="105" text-anchor="middle">D[3:0]</text>' : ''}
            <text x="71" y="118">2</text>
            <text x="98" y="137">A[1:0]</text>
            ${sinais.map((id,i) => `<text x="${id==='CLK'?108:100}" y="${altura(i)+5}">${id}</text>`).join('')}
            <text x="210" y="346" text-anchor="middle">Q[3:0]</text>
            <text x="225" y="380">4</text>
            <g text-anchor="middle" font-family="monospace">
              <text x="181" y="143">A</text><text x="265" y="143">Q</text>
              ${palavras.map((_,i) => `<g class="linha-memoria" transform="translate(0 ${155+40*i})">
                <rect x="154" width="156" height="35" rx="5"/>
                <text x="181" y="23">${i.toString(2).padStart(2,'0')}</text>
                <text class="palavra" x="265" y="23" letter-spacing="2"></text>
              </g>`).join('')}
            </g>
          </g>
        </svg>
        ${sinais.map((id,i) => `<button type="button" aria-label="${id}" style="top:${altura(i)/440*100}%"></button>`).join('')}
        <div class="vetor saidas" role="group" aria-label="Q[3:0]">
          ${indices.map(i => `<output aria-label="Q${i}" title="Q${i}"></output>`).join('')}
        </div>
      </div>`;
    const botoes = grupo.querySelectorAll('button');
    const fios = grupo.querySelectorAll('.sinal');
    const linhas = grupo.querySelectorAll('.linha-memoria');
    const valores = grupo.querySelectorAll('.palavra');
    const leds = grupo.querySelectorAll('output');
    const endereco = () => 2 * bits.A1 + bits.A0;

    function atualizar() {
      const a = endereco();
      botoes.forEach((botao,i) => {
        const bit = bits[entradas[i]];
        botao.textContent = bit;
        botao.setAttribute('aria-pressed', String(Boolean(bit)));
      });
      fios.forEach((fio,i) => fio.classList.toggle('ativo', Boolean(bits[sinais[i]])));
      linhas.forEach((linha,i) => {
        linha.classList.toggle('selecionada', i === a);
        valores[i].textContent = palavras[i];
      });
      leds.forEach((led,i) => {
        led.textContent = palavras[a][i];
        led.classList.toggle('ativo', palavras[a][i] === '1');
      });
    }
    botoes.forEach((botao,i) => botao.addEventListener('click', () => {
      const id = entradas[i];
      bits[id] ^= 1;
      if (id === 'CLK' && bits.CLK && bits.WE) {
        const anterior = palavras[endereco()];
        palavras[endereco()] = indices.map(j => bits['D' + j]).join('');
        if (anterior !== '1111' && palavras.every(palavra => palavra === '1111')) {
          document.dispatchEvent(new Event('terceira-chave'));
        }
      }
      atualizar();
    }));
    if (ram) {
      const nota = document.createElement('small');
      nota.textContent = en ? 'Write on the rising edge of CLK when WE = 1.'
        : 'Escrita na borda de subida de CLK com WE = 1.';
      grupo.append(nota);
    }
    lista.append(grupo);
    atualizar();
  }
  montar('ROM', ['0101', '1010', '1111', '0011']);
  montar('RAM', Array(4).fill('0000'));
  lista.parentElement.hidden = false;
})();
