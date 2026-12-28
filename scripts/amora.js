const envelope = document.querySelector('.email-usp button');
const amora = document.querySelector('#amora');
let cliques = 0;
let prazo, saida;
function esconderAmora() {
  clearTimeout(saida);
  if (amora.contains(document.activeElement)) envelope.focus();
  amora.hidden = true;
}
envelope.addEventListener('click', () => {
  clearTimeout(prazo);
  prazo = setTimeout(() => { cliques = 0; }, 2500);
  if (++cliques < 3) return;
  cliques = 0;
  amora.hidden = false;
  clearTimeout(saida);
  saida = setTimeout(esconderAmora, 8000);
});
amora.querySelector('button').addEventListener('click', esconderAmora);
document.addEventListener('keydown', event => {
  if (!amora.hidden && event.key === 'Escape') esconderAmora();
});
