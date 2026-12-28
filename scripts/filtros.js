const painel = document.querySelector('.filtros');
const ano = painel.querySelector('select');
const titulo = painel.querySelector('input');
const limpar = painel.querySelector('button');
const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const anos = new Set();
const secoes = Array.from(document.querySelectorAll('.publicacoes section'), secao => {
  const link = document.querySelector('.atalhos a[href="#' + secao.id + '"]');
  const nome = link.textContent.split(' (')[0];
  const vazio = document.createElement('p');
  vazio.textContent = document.documentElement.lang === 'pt-BR'
    ? 'Nenhum artigo encontrado nesta seção.' : 'No matching papers in this section.';
  secao.querySelector('ol').after(vazio);
  const artigos = Array.from(secao.querySelectorAll('li'), item => {
    const data = item.querySelector('time').textContent.trim();
    anos.add(data);
    return { item, data, nome: normalizar(item.querySelector('h3').textContent) };
  });
  return { artigos, link, nome, vazio };
});
for (const data of [...anos].sort((a, b) => b - a)) ano.add(new Option(data, data));

let buscaMiku = false;
function mostrarMiku(ativa) {
  if (ativa === buscaMiku) return;
  buscaMiku = ativa;
  document.querySelector('.miku')?.remove();
  if (!ativa) return;
  const surpresa = document.createElement('div');
  surpresa.className = 'miku';
  surpresa.setAttribute('aria-hidden', 'true');
  const imagem = document.createElement('img');
  imagem.alt = '';
  imagem.onload = () => {
    if (surpresa.isConnected) surpresa.classList.add('visivel');
  };
  imagem.onerror = () => surpresa.remove();
  surpresa.addEventListener('animationend', evento => {
    if (evento.target === surpresa && !evento.pseudoElement) surpresa.remove();
  });
  surpresa.append(imagem);
  document.body.append(surpresa);
  imagem.src = 'imagens/miku.png';
}

function filtrar() {
  const termo = normalizar(titulo.value);
  mostrarMiku(termo === 'miku' || termo === 'hatsune');
  for (const secao of secoes) {
    let total = 0;
    for (const artigo of secao.artigos) {
      artigo.item.hidden = (ano.value && artigo.data !== ano.value) || !artigo.nome.includes(termo);
      if (!artigo.item.hidden) total++;
    }
    secao.link.textContent = secao.nome + ' (' + total + ')';
    secao.vazio.hidden = total > 0;
  }
  limpar.disabled = !ano.value && !titulo.value;
}
ano.addEventListener('change', filtrar);
titulo.addEventListener('input', filtrar);
titulo.addEventListener('input', () => {
  const termo = normalizar(titulo.value);
  if (termo === 'esperanca' || termo === 'hope') {
    document.dispatchEvent(new Event('segunda-chave'));
  }
});
limpar.addEventListener('click', () => {
  ano.value = titulo.value = '';
  filtrar();
  titulo.focus();
});
window.addEventListener('pageshow', filtrar);
filtrar();
painel.hidden = false;
