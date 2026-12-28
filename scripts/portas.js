const portas = [
  {nome: document.documentElement.lang.startsWith('en') ? 'WIRE' : 'FIO', calcular: a => a, corpo: ''},
  {nome: 'AND', calcular: (a,b) => a && b, corpo: '<path d="M82 16H117A36 36 0 0 1 117 88H82Z"/>'},
  {nome: 'OR', calcular: (a,b) => a || b, corpo: '<path d="M73 16Q134 14 158 52Q134 90 73 88Q101 52 73 16Z"/>'},
  {nome: 'XOR', calcular: (a,b) => a !== b, corpo: '<path fill="none" d="M65 16Q93 52 65 88"/><path d="M75 16Q136 14 160 52Q136 90 75 88Q103 52 75 16Z"/>'}
];

const inversas = ['NAND', 'NOR', 'XNOR'];
portas.push({nome: 'NOT', calcular: a => !a, corpo: '<path d="M83 16L145 52L83 88Z"/><circle cx="152" cy="52" r="7"/>'});
for (const [i, nome] of inversas.entries()) {
  const base = portas[i + 1];
  const centro = [160, 165, 167][i];
  portas.push({
    nome,
    calcular: (a,b) => !base.calcular(a,b),
    corpo: base.corpo + '<circle cx="' + centro + '" cy="52" r="7"/>'
  });
}
const area = document.querySelector('.logica');
const ingles = document.documentElement.lang.startsWith('en');
for (const {nome, calcular, corpo} of portas) {
  const grupo = document.createElement('div');
  grupo.className = 'porta';
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', nome);
  const alturas = !corpo || nome === 'NOT' ? [52] : [28, 76];
  const fios = alturas.map(y => '<path class="fio" d="M55 '+y+'H'+(corpo ? 98 : 149)+'"/>').join('');
  const botoes = alturas.map((y,i) => {
    const letra = i ? 'B' : 'A';
    const rotulo = (ingles ? 'Input ' : 'Entrada ') + letra;
    return '<button type="button" style="top:'+y+'px" aria-label="'+rotulo+'"><span>'+letra+'</span><b>0</b></button>';
  }).join('');
  grupo.innerHTML = '<h3>'+nome+'</h3><div class="circuito">' +
    '<svg viewBox="0 0 240 104" aria-hidden="true">'+fios+
    '<path class="fio" d="M149 52H211"/>'+corpo+'</svg>'+botoes+
    '<output aria-live="polite"></output></div>';
  const entradas = [...grupo.querySelectorAll('button')];
  const linhas = grupo.querySelectorAll('.fio');
  const saida = grupo.querySelector('output');
  const valores = alturas.map(() => false);
  function atualizar() {
    entradas.forEach((botao,i) => {
      botao.setAttribute('aria-pressed', String(valores[i]));
      botao.querySelector('b').textContent = Number(valores[i]);
      linhas[i].classList.toggle('ativo', valores[i]);
    });
    const resultado = calcular(...valores);
    linhas[entradas.length].classList.toggle('ativo', resultado);
    saida.classList.toggle('ativo', resultado);
    saida.textContent = Number(resultado);
    saida.setAttribute('aria-label', nome + (ingles ? ' output ' : ' saída ') + Number(resultado));
  }
  entradas.forEach((botao,i) => botao.addEventListener('click', () => {
    valores[i] = !valores[i];
    atualizar();
  }));
  atualizar();
  area.querySelector('.circuitos').append(grupo);
}
area.hidden = false;
