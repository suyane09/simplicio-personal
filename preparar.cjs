// Gera arquivos estáticos locais para publicação. Não envia nada à hospedagem.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const dados = require('./dados.js');
const origem = nome => path.join(__dirname, nome);
const destino = nome => origem(path.join('publicar', nome));

let base;
try { base = new URL(process.argv[2] || dados.dominio); } catch {}
if (!base || base.protocol !== 'https:' || !base.hostname.includes('.') ||
    base.search || base.hash || base.username || base.password) {
  console.error('Informe em dados.js o domínio HTTPS autorizado, sem parâmetros nem fragmentos.');
  process.exit(1);
}
if (!base.pathname.endsWith('/')) base.pathname += '/';
const url = caminho => new URL(caminho, base).href;
const json = valor => JSON.stringify(valor, null, 2).replace(/</g, '\\u003c');
if (!/^[A-Za-z0-9._]{1,30}$/.test(dados.instagram)) throw Error('Revise o usuário do Instagram.');
const perfil = 'https://www.instagram.com/' + dados.instagram + '/';
dados.dominio = base.href;
dados.depoimentos = dados.depoimentos.filter(d => d.aprovado === true && (d.texto?.trim() || d.imagem));
const arquivos = [
  'site.css','site.js','marca.png','media/logo-simplicio.webp','media/Treino-EM.mp4','media/capa-corrida.webp',
  'media/treinador-corrida.webp','media/capa-musculacao.webp','media/corrida.webp',
  'media/resultado.webp','media/resultado-v6.webp','media/antes-v6.webp','media/depois-v6.webp','media/treino-em-social.jpg','media/evolucao-personal.webp','media/evolucao-1.webp','media/evolucao-2.webp','media/evolucao-3.webp','media/evolucao-4.webp','media/evolucao-5.webp','media/evolucao-6.webp','media/evolucao-7.webp','media/evolucao-8.webp',
  ...fs.readdirSync(origem('fonts')).filter(f => /\.(woff|txt)$/i.test(f)).map(f => 'fonts/' + f)
];
for (const d of dados.depoimentos) {
  if (!d.imagem) continue;
  if (!/^media\/[a-zA-Z0-9_.-]+\.webp$/i.test(d.imagem) || !(d.largura > 0 && d.altura > 0)) {
    throw Error('Use um WebP diretamente em media/, sem espaços no nome, com largura e altura.');
  }
  arquivos.push(d.imagem);
}
if (Object.values(dados.medicao).some(Boolean)) arquivos.push('medicao.js');
for (const f of arquivos) fs.accessSync(origem(f), fs.constants.R_OK);

const pessoa = url('#personal');
const schema = {
  '@context':'https://schema.org',
  '@graph': [
    {
      '@type':'Person', '@id':pessoa, url:base.href,
      alternateName:'@' + dados.instagram, jobTitle:'Personal trainer',
      brand:{'@type':'Brand',name:'Simplício Personal',logo:url('marca.png','media/logo-simplicio.webp')},
      image:url('media/treinador-corrida.webp'), sameAs:[perfil],
      knowsAbout:['Emagrecimento','Hipertrofia','Treino funcional','Preparação física para futebol']
    },
    ...dados.planos.map(p => ({
      '@type':'Service',name:p.nome, serviceType:p.nome, provider:{'@id':pessoa},
      url:url('#planos'), description:p.beneficios.filter(Boolean).join('. ')
    }))
  ]
};
const meta = [
  '<meta name="robots" content="index,follow,max-image-preview:large">',
  '<link rel="canonical" href="' + base.href + '">',
  '<meta property="og:url" content="' + base.href + '">',
  '<meta property="og:image" content="' + url('media/treino-em-social.jpg') + '">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<script type="application/ld+json">\n' + json(schema) + '\n  </script>'
].join('\n  ');
const html = fs.readFileSync(origem('index.html'),'utf8')
  .replace('<meta name="robots" content="noindex,nofollow">', () => meta)
  .replaceAll('https://www.instagram.com/treino_em/', perfil)
  .replaceAll('@treino_em', '@' + dados.instagram);
if (!html.includes('rel="canonical"') || html.includes('noindex')) throw Error('Revise os metadados do index.html.');

fs.mkdirSync(destino('media'), {recursive:true});
fs.mkdirSync(destino('fonts'), {recursive:true});
for (const arquivo of new Set(arquivos)) fs.copyFileSync(origem(arquivo), destino(arquivo));
fs.writeFileSync(destino('index.html'), html);
fs.writeFileSync(destino('dados.js'), 'const treinoEM = ' + json(dados) + ';\n');
fs.writeFileSync(destino('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
  base.href.replaceAll('&','&amp;') + '</loc></url></urlset>\n');
if (base.pathname === '/') {
  fs.writeFileSync(destino('robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + url('sitemap.xml') + '\n');
}
console.log('Produção preparada em publicar/ para ' + base.href + '. Nenhum arquivo foi enviado.');
