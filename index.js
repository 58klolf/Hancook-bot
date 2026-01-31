import {
    makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
    Browsers
} from '@whiskeysockets/baileys';
import pino from 'pino';
import express from 'express';
import { handleMessage } from './handler.js';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// رقم الهاتف المخصص للمستخدم
const PHONE_NUMBER = '967730403327';
const OWNER_JID = PHONE_NUMBER + '@s.whatsapp.net';

// إعداد خادم Express لضمان بقاء الخدمة نشطة على Render
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.status(200).json({ status: 'Hancock Bot is running', target_number: PHONE_NUMBER });
});

app.listen(PORT, () => {
    console.log(chalk.green(`✅ Server is running on port ${PORT}`));
    // Heartbeat mechanism to keep the process alive 24/7
    setInterval(() => {
        console.log(chalk.gray(`[HEARTBEAT] ${new Date().toISOString()}: Bot is active and monitoring...`));
    }, 5 * 60 * 1000); // Every 5 minutes
});

async function connectToWhatsApp() {
    console.log(chalk.cyan.bold('\n🧊 HANCOCK BOT - STARTING FOR ' + PHONE_NUMBER + ' 🧊\n'));
    
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['Hancock Bot', 'Chrome', '1.0.0'],
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
        },
        shouldIgnoreJid: (jid) => /status@broadcast/.test(jid),
        connectTimeoutMs: 60000,
        keepAliveIntervalMs: 15000,
    });

    // طلب كود الاقتران تلقائياً إذا لم تكن هناك جلسة نشطة
    if (!sock.authState.creds.registered) {
        console.log(chalk.yellow('⏳ Requesting Pairing Code for: ' + PHONE_NUMBER));
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(PHONE_NUMBER);
                console.log(chalk.white.bgGreen.bold('\n\n========================================='));
                console.log(chalk.white.bgGreen.bold('      YOUR WHATSAPP PAIRING CODE:       '));
                console.log(chalk.white.bgGreen.bold(`             ${code}             `));
                console.log(chalk.white.bgGreen.bold('=========================================\n\n'));
            } catch (err) {
                console.error('❌ Failed to request pairing code:', err);
            }
        }, 5000);
    }

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'connecting') {
            console.log(chalk.blue('⏳ Connecting to WhatsApp...'));
        }

        if (connection === 'open') {
            console.log(chalk.green.bold('\n✅ SUCCESS: Connected to ' + PHONE_NUMBER + '\n'));
            
            // إرسال رسالة ترحيبية للمالك عند نجاح الربط مع تأخير عشوائي
            setTimeout(async () => {
                try {
                    await sock.sendPresenceUpdate('composing', OWNER_JID);
                    await new Promise(r => setTimeout(r, 2000));
                    await sock.sendMessage(OWNER_JID, { 
                        text: `*🧊 تم ربط هانكوك بوت بنجاح! 🧊*\n\nمرحباً بك يا صاحب الرقم ${PHONE_NUMBER}\nالبوت الآن يعمل وجاهز لاستقبال أوامرك.\n\nاكتب *.مساعدة* لعرض قائمة الأوامر.` 
                    });
                    console.log(chalk.cyan('✅ Welcome message sent to owner.'));
                } catch (err) {
                    console.error('❌ Failed to send welcome message:', err);
                }
            }, 5000 + Math.random() * 5000);
        }

        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(chalk.red('❌ Connection closed.'));
            if (shouldReconnect) {
                console.log(chalk.yellow('🔄 Reconnecting...'));
                setTimeout(() => connectToWhatsApp(), 5000);
            }
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async (m) => {
        try {
            const message = m.messages[0];
            if (!message.message) return;
            
            // السماح بالرد على الرسائل حتى لو كانت من المالك لنفسه
            // سنقوم بإلغاء شرط message.key.fromMe إذا كانت الرسالة موجهة لنفس الرقم
            const isMe = message.key.fromMe;
            const isGroup = message.key.remoteJid.endsWith('@g.us');
            
            // إذا كانت الرسالة في الخاص ومنك لنفسك، سنعالجها
            if (isMe && isGroup) return; // نتجاهل رسائلنا في المجموعات لتجنب التكرار
            
            await handleMessage(sock, message, OWNER_JID, PHONE_NUMBER);
        } catch (error) {
            console.error('Error handling message:', error);
        }
    });

    return sock;
}

connectToWhatsApp().catch(err => {
    console.error(chalk.red('Fatal Error:'), err);
    process.exit(1);
});
