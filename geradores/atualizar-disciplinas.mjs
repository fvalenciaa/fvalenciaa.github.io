import {readFileSync, writeFileSync} from 'node:fs';
const arquivo = nome => new URL('../' + nome, import.meta.url);
const ler = nome => readFileSync(arquivo(nome),'utf8').replace(/^\uFEFF/, '');
const dados = nome => JSON.parse(ler('dados/'+nome+'.json'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cursos = dados('disciplinas');
for (const c of cursos) {
  if (!c.codigo || !c.pt || !c.en || !['Graduação','Pós-Graduação'].includes(c.nivel)
      || !c.url.startsWith('https://')) throw Error('Confira a disciplina '+c.codigo);
}
function disciplina(c, en) {
  const nivel = en ? (c.nivel === 'Graduação' ? 'Undergraduate' : 'Graduate') : c.nivel;
  return '        <li><a href="'+esc(c.url)+'"><strong>'+esc(c.codigo)+'</strong> <span>'+
    esc(en ? c.en : c.pt)+'</span></a><small>'+nivel+'</small></li>';
}

const paginas = new Map();
for (const sufixo of ['','-en']) {
  const en = Boolean(sufixo);
  const d = 'disciplinas'+sufixo+'.html';
  const html = ler(d);
  const padrao = /<ul class="disciplinas">[\s\S]*?<\/ul>/;
  if (!padrao.test(html)) throw Error('Lista ausente em '+d);
  paginas.set(d,html.replace(padrao,()=>'<ul class="disciplinas">\n'+cursos.map(c=>disciplina(c,en)).join('\n')+'\n      </ul>'));
}
for (const [nome,html] of paginas) writeFileSync(arquivo(nome),html);
console.log(cursos.length+' disciplinas por idioma');
