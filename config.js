// ============================================================
//  CONFIGURAÇÕES DO ROBÔ DE ACHADINHOS — edite à vontade
// ============================================================

export default {
  // 'copiar'   → NÃO envia no WhatsApp: monta as ofertas do dia no CALENDARIO.html pra você copiar e colar
  // 'whatsapp' → envia sozinho no grupo nos horários
  modoEnvio: 'copiar',

  // (modo copiar) Que horas o robô monta as ofertas do dia. Se o PC ligar depois desse
  // horário, ele monta assim que ligar.
  horaDeGerar: '07:30',

  // Abrir o calendário no navegador quando as ofertas do dia ficarem prontas
  abrirCalendarioAutomaticamente: true,

  // Horários de postagem (fuso de Brasília). 1 oferta por horário = 4 ofertas por dia.
  horarios: ['09:00', '12:00', '18:00', '21:00'],

  // Quantos produtos em cada horário
  produtosPorEnvio: 1,

  // Intervalo entre uma mensagem e outra no mesmo horário (segundos)
  intervaloEntreMensagens: 40,

  // Palavras-chave que o robô usa para buscar ofertas na Shopee.
  // A cada envio ele sorteia algumas. Coloque o nicho do seu grupo.
  palavrasChave: [
    // Natal
    'decoração natal', 'enfeites natal', 'pisca pisca led', 'arvore de natal',
    'toalha mesa natal', 'presente natal', 'luzes natalinas',
    // Casa e decoração
    'decoração casa', 'organizador', 'tapete', 'cortina', 'jogo de cama',
    'luminaria led', 'porta retrato', 'almofada',
    // Utilidades domésticas
    'utensilios cozinha', 'potes hermeticos', 'organizador cozinha',
    'air fryer acessorios', 'escorredor', 'panela', 'garrafa termica',
    'limpeza casa', 'mop', 'cabide', 'organizador banheiro',
  ],

  // Quantas palavras-chave sortear por envio
  palavrasPorEnvio: 6,

  // Filtros de qualidade (o robô só manda o que passar em TODOS)
  filtros: {
    notaMinima: 4.6,        // nota do produto (0 a 5)
    vendasMinimas: 100,     // quantidade mínima vendida
    descontoMinimo: 15,     // % de desconto mínimo (0 = aceita sem desconto)
    precoMinimo: 10,        // R$
    precoMaximo: 300,       // R$
    comissaoMinima: 0.03,   // 0.03 = 3%
  },

  // Repetir produto depois de X dias (0 = NUNCA repetir)
  diasSemRepetir: 0,

  // Rodapé de todas as mensagens (deixe '' para não usar)
  rodape: '⚠️ _Preço e estoque podem mudar a qualquer momento._',

  // Nome do grupo (só aparece na legenda, opcional)
  nomeDoGrupo: 'Achadinhos',
};
