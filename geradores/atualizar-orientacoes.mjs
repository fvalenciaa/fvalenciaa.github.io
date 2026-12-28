import {readFileSync, writeFileSync} from 'node:fs';
const arquivo = nome => new URL('../' + nome, import.meta.url);
const ler = nome => readFileSync(arquivo(nome),'utf8').replace(/^\uFEFF/, '');
const dados = nome => JSON.parse(ler('dados/'+nome+'.json'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const quepe = ler('icones/quepe.svg').trim();
const alunos = dados('orientacoes');
const tipos = ['mestrado','iniciacao'];
const estados = ['andamento','concluidas'];
for (const a of alunos) {
  if (!a.nome || !tipos.includes(a.tipo) || !estados.includes(a.situacao)
      || (a.lattes && !/^\d{16}$/.test(a.lattes))
      || [a.inicio,a.fim].some(v=>v!=null && !/^\d{4}$/.test(v)))
    throw Error('Confira a orientação de '+a.nome);
}

function aluno(a) {
  let nome = (a.quepe ? quepe : '') + esc(a.nome);
  if (a.lattes) nome = '<a href="https://busca-cv-lattes.cnpq.br/curriculo/'+a.lattes+'">'+nome+'</a>';
  const anos = [...new Set([a.inicio,a.fim].filter(Boolean))];
  const datas = anos.map((ano,i)=>'<time datetime="'+ano+'"'+(i?' style="margin-left: 0"':'')+'>'+ano+'</time>').join('-');
  return '        <li>'+nome+(datas?' '+datas:'')+'</li>';
}

export function orientacoes(html, lista, en) {
  const titulos = en ? ['Master’s Students','Undergraduate Research Students'] :
    ['Alunos de Mestrado','Alunos de Iniciação Científica'];
  const blocos = estados.map(estado=>{
    const grupo = lista.filter(a=>a.situacao===estado).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    const contador = new RegExp('(value="'+estado+'"[^>]*><span>[^<]+)\\(\\d+\\)');
    if (!contador.test(html)) throw Error('Contador ausente: '+estado);
    html = html.replace(contador,(_,texto)=>texto+'('+grupo.length+')');
    const secoes = tipos.map((tipo,i)=>{
      const itens = grupo.filter(a=>a.tipo===tipo);
      if (!itens.length) return '';
      const id = estado==='andamento' ? tipo : tipo+'-concluidas';
      return ['    <section aria-labelledby="'+id+'">',
        '      <h2 id="'+id+'">'+titulos[i]+'</h2>', '      <ul class="alunos">',
        ...itens.map(aluno),'      </ul>','    </section>'].join('\n');
    }).filter(Boolean);
    if (!grupo.length) secoes.push(en?'      <p>No students in this category.</p>':'      <p>Nenhum aluno nesta categoria.</p>');
    return ['    <section id="'+estado+'">',...secoes,'    </section>'].join('\n');
  });
  const inicio = html.indexOf('    <section id="andamento">');
  const fim = html.indexOf('</main>',inicio);
  if (inicio<0 || fim<0) throw Error('Seções de orientação ausentes');
  return html.slice(0,inicio)+blocos.join('\n')+'\n  '+html.slice(fim);
}

const paginas = new Map();
for (const sufixo of ['','-en']) {
  const en = Boolean(sufixo);
  const o = 'orientacoes'+sufixo+'.html';
  paginas.set(o,orientacoes(ler(o),alunos,en));
}
for (const [nome,html] of paginas) writeFileSync(arquivo(nome),html);
console.log(alunos.length+' orientações por idioma');
