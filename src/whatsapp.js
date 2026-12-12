// Conexão com o WhatsApp (Baileys — gratuito, conecta via QR Code como o WhatsApp Web)
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } from 'baileys';
import qrcode from 'qrcode-terminal';
import pino from 'pino';

let sock = null;
let pronto = false;

export function conectarWhatsApp() {
  return new Promise(async (resolve) => {
    const { state, saveCreds } = await useMultiFileAuthState('sessao-whatsapp');
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
      version,
      auth: state,
      logger: pino({ level: 'silent' }),
      browser: Browsers.ubuntu('Achadinhos Bot'),
      markOnlineOnConnect: false,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
      if (qr) {
        console.log('\n📱 Escaneie o QR Code abaixo no WhatsApp do número do robô:');
        console.log('   WhatsApp > Configurações > Aparelhos conectados > Conectar um aparelho\n');
        qrcode.generate(qr, { small: true });
      }
      if (connection === 'open') {
        pronto = true;
        console.log('✅ WhatsApp conectado!');
        resolve(sock);
      }
      if (connection === 'close') {
        pronto = false;
        const code = lastDisconnect?.error?.output?.statusCode;
        if (code === DisconnectReason.loggedOut) {
          console.log('❌ Sessão desconectada pelo celular. Apague a pasta "sessao-whatsapp" e rode de novo para gerar outro QR.');
          process.exit(1);
        }
        console.log('🔄 Conexão caiu, reconectando em 5s...');
        setTimeout(() => conectarWhatsApp().then(resolve), 5000);
      }
    });
  });
}

export async function listarGrupos() {
  const grupos = await sock.groupFetchAllParticipating();
  return Object.values(grupos).map((g) => ({ id: g.id, nome: g.subject, membros: g.participants.length }));
}

export async function enviarProduto(grupoId, imagemUrl, legenda) {
  if (!pronto) throw new Error('WhatsApp não está conectado');
  try {
    await sock.sendMessage(grupoId, { image: { url: imagemUrl }, caption: legenda });
  } catch (e) {
    console.warn('Falha ao enviar com imagem, enviando só texto:', e.message);
    await sock.sendMessage(grupoId, { text: legenda });
  }
}
