# Simplício Personal · V8

## Conferir a prévia

Extraia o ZIP inteiro e abra `index.html`. A raiz é a versão de revisão, com `noindex,nofollow`. Para ver os três espaços de depoimentos, acrescente `?previa=1#depoimentos` ao endereço de `index.html`. Sem a opção de prévia, a seção e o item do menu só aparecem se houver conteúdo aprovado.

Para testar em servidor local, execute `python -m http.server 8000 --bind 127.0.0.1` na pasta extraída e abra [a prévia](http://127.0.0.1:8000/index.html?previa=1). O acesso por arquivo também funciona. O bloqueio de indexação não restringe o acesso de quem tiver o link.

## Editar o conteúdo

Faça as alterações no **dados.js da raiz** e atualize a página.

- **Planos** — Edite `nome`, `mensal`, `anual`, `beneficios` e `botao`. Os valores são por mês, em reais, sem símbolo; `anual` é o valor mensal de quem fecha por um ano. Com `null`, aparece “R$ --/mês”. `destaque` deixa o botão branco.
- **Contato** — `artigo`, `formato` e `objetivo` vinculam o plano à mensagem. O formato pode ser `presencial` ou `online`. O objetivo pode ser `emagrecimento`, `hipertrofia`, `funcional` ou `soccer`. Omitir um campo deixa a escolha para o visitante. Mantenha o Instagram sem @. O WhatsApp só aparece com um número confirmado, com código do país, DDD e telefone, usando apenas dígitos. O visitante confirma o envio no aplicativo.
- **Depoimentos** — Preencha um bloco por relato autorizado. Texto ou imagem são necessários. Nome e objetivo são opcionais. Para imagens, use um WebP em `media/`, indique o caminho relativo sem espaços, dimensões em pixels e o tipo `foto` ou `print`. Marque `aprovado: true` apenas depois da autorização. Duplique um bloco para cadastrar mais relatos. Guarde material privado fora da pasta do site.
- **Medição** — Deixe `medicao` vazio se não houver IDs. Os campos são `ga4` (G-), `googleAds` (AW-), `metaPixel` e `clarity`. Antes de ativar, revise as permissões e desabilite a coleta automática de formulários e a correspondência avançada nos painéis. Na página, os serviços externos aguardam uma interação e a escolha explícita de permitir. A preferência pode ser alterada pelo rodapé. A integração não envia eventos personalizados com o objetivo ou a mensagem.

## Preparar a publicação

1. Preencha `dominio` no arquivo da raiz com a URL HTTPS definitiva da página, incluindo a subpasta se houver. Não inclua `index.html`, parâmetros nem âncoras.
2. Com Node.js instalado, abra um terminal na pasta extraída e execute `node preparar.cjs`. Não há pacotes para instalar. O comando só gera arquivos locais.
3. Confira e envie **apenas o conteúdo da pasta publicar/** à hospedagem. O servidor precisa apenas servir arquivos estáticos. Preserve as pastas `media/` e `fonts/`, inclusive as licenças. Se atualizar o site, gere uma pasta de saída limpa para não manter mídias retiradas de uso.

A saída habilita a indexação e inclui canonical, Open Graph, JSON-LD e sitemap. O arquivo robots.txt é gerado para o domínio raiz. A imagem social em JPEG tem 1200 × 630. As fotos da página continuam em WebP. Mantenha o único vídeo em `media/Treino-EM.mp4` e o crédito da Orbit Web.

Depois de publicar, confira o cartão do link no WhatsApp, os contatos reais e o PageSpeed Insights na URL autorizada. A prévia local permanece protegida contra indexação.
