(() => {
  const url = new URL(location.href);
  const chave = 'felipe-valencia-idioma';
  const atual = document.documentElement.lang.startsWith('pt') ? 'pt' : 'en';
  const valido = valor => valor === 'pt' || valor === 'en';
  const manual = url.searchParams.get('lang');
  let salvo;
  try {
    if (valido(manual)) localStorage.setItem(chave, manual);
    salvo = localStorage.getItem(chave);
  } catch {
    // Sem armazenamento, os links internos carregam a preferência.
  }

  const automatico = /^pt(-|$)/i.test(navigator.language) ? 'pt' : 'en';
  // Só a entrada sem nome de arquivo negocia o idioma. Links diretos são estáveis.
  const entrada = url.pathname.endsWith('/');
  const preferido = valido(salvo) ? salvo : automatico;
  const idioma = valido(manual) ? manual : entrada ? preferido : atual;
  const propagar = valido(manual) && (salvo !== manual || url.protocol === 'file:');

  if (valido(manual) && !propagar) url.searchParams.delete('lang');
  if (atual !== idioma) {
    const arquivo = url.pathname.split('/').pop() || 'index.html';
    const destino = arquivo.replace(/(-en)?\.html$/, idioma === 'en' ? '-en.html' : '.html');
    if (destino !== arquivo) {
      url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf('/') + 1) + destino;
      location.replace(url.href);
      return;
    }
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url.href);

  document.addEventListener('DOMContentLoaded', () => {
    for (const link of document.querySelectorAll('.idiomas a')) {
      const alvo = new URL(link.href);
      alvo.search = location.search;
      alvo.searchParams.set('lang', link.hreflang.split('-')[0]);
      link.href = alvo.href;
      link.addEventListener('click', () => { link.hash = location.hash; });
    }
    if (propagar) {
      for (const link of document.querySelectorAll('header nav a, .apoio a')) {
        const alvo = new URL(link.href);
        alvo.searchParams.set('lang', idioma);
        link.href = alvo.href;
      }
    }
  });
})();
