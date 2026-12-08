// Busca de ícones em português: as etiquetas dos pacotes são em inglês, então cada palavra
// em PT (sem acento) vira os termos em inglês equivalentes. A palavra original também conta.
const RAW: Record<string, string> = {
  // casa, lugares
  casa: 'home house', lar: 'home house', predio: 'building', empresa: 'building briefcase company', loja: 'store shop',
  escola: 'school', hospital: 'hospital', igreja: 'church', fabrica: 'factory', escritorio: 'office building briefcase',
  mapa: 'map', local: 'map-pin location pin', localizacao: 'location map-pin pin gps', endereco: 'map-pin location address',
  pino: 'pin', bandeira: 'flag', mundo: 'globe world earth', globo: 'globe world', cidade: 'city building',
  // pessoas
  pessoa: 'user person', usuario: 'user person', pessoas: 'users people group', grupo: 'users group',
  equipe: 'users team group', perfil: 'user profile id', cliente: 'user customer', bebe: 'baby', crianca: 'child baby',
  homem: 'man male', mulher: 'woman female', familia: 'users family',
  // comunicação
  mensagem: 'message chat', chat: 'chat message', conversa: 'chat message conversation', email: 'mail email',
  correio: 'mail', carta: 'mail letter envelope', envelope: 'envelope mail', telefone: 'phone', celular: 'smartphone mobile phone device',
  ligar: 'phone call', ligacao: 'phone call', whatsapp: 'whatsapp message-circle chat', notificacao: 'bell notification',
  sino: 'bell', aviso: 'alert warning bell', enviar: 'send', compartilhar: 'share', comentario: 'comment message',
  microfone: 'mic microphone', som: 'volume sound speaker', alto: 'volume speaker',
  // dinheiro, comércio
  dinheiro: 'money cash dollar currency coin wallet', grana: 'money cash', moeda: 'coin currency', moedas: 'coins currency',
  carteira: 'wallet', cartao: 'credit-card card', pagamento: 'payment credit-card cash', pagar: 'payment pay',
  pix: 'qrcode qr', banco: 'bank building-bank', preco: 'tag price', etiqueta: 'tag label', desconto: 'discount percentage tag',
  porcentagem: 'percent percentage', carrinho: 'shopping-cart cart', compra: 'shopping cart bag', compras: 'shopping cart bag',
  sacola: 'shopping-bag bag', presente: 'gift', recibo: 'receipt', nota: 'receipt note invoice', fatura: 'invoice receipt',
  venda: 'sale shopping tag', vendas: 'chart sale trending', lucro: 'trending-up chart profit', investimento: 'chart trending-up coins',
  poupanca: 'piggy-bank savings', cofrinho: 'piggy-bank', cofre: 'safe vault', dolar: 'dollar currency', real: 'currency coin',
  // gráficos, trabalho
  grafico: 'chart graph', graficos: 'chart graph', estatistica: 'chart stats analytics', relatorio: 'report file chart',
  painel: 'dashboard layout gauge', crescimento: 'trending-up growth chart', meta: 'target goal', objetivo: 'target goal',
  alvo: 'target', calendario: 'calendar', agenda: 'calendar schedule', data: 'calendar date', relogio: 'clock time watch',
  tempo: 'clock time timer', horario: 'clock time', cronometro: 'timer stopwatch', ampulheta: 'hourglass',
  trabalho: 'briefcase work', maleta: 'briefcase', tarefa: 'checklist task list-check', lista: 'list', documento: 'file document',
  arquivo: 'file', arquivos: 'files folder', pasta: 'folder', papel: 'file paper', contrato: 'file-signature contract file',
  assinatura: 'signature pen', caneta: 'pen pencil', lapis: 'pencil edit', editar: 'edit pencil pen', escrever: 'pencil pen write',
  livro: 'book', livros: 'books library', estudo: 'book school graduation', diploma: 'certificate graduation', certificado: 'certificate award',
  // ações / interface
  seta: 'arrow', setas: 'arrows', direita: 'right', esquerda: 'left', cima: 'up', baixo: 'down', voltar: 'arrow-left back undo',
  proximo: 'arrow-right next chevron', avancar: 'arrow-right forward', subir: 'arrow-up upload', descer: 'arrow-down',
  mais: 'plus add', adicionar: 'plus add', menos: 'minus', fechar: 'x close', sair: 'logout log-out exit door',
  entrar: 'login log-in enter', buscar: 'search', busca: 'search', pesquisar: 'search', lupa: 'search zoom',
  filtro: 'filter', configuracao: 'settings gear cog', configuracoes: 'settings gear', ajuste: 'adjustments settings sliders',
  engrenagem: 'settings gear cog', menu: 'menu', inicio: 'home', baixar: 'download', download: 'download', upload: 'upload',
  nuvem: 'cloud', link: 'link', copiar: 'copy', colar: 'clipboard paste', lixo: 'trash', lixeira: 'trash delete', apagar: 'trash delete eraser',
  salvar: 'save device-floppy', atualizar: 'refresh reload rotate', recarregar: 'refresh reload', girar: 'rotate',
  visivel: 'eye', ver: 'eye view', olho: 'eye', esconder: 'eye-off', oculto: 'eye-off hidden', imprimir: 'printer print',
  ok: 'check', certo: 'check', confirmar: 'check confirm', marcado: 'check square-check', errado: 'x close',
  erro: 'alert error x', alerta: 'alert warning triangle', atencao: 'alert warning', ajuda: 'help question', duvida: 'help question',
  pergunta: 'help question', informacao: 'info', info: 'info', bloqueado: 'lock', cadeado: 'lock padlock', senha: 'key lock password',
  chave: 'key', seguro: 'shield lock secure', seguranca: 'shield security lock', protecao: 'shield', escudo: 'shield',
  mao: 'hand', clique: 'click pointer hand', cursor: 'pointer cursor mouse', tocar: 'hand-click touch', joinha: 'thumbs-up like',
  curtir: 'heart like thumbs-up', gostei: 'thumbs-up like', descurtir: 'thumbs-down',
  // mídia
  foto: 'photo image camera', fotos: 'photo image gallery', imagem: 'image photo picture', camera: 'camera',
  video: 'video movie film', filme: 'movie film', play: 'play', tocar_video: 'play', pausa: 'pause', musica: 'music',
  fone: 'headphones headset', galeria: 'gallery photo images', tela: 'monitor screen desktop', computador: 'computer desktop device',
  notebook: 'laptop', tablet: 'tablet device', televisao: 'tv device', jogo: 'game controller', controle: 'gamepad controller',
  // natureza, clima
  sol: 'sun', lua: 'moon', estrela: 'star', estrelas: 'stars sparkles', brilho: 'sparkles sparkle shine', nuvens: 'cloud',
  chuva: 'cloud-rain rain', neve: 'snow snowflake', vento: 'wind', fogo: 'flame fire', agua: 'droplet water', gota: 'droplet drop',
  folha: 'leaf', arvore: 'tree', planta: 'plant leaf', flor: 'flower', raio: 'bolt lightning zap', energia: 'bolt zap energy battery',
  bateria: 'battery', luz: 'bulb light lamp', lampada: 'bulb lightbulb lamp', ideia: 'bulb idea lightbulb', claro: 'sun light',
  escuro: 'moon dark', temperatura: 'temperature thermometer', terra: 'globe earth', montanha: 'mountain', praia: 'beach umbrella',
  // transporte
  carro: 'car', moto: 'motorbike motorcycle', bicicleta: 'bike bicycle', onibus: 'bus', caminhao: 'truck', entrega: 'truck delivery package',
  frete: 'truck delivery shipping', aviao: 'plane airplane', viagem: 'plane travel luggage', navio: 'ship boat', trem: 'train',
  pacote: 'package box', caixa: 'box package archive', foguete: 'rocket', combustivel: 'gas-station fuel',
  // saúde, esporte
  saude: 'heart health heartbeat medical', coracao: 'heart', medico: 'stethoscope medical doctor', remedio: 'pill medicine',
  vacina: 'vaccine syringe', hospitalar: 'hospital first-aid', dente: 'dental tooth', academia: 'barbell dumbbell gym', peso: 'barbell weight scale',
  corrida: 'run running', correr: 'run running', esporte: 'ball sport', futebol: 'soccer ball football', bola: 'ball',
  trofeu: 'trophy award', premio: 'award trophy medal', medalha: 'medal award', coroa: 'crown', diamante: 'diamond gem',
  // comida
  comida: 'food tools-kitchen utensils', restaurante: 'tools-kitchen utensils restaurant', cafe: 'coffee cup', copo: 'cup glass',
  bebida: 'drink cup glass', cerveja: 'beer', vinho: 'wine glass', pizza: 'pizza', bolo: 'cake', fruta: 'apple fruit',
  maca: 'apple', hamburguer: 'burger hamburger', sorvete: 'ice-cream', pao: 'bread',
  // outros
  codigo: 'code', programacao: 'code terminal', terminal: 'terminal', banco_de_dados: 'database', dados: 'database data',
  servidor: 'server', wifi: 'wifi wireless', internet: 'world globe wifi', robo: 'robot', ia: 'robot sparkles ai brain',
  cerebro: 'brain', inteligencia: 'brain bulb', magica: 'wand magic sparkles', varinha: 'wand', paleta: 'palette color',
  cor: 'palette color', pincel: 'brush paint', tinta: 'paint bucket', ferramenta: 'tool wrench hammer', ferramentas: 'tools',
  martelo: 'hammer', chave_inglesa: 'wrench', casa_inteligente: 'home smart', cachorro: 'dog', gato: 'cat', animal: 'paw pet',
  pet: 'paw pet dog cat', pata: 'paw', festa: 'confetti party', aniversario: 'cake birthday gift', amor: 'heart love',
  sorriso: 'mood-smile smile happy', feliz: 'smile happy', triste: 'mood-sad sad', rosto: 'face mood', emoji: 'mood face smile',
  qrcode: 'qrcode qr', qr: 'qrcode', codigo_de_barras: 'barcode', instagram: 'instagram', facebook: 'facebook',
  youtube: 'youtube', linkedin: 'linkedin', tiktok: 'tiktok', twitter: 'twitter x', x: 'x twitter',
  rede: 'network share', redes: 'social share', social: 'social share users', medidor: 'gauge meter', velocidade: 'gauge speed rocket',
  rapido: 'bolt fast zap rocket', grafico_pizza: 'chart-pie pie', pizza_grafico: 'chart-pie', barras: 'chart-bar bars',
  linha: 'line chart-line', quadrado: 'square', circulo: 'circle', triangulo: 'triangle', forma: 'shape', formas: 'shapes',
  estrela_cadente: 'sparkles', selo: 'badge seal certificate', verificado: 'badge-check verified rosette', garantia: 'shield-check guarantee badge',
  suporte: 'headset support lifebuoy help', atendimento: 'headset support message', boia: 'lifebuoy',
  impressao_digital: 'fingerprint', digital: 'fingerprint', foco: 'focus target', zoom: 'zoom search', grade: 'grid layout',
  layout: 'layout', camadas: 'layers stack', pilha: 'stack layers', marcador: 'bookmark', favorito: 'bookmark star heart',
  // bichos e natureza (usado também pela IA para achar formas prontas)
  vaca: 'cow', boi: 'cow bull', touro: 'cow bull', bezerro: 'cow', leite: 'milk cow', cavalo: 'horse',
  porco: 'pig piggy', galinha: 'chicken egg bird', ovelha: 'sheep', passaro: 'bird', peixe: 'fish', coelho: 'rabbit',
  urso: 'bear', abelha: 'bee', borboleta: 'butterfly', tartaruga: 'turtle', cobra: 'snake', leao: 'lion',
  tigre: 'tiger', elefante: 'elephant', barco: 'boat ship',
};

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const PT: Record<string, string[]> = Object.fromEntries(
  Object.entries(RAW).map(([k, v]) => [strip(k.replace(/_/g, ' ')), v.split(/\s+/)])
);
const KEYS = Object.keys(PT);

/** Each word of the query → the set of terms (pt original + english) that count as a hit for it. */
export function expandQuery(q: string): string[][] {
  const text = strip(q);
  if (!text) return [];
  // multi-word dictionary entries first ("banco de dados")
  const out: string[][] = [];
  let rest = text;
  for (const k of KEYS) if (k.includes(' ') && rest.includes(k)) {
    out.push([k, ...PT[k]]);
    rest = rest.replace(k, ' ');
  }
  for (const w of rest.split(/\s+/).filter(Boolean)) {
    const terms = new Set<string>([w]);
    PT[w]?.forEach((t) => terms.add(t));
    // "dinh" → dinheiro…; "graf" → grafico…
    if (w.length >= 3) for (const k of KEYS) if (k.startsWith(w)) PT[k].forEach((t) => terms.add(t));
    out.push([...terms]);
  }
  return out;
}
export const normalize = strip;
