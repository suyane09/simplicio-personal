// Edite aqui. Deixe em branco tudo que ainda não foi confirmado.
const treinoEM = {
  dominio: '',   // URL pública completa, com https:// (pode incluir subpasta)
  instagram: 'simplicio_personal',
  whatsapp: '5511945914108',  // somente dígitos, com código do país e DDD
  medicao: { ga4: '', googleAds: '', metaPixel: '', clarity: '' },

  // Valor POR MÊS em reais (número) ou null. 'anual' é o valor mensal no plano anual.
  planos: [
    {
      nome: 'Personal presencial', artigo: 'no', formato: 'presencial',
      mensal: null, anual: null, destaque: false,
      beneficios: [
        'Acompanhamento presencial',
        'Treino com foco no seu objetivo',
        'Ajustes de carga e ritmo'
      ],
      botao: 'Quero este plano'
    },
    {
      nome: 'Consultoria online', artigo: 'na', formato: 'online',
      mensal: null, anual: null, destaque: true,
      beneficios: [
        'Acompanhamento a distância',
        'Treino adaptado à sua rotina',
        'Ajustes a partir do seu retorno'
      ],
      botao: 'Quero este plano'
    },
    {
      nome: 'Personal Soccer', artigo: 'no', objetivo: 'soccer',
      mensal: null, anual: null, destaque: false,
      beneficios: [
        'Preparação física para o futebol',
        'Planejamento entre treinos e jogos',
        'Ajustes conforme a recuperação'
      ],
      botao: 'Quero este plano'
    }
  ],

  // Inclua somente relatos e imagens autorizados. Repita o bloco para incluir outros.
  // Imagem opcional em WebP. tipo: 'foto' ou 'print'. Informe as dimensões reais.
  depoimentos: [
    { aprovado: false, texto: '', nome: '', objetivo: '', imagem: '', tipo: 'foto', largura: 0, altura: 0 },
    { aprovado: false, texto: '', nome: '', objetivo: '', imagem: '', tipo: 'foto', largura: 0, altura: 0 },
    { aprovado: false, texto: '', nome: '', objetivo: '', imagem: '', tipo: 'print', largura: 0, altura: 0 }
  ]
};

if (typeof module !== 'undefined') module.exports = treinoEM;
