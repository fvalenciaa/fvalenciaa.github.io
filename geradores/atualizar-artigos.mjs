// Para atualizar a cópia offline, execute: node geradores/atualizar-artigos.mjs
import {readFileSync, writeFileSync} from 'node:fs';
const arquivo = nome => new URL('../' + nome, import.meta.url);
const ler = nome => readFileSync(arquivo(nome), 'utf8');
const dados = JSON.parse(ler('dados/artigos.json'));
const tipos = ['congressos','periodicos'];
const escapar = texto => texto.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
if (!dados.length || dados.some(a => !tipos.includes(a.tipo) || !Number.isInteger(a.ano) ||
  !a.titulo || !a.autores || !a.veiculo || (a.doi && !a.doi.startsWith('https://doi.org/'))))
  throw Error('Confira os campos de dados/artigos.json');
function render(a) {
  const titulo = escapar(a.titulo);
  const link = a.doi ? '<a href="'+escapar(a.doi)+'">'+titulo+'</a>' : titulo;
  return [
    '        <li>',
    '          <time>'+a.ano+'</time>',
    '          <div>',
    '            <h3>'+link+'</h3>',
    '            <p>'+escapar(a.autores)+'</p>',
    '            <cite>'+escapar(a.veiculo)+'</cite>',
    '          </div>',
    '        </li>'
  ].join('\n');
}
const paginas = ['artigos.html','artigos-en.html'].map(nome => {
  let html = ler(nome);
  for (const tipo of tipos) {
    const lista = dados.filter(a => a.tipo === tipo).sort((a,b)=>b.ano-a.ano);
    const inicio = html.indexOf('<section id="'+tipo+'">');
    const abertura = html.indexOf('<ol>',inicio);
    const fim = html.indexOf('</ol>',abertura);
    if (inicio<0 || abertura<0 || fim<0) throw Error('Seção ausente: '+tipo);
    html = html.slice(0,abertura+4)+'\n'+lista.map(render).join('\n')+'\n      '+html.slice(fim);
    html = html.replace(new RegExp('(href="#'+tipo+'">[^<]+)\\(\\d+\\)'), (_,prefixo)=>prefixo+'('+lista.length+')');
  }
  return [nome,html];
});
for (const [nome,html] of paginas) writeFileSync(arquivo(nome),html);
console.log(dados.length+' artigos por idioma');
