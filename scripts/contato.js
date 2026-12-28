const contato = document.querySelector('.contato');
const revelar = contato.querySelector('.revelar');
const copiar = contato.querySelector('.copiar');
const email = contato.querySelector('a');
const aviso = contato.querySelector('span');
const portugues = document.documentElement.lang === 'pt-BR';

revelar.addEventListener('click', () => {
  const endereco = ['fvalencia', ['usp', 'br'].join('.')].join('@');
  const assunto = portugues ? 'Interesse em orientação de Pós-Graduação' : 'Graduate supervision inquiry';
  email.textContent = endereco;
  email.href = 'mailto:' + endereco + '?subject=' + encodeURIComponent(assunto);
  revelar.hidden = true;
  email.hidden = copiar.hidden = false;
  email.focus();
});

copiar.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    aviso.textContent = portugues ? 'E-mail copiado!' : 'Email copied!';
  } catch {
    const selecao = window.getSelection();
    selecao.selectAllChildren(email);
    aviso.textContent = portugues ? 'Copie o endereço selecionado.' : 'Copy the selected address.';
  }
});
contato.hidden = false;
