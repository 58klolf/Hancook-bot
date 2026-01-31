import fs from 'fs';
import path from 'path';

const DATA_DIR = './data';
const USERS_DB = path.join(DATA_DIR, 'users.json');
const GAMES_DB = path.join(DATA_DIR, 'games.json');
const AUTH_DB = path.join(DATA_DIR, 'authorized.json');
const SETTINGS_DB = path.join(DATA_DIR, 'settings.json');

function initDB() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(USERS_DB)) fs.writeFileSync(USERS_DB, JSON.stringify({}));
    if (!fs.existsSync(GAMES_DB)) fs.writeFileSync(GAMES_DB, JSON.stringify({}));
    if (!fs.existsSync(AUTH_DB)) fs.writeFileSync(AUTH_DB, JSON.stringify([]));
    if (!fs.existsSync(SETTINGS_DB)) fs.writeFileSync(SETTINGS_DB, JSON.stringify({ active: true }));
}

const getDB = (file) => { initDB(); try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return file.endsWith('json') ? {} : []; } };
const saveDB = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

const footer = "\n*『𝑭.𝑹.𝑺⊰❄️⊱𝑭𝑹𝑶𝑺𝑻』*";

const shopItems = [
    { id: 1, name: "💎 ماسة زرقاء", price: 50000 },
    { id: 2, name: "⚔️ سيف هانكوك", price: 30000 },
    { id: 3, name: "🛡️ درع فولاذي", price: 20000 },
    { id: 4, name: "🏎️ سيارة رياضية", price: 100000 },
    { id: 5, name: "🏰 قصر ملكي", price: 500000 },
    { id: 6, name: "🚁 مروحية خاصة", price: 250000 },
    { id: 7, name: "📱 آيفون 15 برو", price: 15000 },
    { id: 8, name: "⌚ ساعة رولكس", price: 25000 },
    { id: 9, name: "🏍️ دراجة نارية", price: 10000 },
    { id: 10, name: "🕶️ نظارة شمسية", price: 2000 }
];

const jobs = ["طيار", "مبرمج", "طبيب", "مهندس", "عامل", "تاجر", "مدرس"];
const animeChars = ["ناروتو", "لوفي", "زورو", "سانجي", "إيتاتشي", "ليفاي", "ميكاسا", "إيرين", "غوكو", "فيجيتا", "ريك", "ديريل", "نيغان", "ميشون", "هانكوك", "ساسكي", "مادارا", "كاكاشي", "غارا", "هيناتا", "نامي", "روبين", "ايس", "سابو", "تيتش", "شانكس", "دوفلامينغو", "لاو", "كيد", "باغي", "غون", "كيلوا", "كورابيكا", "يوريو", "هيسوكا", "نيتيرو", "ميرويم", "سايتاما", "جينوس", "تاتسوماكي", "تانجيرو", "نيزوكو", "زينيتسو", "إينوسكي", "رينغوكو", "موزان", "غيو", "شينوبو", "كانروجي", "أوزوي", "غلين", "كارل", "شين", "ماغي", "ساشا", "أبراهام", "يوجين", "روزيتا", "جوديث", "ألفا"];

function checkWinner(board) {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (let line of lines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    if (board.every(cell => cell === 'X' || cell === 'O')) return 'tie';
    return null;
}

function renderBoard(board) {
    const emojis = { 'X': '❌', 'O': '⭕', '1': '1️⃣', '2': '2️⃣', '3': '3️⃣', '4': '4️⃣', '5': '5️⃣', '6': '6️⃣', '7': '7️⃣', '8': '8️⃣', '9': '9️⃣' };
    let res = '';
    for (let i = 0; i < 9; i++) {
        res += emojis[board[i]];
        if ((i + 1) % 3 === 0) res += '\n';
    }
    return res;
}

const commands = {
    'سماح': { category: 'المالك', handler: async (sock, m, args) => {
        let target = m.message?.extendedTextMessage?.contextInfo?.participant || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
        if (!target) return m.reply('❌ رد على الرسالة أو منشن الشخص لمنحه الصلاحية');
        let auth = getDB(AUTH_DB);
        if (!auth.includes(target)) { auth.push(target); saveDB(AUTH_DB, auth); m.reply(`✅ تم منح الصلاحية لـ @${target.split('@')[0]}`, { mentions: [target] }); }
        else { m.reply('⚠️ هذا الشخص لديه صلاحية بالفعل'); }
    }},
    'سحب': { category: 'المالك', handler: async (sock, m, args) => {
        let target = m.message?.extendedTextMessage?.contextInfo?.participant || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
        if (!target) return m.reply('❌ رد على الرسالة أو منشن الشخص لسحب الصلاحية');
        let auth = getDB(AUTH_DB);
        auth = auth.filter(id => id !== target);
        saveDB(AUTH_DB, auth); m.reply(`✅ تم سحب الصلاحية من @${target.split('@')[0]}`, { mentions: [target] });
    }},
    'شحن': { category: 'المالك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        if (isNaN(amount)) return m.reply('❌ حدد المبلغ');
        let users = getDB(USERS_DB);
        if (!users[sender]) users[sender] = { wallet: 0, balance: 0, items: [] };
        users[sender].balance += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم شحن ${amount}$ لحسابك البنكي`);
    }},
    'ق': { category: 'المالك', handler: async (sock, m) => {
        const auth = getDB(AUTH_DB);
        if (auth.length === 0) return m.reply('⚠️ لا يوجد أشخاص مضافون في قائمة الصلاحية حالياً.');
        let list = '*📋 قائمة أصحاب الصلاحية (النخبة):*\n\n';
        auth.forEach((id, i) => {
            list += `${i + 1} - @${id.split('@')[0]}\n`;
        });
        list += `\n${footer}`;
        m.reply(list, { mentions: auth });
    }},
    'ترقية': { category: 'المالك', handler: async (sock, m, args) => {
        let target = m.message?.extendedTextMessage?.contextInfo?.participant || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
        if (!target) return m.reply('❌ رد على رسالة الشخص لترقيته لمالك');
        const targetNum = target.split('@')[0];
        let auth = getDB(AUTH_DB);
        if (!auth.includes(target)) { auth.push(target); saveDB(AUTH_DB, auth); }
        m.reply(`✅ تم منح @${targetNum} صلاحيات المالك الكاملة!`, { mentions: [target] });
    }},
    'شغ': { category: 'المالك', handler: async (sock, m) => { saveDB(SETTINGS_DB, { active: true }); m.reply('✅ تم تشغيل استجابة البوت'); } },
    'قف': { category: 'المالك', handler: async (sock, m) => { saveDB(SETTINGS_DB, { active: false }); m.reply('🛑 تم إيقاف استجابة البوت'); } },

    'بوا': { category: 'النظام', handler: async (sock, m, args, sender, ownerNum) => {
        let help = `*🧊 هانكوك بوت - الأوامر 🧊*\n\n`;
        const categories = {};
        for (const c in commands) {
            const cat = commands[c].category;
            if (!categories[cat]) categories[cat] = [];
            categories[cat].push(`*.${c}*`);
        }
        for (const cat in categories) {
            help += `*⦏ ${cat} ⦐*\n${categories[cat].join(' , ')}\n\n`;
        }
        m.reply(help + footer);
    }},
    'المطور': { category: 'النظام', handler: async (sock, m, args, sender, ownerNum) => {
        m.reply(`*👤 معلومات المطور*\n\nالاسم: بوراشد\nالرقم: ${ownerNum}${footer}`);
    }},

    'انش': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        if (users[sender]?.accNum) return m.reply(`⚠️ لديك حساب بالفعل: ${users[sender].accNum}`);
        const acc = Math.floor(100000 + Math.random() * 900000);
        users[sender] = { accNum: acc, wallet: 1000, balance: 0, items: [], lastSalary: 0, lastInvest: 0 };
        saveDB(USERS_DB, users); m.reply(`✅ تم إنشاء حساب بنكي مميز!\nرقم الحساب: ${acc}\nهدية افتتاح: 1000$`);
    }},
    'مح': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        m.reply(`👛 محفظتك: ${users[sender]?.wallet || 0}$`);
    }},
    'حس': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        const u = users[sender];
        if (!u?.accNum) return m.reply('❌ ليس لديك حساب. اكتب .انش');
        m.reply(`🏦 *تفاصيل الحساب*\n\nرقم الحساب: ${u.accNum}\nالبنك: ${u.balance}$\nالمحفظة: ${u.wallet}$${footer}`);
    }},
    'ايداع': { category: 'البنك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        let users = getDB(USERS_DB);
        if (isNaN(amount) || (users[sender]?.wallet || 0) < amount) return m.reply('❌ رصيد المحفظة غير كافٍ');
        users[sender].wallet -= amount; users[sender].balance += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم ايداع ${amount}$ في البنك.`);
    }},
    'سح': { category: 'البنك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        let users = getDB(USERS_DB);
        if (isNaN(amount) || (users[sender]?.balance || 0) < amount) return m.reply('❌ رصيد البنك غير كافٍ');
        users[sender].balance -= amount; users[sender].wallet += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم سحب ${amount}$ إلى المحفظة.`);
    }},
    'اس': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        const amount = parseInt(args[0]);
        if (!users[sender] || isNaN(amount) || amount > users[sender].balance) return m.reply('❌ رصيد البنك غير كافٍ');
        const now = Date.now();
        if (now - (users[sender].lastInvest || 0) < 30 * 60 * 1000) return m.reply('⏳ يمكنك الاستثمار كل 30 دقيقة');
        const win = Math.random() > 0.5;
        const profit = win ? Math.floor(amount * 1.5) : -amount;
        users[sender].balance += profit; users[sender].lastInvest = now;
        saveDB(USERS_DB, users);
        m.reply(win ? `📈 استثمار ناجح! ربحت ${profit}$` : `📉 استثمار فاشل! خسرت ${amount}$`);
    }},
    'را': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        const now = Date.now();
        if (now - (users[sender]?.lastSalary || 0) < 10 * 60 * 1000) return m.reply('⏳ الراتب كل 10 دقائق');
        const job = jobs[Math.floor(Math.random() * jobs.length)];
        const sal = Math.floor(2000 + Math.random() * 3000);
        if (!users[sender]) return m.reply('❌ انشئ حساب أولاً');
        users[sender].wallet += sal; users[sender].lastSalary = now;
        saveDB(USERS_DB, users);
        m.reply(`👷 وظيفتك اليوم: ${job}\n💰 استلمت راتب: ${sal}$`);
    }},
    'تحويل': { category: 'البنك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        const targetAcc = parseInt(args[1]);
        let users = getDB(USERS_DB);
        if (!users[sender] || users[sender].balance < amount) return m.reply('❌ رصيد البنك غير كافٍ');
        let targetJid = Object.keys(users).find(k => users[k].accNum === targetAcc);
        if (!targetJid) return m.reply('❌ رقم الحساب غير صحيح');
        users[sender].balance -= amount; users[targetJid].balance += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم تحويل ${amount}$ إلى الحساب ${targetAcc}`);
    }},
    'زرف': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let target = m.message?.extendedTextMessage?.contextInfo?.participant;
        if (!target || target === sender) return m.reply('❌ رد على رسالة الضحية');
        let users = getDB(USERS_DB);
        if (!users[target] || users[target].wallet < 100) return m.reply('❌ الضحية مفلسة');
        const win = Math.random() < 0.3;
        if (win) {
            const stolen = Math.floor(users[target].wallet * 0.2);
            if (!users[sender]) users[sender] = { wallet: 0, balance: 0, items: [] };
            users[sender].wallet += stolen; users[target].wallet -= stolen;
            m.reply(`🥷 نجحت السرقة! زرفت ${stolen}$`);
        } else {
            const fine = 2000;
            if (!users[sender]) users[sender] = { wallet: 0, balance: 0, items: [] };
            users[sender].wallet -= fine;
            m.reply(`👮 تم القبض عليك! تغرمت ${fine}$`);
        }
        saveDB(USERS_DB, users);
    }},
    'توب': { category: 'البنك', handler: async (sock, m) => {
        let users = getDB(USERS_DB);
        let top = Object.entries(users).sort((a, b) => (b[1].balance + b[1].wallet) - (a[1].balance + a[1].wallet)).slice(0, 10);
        let txt = `🏆 *أغنياء هانكوك*\n\n`;
        top.forEach((u, i) => txt += `${i+1}. @${u[0].split('@')[0]} - ${u[1].balance + u[1].wallet}$\n`);
        safeSend(m.key.remoteJid, { text: txt, mentions: top.map(u => u[0]) });
    }},
    'متجر': { category: 'المتجر', handler: async (sock, m) => {
        let txt = `🛒 *متجر هانكوك*\n\n`;
        shopItems.forEach(i => txt += `${i.id}. ${i.name} - ${i.price}$\n`);
        m.reply(txt + `\nللشراء: .شراء <رقم السلعة>${footer}`);
    }},
    'شراء': { category: 'المتجر', handler: async (sock, m, args, sender) => {
        const id = parseInt(args[0]);
        const item = shopItems.find(i => i.id === id);
        if (!item) return m.reply('❌ رقم السلعة خطأ');
        let users = getDB(USERS_DB);
        if (!users[sender] || users[sender].wallet < item.price) return m.reply('❌ ليس لديك مال كافٍ في المحفظة');
        users[sender].wallet -= item.price;
        if (!users[sender].items) users[sender].items = [];
        users[sender].items.push(item.name);
        saveDB(USERS_DB, users); m.reply(`✅ مبروك! اشتريت ${item.name}`);
    }},
    'مم': { category: 'المتجر', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        const items = users[sender]?.items || [];
        if (items.length === 0) return m.reply('📦 ممتلكاتك فارغة');
        m.reply(`📦 *ممتلكاتك:*\n${items.join(', ')}`);
    }},

    'تخطي': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (!games[m.key.remoteJid]) return m.reply('❌ لا توجد لعبة جارية');
        delete games[m.key.remoteJid];
        saveDB(GAMES_DB, games); m.reply('✅ تم تخطي اللعبة');
    }},
    'تر': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        const word = animeChars[Math.floor(Math.random() * animeChars.length)];
        const shuffled = word.split('').sort(() => 0.5 - Math.random()).join('');
        const msg = `*┇⦏فعـ🃏ـالية الترتيب⦐┇*\n\n*❄️┇الجائزة 💵┇50$⤹*\n*❄️┇الكلمة┇${shuffled}⤹*\n*❄️┇المقدم ┇هانكوك ⤹*${footer}`;
        games[m.key.remoteJid] = { type: 'لعبة', answer: word, startTime: Date.now() };
        saveDB(GAMES_DB, games); m.reply(msg);
    }},
    'فك': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        const word = animeChars[Math.floor(Math.random() * animeChars.length)];
        const msg = `*┇⦏فعـ🃏ـالية التفكيك⦐┇*\n\n*❄️┇الجائزة 💵┇50$⤹*\n*❄️┇الكلمة┇${word}⤹*\n*❄️┇المقدم ┇هانكوك ⤹*${footer}`;
        games[m.key.remoteJid] = { type: 'لعبة', answer: word.split('').join(' '), startTime: Date.now() };
        saveDB(GAMES_DB, games); m.reply(msg);
    }},
    'كت': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        const word = animeChars[Math.floor(Math.random() * animeChars.length)];
        const msg = `*┇⦏فعـ🃏ـالية الكتابة⦐┇*\n\n*❄️┇الجائزة 💵┇50$⤹*\n*❄️┇الكلمة┇${word}⤹*\n*❄️┇المقدم ┇هانكوك ⤹*${footer}`;
        games[m.key.remoteJid] = { type: 'لعبة', answer: word, startTime: Date.now() };
        saveDB(GAMES_DB, games); m.reply(msg);
    }},
    'علم': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        const flags = { "🇾🇪": "اليمن", "🇸🇦": "السعودية", "🇪🇬": "مصر", "🇵🇸": "فلسطين", "🇲🇦": "المغرب", "🇶🇦": "قطر", "🇦🇪": "الامارات", "🇰🇼": "الكويت", "🇯🇵": "اليابان", "🇧🇷": "البرازيل" };
        const emojis = Object.keys(flags);
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        const msg = `*┇⦏فعـ🃏ـالية الاعلام⦐┇*\n\n*❄️┇الجائزة 💵┇50$⤹*\n*❄️┇العلم┇${emoji}⤹*\n*❄️┇المقدم ┇هانكوك⤹*${footer}`;
        games[m.key.remoteJid] = { type: 'لعبة', answer: flags[emoji], startTime: Date.now() };
        saveDB(GAMES_DB, games); m.reply(msg);
    }},
    'ح': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        const items = { "🦁": "أسد", "🍎": "تفاحة", "🥕": "جزر", "🍌": "موز", "🐘": "فيل", "🍓": "فراولة", "🦒": "زرافة", "🍔": "همبرغر", "🍕": "بيتزا", "🐼": "باندا" };
        const emojis = Object.keys(items);
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        const msg = `*┇⦏فعـ🃏ـالية احزر الايموجي⦐┇*\n\n*❄️┇الجائزة 💵┇50$⤹*\n*❄️┇الايموجي┇${emoji}⤹*\n*❄️┇المقدم ┇هانكوك⤹*${footer}`;
        games[m.key.remoteJid] = { type: 'لعبة', answer: items[emoji], startTime: Date.now() };
        saveDB(GAMES_DB, games); m.reply(msg);
    }},
    'اكس': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية بالفعل! اكتب .تخطي');
        games[m.key.remoteJid] = { type: 'xo', players: [m.sender], board: ['1','2','3','4','5','6','7','8','9'], turn: 0 };
        saveDB(GAMES_DB, games); m.reply('🎮 تم إنشاء لعبة XO. اكتب .تم للاشتراك');
    }},
    'تم': { category: 'الفعاليات', handler: async (sock, m, args, sender) => {
        let games = getDB(GAMES_DB);
        let game = games[m.key.remoteJid];
        if (!game || game.type !== 'xo') return m.reply('❌ لا توجد لعبة XO جارية');
        if (game.players.includes(sender)) return m.reply('⚠️ أنت مشترك بالفعل');
        if (game.players.length >= 2) return m.reply('❌ اللعبة مكتملة');
        game.players.push(sender);
        saveDB(GAMES_DB, games);
        const boardText = renderBoard(game.board);
        m.reply(`✅ تم تسجيل اشتراكك. لتبدأ اللعبة!\n\n${boardText}\n\nدور: @${game.players[0].split('@')[0]} (❌)`, { mentions: game.players });
    }}
};

export async function handleMessage(sock, m, ownerNum, ownerPhone) {
    const prefix = '.';
    const isGroup = m.key.remoteJid.endsWith('@g.us');
    const sender = m.key.fromMe ? (ownerPhone + '@s.whatsapp.net') : (isGroup ? m.key.participant : m.key.remoteJid);
    const body = m.message?.conversation || m.message?.extendedTextMessage?.text || '';
    if (!body) return;

    // دالة إرسال آمنة لتجنب الحظر
    const safeSend = async (jid, content, options = {}) => {
        // 1. إظهار حالة القراءة
        await sock.readMessages([m.key]);
        
        // 2. إظهار حالة "يتم الكتابة"
        await sock.sendPresenceUpdate('composing', jid);
        
        // 3. تأخير عشوائي يعتمد على طول النص (مثلاً 50-100 مللي ثانية لكل حرف)
        const textLen = content.text ? content.text.length : 20;
        const delay = Math.min(Math.max(textLen * 50, 1500), 4000) + (Math.random() * 1000);
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // 4. إيقاف حالة الكتابة
        await sock.sendPresenceUpdate('paused', jid);
        
        // 5. إضافة رمز غير مرئي في نهاية النص لجعل الرسالة فريدة
        if (content.text) {
            const invisibleChars = ['\u200B', '\u200C', '\u200D', '\uFEFF'];
            const randomChar = invisibleChars[Math.floor(Math.random() * invisibleChars.length)];
            content.text += randomChar;
        }

        return sock.sendMessage(jid, content, { quoted: m, ...options });
    };

    m.reply = (text, options = {}) => safeSend(m.key.remoteJid, { text, ...options });

    const settings = getDB(SETTINGS_DB);
    const owners = ['967730403327', '967775331915'];
    const senderNumber = sender.split('@')[0].replace(/[^0-9]/g, '');
    const isOwner = owners.some(o => senderNumber === o.replace(/[^0-9]/g, ''));
    
    const isFromMe = m.key.fromMe;
    if (isFromMe && !isOwner) return;
    if (!settings.active && !isOwner) return;

    const games = getDB(GAMES_DB);
    const active = games[m.key.remoteJid];
    
    // معالجة ألعاب الترتيب والفك الخ
    if (active && active.type === 'لعبة' && body.trim().toLowerCase() === active.answer.toLowerCase()) {
        const time = ((Date.now() - active.startTime) / 1000).toFixed(2);
        delete games[m.key.remoteJid]; saveDB(GAMES_DB, games);
        let users = getDB(USERS_DB);
        if (!users[sender]) users[sender] = { wallet: 0, balance: 0, items: [] };
        users[sender].wallet += 50; saveDB(USERS_DB, users);
        m.reply(`🎉 مبروك! إجابة صحيحة.\nالفائز: @${sender.split('@')[0]}\nالوقت: ${time} ثانية\nالجائزة: 50$`, { mentions: [sender] });
        return;
    }

    // معالجة لعبة XO
    if (active && active.type === 'xo') {
        if (active.players.length < 2) return; // بانتظار اللاعب الثاني
        if (active.players[active.turn] !== sender) return; // ليس دوره

        const move = parseInt(body.trim());
        if (!isNaN(move) && move >= 1 && move <= 9 && active.board[move - 1] === move.toString()) {
            const symbol = active.turn === 0 ? 'X' : 'O';
            active.board[move - 1] = symbol;
            
            const winner = checkWinner(active.board);
            if (winner) {
                const boardText = renderBoard(active.board);
                if (winner === 'tie') {
                    m.reply(`🤝 تعادل!\n\n${boardText}`);
                } else {
                    const winnerJid = active.players[active.turn];
                    let users = getDB(USERS_DB);
                    if (!users[winnerJid]) users[winnerJid] = { wallet: 0, balance: 0, items: [] };
                    users[winnerJid].wallet += 100;
                    saveDB(USERS_DB, users);
                    m.reply(`🎉 الفائز: @${winnerJid.split('@')[0]} (${symbol})\nالجائزة: 100$\n\n${boardText}`, { mentions: [winnerJid] });
                }
                delete games[m.key.remoteJid];
            } else {
                active.turn = active.turn === 0 ? 1 : 0;
                const nextPlayer = active.players[active.turn];
                const nextSymbol = active.turn === 0 ? 'X' : 'O';
                m.reply(`${renderBoard(active.board)}\n\nدور: @${nextPlayer.split('@')[0]} (${nextSymbol})`, { mentions: [nextPlayer] });
            }
            saveDB(GAMES_DB, games);
            return;
        }
    }

    if (!body.startsWith(prefix)) return;
    const [command, ...args] = body.slice(prefix.length).trim().split(/\s+/);
    const cmd = command.toLowerCase();

    if (commands[cmd]) {
        const auth = getDB(AUTH_DB);
        const category = commands[cmd].category;
        if (category === 'المالك' && !isOwner) return m.reply('❌ هذا الأمر مخصص للمالك فقط!');
        if (!isOwner && !auth.includes(sender)) return;
        try { await commands[cmd].handler(sock, m, args, sender, ownerPhone); } catch (e) { console.error(e); }
    }
}
