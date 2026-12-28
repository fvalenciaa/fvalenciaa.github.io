(() => {
  const secoes = [...document.querySelectorAll('main .logica')];
  const menu = document.createElement('div');
  menu.className = 'situacao secoes-circuitos';
  menu.setAttribute('role', 'radiogroup');
  menu.setAttribute('aria-label', document.documentElement.lang.startsWith('en')
    ? 'Circuit categories' : 'Categorias de circuitos');

  function selecionar(ativa) {
    for (const secao of secoes) secao.hidden = secao !== ativa;
  }

  for (const secao of secoes) {
    const titulo = secao.querySelector('h2');
    secao.id = 'secao-' + titulo.id;
    const rotulo = document.createElement('label');
    const opcao = document.createElement('input');
    opcao.type = 'radio';
    opcao.name = 'categoria-circuito';
    opcao.value = titulo.id;
    opcao.autocomplete = 'off';
    opcao.checked = secao === secoes[0];
    opcao.setAttribute('aria-controls', secao.id);
    opcao.addEventListener('change', () => selecionar(secao));
    const texto = document.createElement('span');
    texto.textContent = titulo.textContent;
    rotulo.append(opcao, texto);
    menu.append(rotulo);
  }
  selecionar(secoes[0]);
  secoes[0].before(menu);
})();
