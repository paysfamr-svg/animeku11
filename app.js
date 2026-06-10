import { firebaseConfig } from './firebase-config.js';

// ==================== DATA STORAGE ====================
// Gunakan localStorage untuk development (ganti ke Firebase untuk production)

const DB = {
  get: (key) => {
    const data = localStorage.getItem('nanimex_' + key);
    return data ? JSON.parse(data) : null;
  },
  set: (key, value) => {
    localStorage.setItem('nanimex_' + key, JSON.stringify(value));
  },
  init: () => {
    if (!DB.get('users')) DB.set('users', {});
    if (!DB.get('anime')) DB.set('anime', []);
    if (!DB.get('comments')) DB.set('comments', {});
    if (!DB.get('feed')) DB.set('feed', []);
    if (!DB.get('notifications')) DB.set('notifications', []);
  }
};

DB.init();

// ==================== STATE ====================
let currentUser = null;
let currentAnime = null;
let currentEpisode = null;
let xpInterval = null;
let xpCount = 0;

// ==================== LEVEL SYSTEM ====================
const LEVELS = [
  { name: 'Newbie', min: 0, max: 100 },
  { name: 'Novice', min: 100, max: 500 },
  { name: 'Watcher', min: 500, max: 1000 },
  { name: 'Otaku', min: 1000, max: 2500 },
  { name: 'Senpai', min: 2500, max: 5000 },
  { name: 'Sensei', min: 5000, max: 10000 },
  { name: 'Hokage', min: 10000, max: 25000 },
  { name: 'Kami', min: 25000, max: 50000 },
  { name: 'Dragon', min: 50000, max: 100000 },
  { name: 'SEPUH', min: 100000, max: Infinity }
];

const TAGS = {
  'Newbie': 'KARBITAN',
  'Novice': 'PEMULA',
  'Watcher': 'PENONTON',
  'Otaku': 'OTAKU',
  'Senpai': 'SENPAI',
  'Sensei': 'SENSEI',
  'Hokage': 'HOKAGE',
  'Kami': 'KAMI-SAMA',
  'Dragon': 'DRAGON',
  'SEPUH': 'SEPUH'
};

// ==================== DEMO DATA ====================
const DEMO_ANIME = [
  {
    id: 1,
    title: 'Demon Slayer',
    poster: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg',
    rating: 8.7,
    year: 2019,
    episodes: 26,
    category: ['action', 'supernatural'],
    synopsis: 'Tanjiro Kamado menjadi pembasmi iblis setelah keluarganya diserang dan adiknya Nezuko berubah menjadi iblis.',
    episodes_list: [
      { num: 1, title: 'Cruelty', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' },
      { num: 2, title: 'Trainer Sakonji Urokodaki', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 2,
    title: 'Jujutsu Kaisen',
    poster: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg',
    rating: 8.6,
    year: 2020,
    episodes: 24,
    category: ['action', 'supernatural'],
    synopsis: 'Yuji Itadori menelan jari terkutuk dan menjadi wadah untuk Sukuna, Raja Kutukan.',
    episodes_list: [
      { num: 1, title: 'Ryomen Sukuna', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 3,
    title: 'Spy x Family',
    poster: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg',
    rating: 8.5,
    year: 2022,
    episodes: 12,
    category: ['comedy', 'action'],
    synopsis: 'Spy Twilight harus membuat keluarga palsu untuk menjalankan misi rahasia.',
    episodes_list: [
      { num: 1, title: 'Operation Strix', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 4,
      { num: 1, title: 'Ryomen Sukuna', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 3,
    title: 'Spy x Family',
    poster: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg',
    rating: 8.5,
    year: 2022,
    episodes: 12,
    category: ['comedy', 'action'],
    synopsis: 'Spy Twilight harus membuat keluarga palsu untuk menjalankan misi rahasia.',
    episodes_list: [
      { num: 1, title: 'Operation Strix', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 4,
    title: 'Chainsaw Man',
    poster: 'https://cdn.myanimelist.net/images/anime/1806/126216.jpg',
    rating: 8.6,
    year: 2022,
    episodes: 12,
    category: ['action', 'horror'],
    synopsis: 'Denji hidup sebagai devil hunter denganChainsaw Devil Pochita.',
    episodes_list: [
      { num: 1, title: 'Dog & Chainsaw', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 5,
    title: 'Attack on Titan',
    poster: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg',
    rating: 9.0,
    year: 2013,
    episodes: 25,
    category: ['action', 'drama'],
    synopsis: 'Umat manusia hidup di balik tembok raksasa untuk melindungi diri dari Titan.',
    episodes_list: [
      { num: 1, title: 'To You, 2,000 Years Later', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  },
  {
    id: 6,
    title: 'One Piece',
    poster: 'https://cdn.myanimelist.net/images/anime/6/73245.jpg',
    rating: 8.9,
    year: 1999,
    episodes: 1000,
    category: ['action', 'adventure'],
    synopsis: 'Monkey D. Luffy bermimpi menjadi Raja Bajak Laut dan menemukan harta karun One Piece.',
    episodes_list: [
      { num: 1, title: 'Im Luffy! The Man Whos Gonna Be King of the Pirates!', duration: '23:40', url: 'https://www.youtube.com/embed/Sl2F0VhGklo' }
    ]
  }
];

// ==================== INIT ====================
function init() {
  // Load demo anime kalau belum ada
  if (!DB.get('anime') || DB.get('anime').length === 0) {
    DB.set('anime', DEMO_ANIME);
  }
  
  // Cek session
  const session = DB.get('session');
  if (session) {
    currentUser = session;
    showScreen('main');
    updateUI();
  } else {
    // Splash screen delay
    setTimeout(() => {
      document.querySelector('.loading-progress').style.width = '100%';
      setTimeout(() => {
        showScreen('login');
      }, 500);
    }, 2000);
  }
}

// ==================== SCREEN NAVIGATION ====================
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + pageId).classList.add('active');
  
  // Update nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navMap = { home: 0, feed: 1, profile: 2, owner: 3 };
  if (navMap[pageId] !== undefined) {
    document.querySelectorAll('.nav-item')[navMap[pageId]]?.classList.add('active');
  }
  
  if (pageId === 'home') renderHome();
  if (pageId === 'profile') renderProfile();
  if (pageId === 'feed') renderFeed();
  if (pageId === 'owner') renderOwner();
  if (pageId === 'notifications') renderNotifications();
}

// ==================== LOGIN SYSTEM ====================
function switchTab(type) {
  document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  document.querySelectorAll('.login-form').forEach(f => f.classList.remove('active'));
  document.getElementById(type + '-login').classList.add('active');
}

function loginUser() {
  const username = document.getElementById('user-username').value.trim();
  const password = document.getElementById('user-password').value;
  const device = document.getElementById('user-device').value.trim();
  
  if (!username || !password) {
    alert('Isi username dan password!');
    return;
  }
  
  const users = DB.get('users');
  const user = users[username];
  
  if (!user || user.password !== password) {
    alert('Username atau password salah!');
    return;
  }
  
  user.device = device || user.device;
  user.lastLogin = new Date().toISOString();
  DB.set('users', users);
  
  currentUser = { ...user, username };
  DB.set('session', currentUser);
  
  showScreen('main');
  updateUI();
  renderHome();
}

function loginOwner() {
  const username = document.getElementById('owner-username').value.trim();
  const password = document.getElementById('owner-password').value;
  const code = document.getElementById('owner-code').value;
  
  if (code !== 'ANIME2024') {
    alert('Owner code salah!');
    return;
  }
  
  const users = DB.get('users');
  const user = users[username];
  
  if (!user || user.password !== password || user.role !== 'owner') {
    alert('Owner tidak ditemukan!');
    return;
  }
  
  currentUser = { ...user, username };
  DB.set('session', currentUser);
  
  showScreen('main');
  updateUI();
  document.getElementById('owner-nav-btn').classList.remove('hidden');
  renderHome();
}

function showRegister() {
  showScreen('register');
}

function registerUser() {
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const device = document.getElementById('reg-device').value.trim();
  
  if (!username || !email || !password) {
    alert('Isi semua field!');
    return;
  }
  
  const users = DB.get('users');
  if (users[username]) {
    alert('Username sudah terdaftar!');
    return;
  }
  
  users[username] = {
    email,
    password,
    device: device || 'Unknown',
    role: 'user',
    coins: 1000,
    xp: 0,
    level: 1,
    tag: 'KARBITAN',
    avatar: 'https://via.placeholder.com/100',
    favorites: [],
    history: [],
    inventory: { borders: [], banners: [], badges: [], vip: null },
    createdAt: new Date().toISOString()
  };
  
  DB.set('users', users);
  alert('Registrasi berhasil! Silakan login.');
  showScreen('login');
}

// ==================== UI UPDATES ====================
function updateUI() {
  if (!currentUser) return;
  
  document.getElementById('header-username').textContent = currentUser.username;
  document.getElementById('header-coins').textContent = formatNumber(currentUser.coins);
  document.getElementById('header-avatar').src = currentUser.avatar;
  
  if (currentUser.role === 'owner') {
    document.getElementById('owner-nav-btn').classList.remove('hidden');
  }
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

// ==================== HOME ====================
function renderHome() {
  const anime = DB.get('anime') || [];
  const latestContainer = document.getElementById('latest-anime');
  const recContainer = document.getElementById('recommend-anime');
  
  latestContainer.innerHTML = anime.slice(0, 6).map(a => createAnimeCard(a)).join('');
  recContainer.innerHTML = anime.slice(0, 3).map(a => createAnimeCard(a)).join('');
}

function createAnimeCard(anime) {
  return `
    <div class="anime-card" onclick="openAnimeDetail(${anime.id})">
      <img src="${anime.poster}" class="anime-poster" onerror="this.src='https://via.placeholder.com/200x300'">
      <div class="anime-title">${anime.title}</div>
      <div class="anime-meta">
        <i class="fas fa-star"></i> ${anime.rating} · ${anime.year}
      </div>
    </div>
  `;
}

// ==================== SEARCH ====================
function searchRealTime() {
  const query = document.getElementById('search-input').value.toLowerCase();
  if (query.length < 2) return;
  
  showPage('search');
  const anime = DB.get('anime') || [];
  const users = DB.get('users') || {};
  
  const animeResults = anime.filter(a => a.title.toLowerCase().includes(query));
  const userResults = Object.entries(users).filter(([name, data]) => 
    name.toLowerCase().includes(query)
  );
  
  document.getElementById('search-results-anime').innerHTML = animeResults.map(a => createAnimeCard(a)).join('') || '<p style="color:var(--text-muted);text-align:center;padding:20px;">Anime tidak ditemukan</p>';
  
  document.getElementById('search-results-user').innerHTML = userResults.map(([name, data]) => `
    <div class="history-item" style="cursor:pointer;">
      <img src="${data.avatar}" style="width:40px;height:40px;border-radius:50%;">
      <div class="history-info">
        <h4>${name}</h4>
        <p>Level ${data.level} · ${data.tag}</p>
      </div>
    </div>
  `).join('') || '<p style="color:var(--text-muted);text-align:center;padding:20px;">User tidak ditemukan</p>';
}

function switchSearchTab(type) {
  document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('search-results-anime').classList.toggle('hidden', type !== 'anime');
  document.getElementById('search-results-user').classList.toggle('hidden', type !== 'user');
}

// ==================== ANIME DETAIL ====================
function openAnimeDetail(id) {
  const anime = (DB.get('anime') || []).find(a => a.id === id);
  if (!anime) return;
  
  currentAnime = anime;
  
  document.getElementById('detail-poster').src = anime.poster;
  document.getElementById('detail-title').textContent = anime.title;
  document.getElementById('detail-rating').innerHTML = `<i class="fas fa-star"></i> ${anime.rating}`;
  document.getElementById('detail-year').textContent = anime.year;
  document.getElementById('detail-episodes').textContent = anime.episodes + ' Eps';
  document.getElementById('detail-synopsis').textContent = anime.synopsis;
  document.getElementById('detail-tags').innerHTML = anime.category.map(c => `<span class="tag">${c}</span>`).join('');
  
  document.getElementById('episode-list').innerHTML = anime.episodes_list.map((ep, i) => `
    <div class="episode-item" onclick="playEpisode(${i})">
      <div class="ep-num">${ep.num}</div>
      <div class="ep-info">
        <div class="ep-title">${ep.title}</div>
        <div class="ep-duration"><i class="fas fa-clock"></i> ${ep.duration}</div>
      </div>
      <i class="fas fa-play-circle" style="color:var(--primary);font-size:20px;"></i>
    </div>
  `).join('');
  
  showPage('detail');
}

function watchAnime() {
  if (currentAnime && currentAnime.episodes_list.length > 0) {
    playEpisode(0);
  }
}

function toggleFavorite() {
  if (!currentUser) return;
  const btn = document.querySelector('.btn-favorite');
  btn.classList.toggle('active');
}

function shareAnime() {
  if (navigator.share) {
    navigator.share({
      title: currentAnime.title,
      text: currentAnime.synopsis,
      url: window.location.href
    });
  } else {
    alert('Link anime disalin!');
  }
}

// ==================== WATCH ====================
function playEpisode(index) {
  if (!currentAnime) return;
  currentEpisode = currentAnime.episodes_list[index];
  
  document.getElementById('watch-title').textContent = `Episode ${currentEpisode.num}`;
  document.getElementById('watch-anime-title').textContent = currentAnime.title;
  document.getElementById('watch-episode-title').textContent = `Episode ${currentEpisode.num}: ${currentEpisode.title}`;
  document.getElementById('youtube-embed').src = currentEpisode.url;
  
  // XP Timer
  xpCount = 0;
  document.getElementById('xp-count').textContent = '0';
  if (xpInterval) clearInterval(xpInterval);
  xpInterval = setInterval(() => {
    xpCount++;
    document.getElementById('xp-count').textContent = xpCount;
    if (currentUser) {
      addXP(1);
    }
  }, 1000);
  
  // Save history
  if (currentUser) {
    const users = DB.get('users');
    if (!users[currentUser.username].history.find(h => h.animeId === currentAnime.id)) {
      users[currentUser.username].history.unshift({
        animeId: currentAnime.id,
        title: currentAnime.title,
        poster: currentAnime.poster,
        episode: currentEpisode.num,
        watchedAt: new Date().toISOString()
      });
      DB.set('users', users);
    }
  }
  
  showPage('watch');
}

function togglePlay() {
  const overlay = document.getElementById('video-overlay');
  overlay.classList.remove('show');
}

function likeEpisode() {
  const count = document.getElementById('like-count');
  count.textContent = parseInt(count.textContent) + 1;
}

function showComments() {
  document.getElementById('comments-section').scrollIntoView({ behavior: 'smooth' });
}

function addSticker() {
  const stickers = ['😂', '❤️', '🔥', '👍', '😭', '😍', '🤣', '⚡'];
  const sticker = stickers[Math.floor(Math.random() * stickers.length)];
  document.getElementById('comment-text').value += sticker;
}

function sendComment(e) {
  if (e.key === 'Enter') {
    const text = document.getElementById('comment-text').value.trim();
    if (!text) return;
    
    const comments = DB.get('comments') || {};
    const animeId = currentAnime.id;
    if (!comments[animeId]) comments[animeId] = [];
    
    comments[animeId].unshift({
      user: currentUser ? currentUser.username : 'Guest',
      avatar: currentUser ? currentUser.avatar : 'https://via.placeholder.com/32',
      text,
      likes: 0,
      time: new Date().toISOString()
    });
    
    DB.set('comments', comments);
    document.getElementById('comment-text').value = '';
    renderComments();
  }
}

function renderComments() {
  if (!currentAnime) return;
  const comments = (DB.get('comments') || {})[currentAnime.id] || [];
  
  document.getElementById('comments-list').innerHTML = comments.map(c => `
    <div class="comment-item">
      <img src="${c.avatar}" class="avatar-tiny">
      <div class="comment-content">
        <div class="comment-author">${c.user}</div>
        <div class="comment-text">${c.text}</div>
        <div class="comment-actions">
          <span><i class="fas fa-heart"></i> ${c.likes}</span>
          <span>Balas</span>
          <span>${timeAgo(c.time)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'baru saja';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}j`;
  return `${Math.floor(hours / 24)}h`;
}

function downloadEpisode() {
  alert('Download dimulai... (Demo)');
}

// ==================== PROFILE ====================
function renderProfile() {
  if (!currentUser) return;
  
  const users = DB.get('users');
  const user = users[currentUser.username];
  
  document.getElementById('profile-avatar').src = user.avatar;
  document.getElementById('profile-name').textContent = user.username;
  document.getElementById('profile-tag').textContent = user.tag;
  document.getElementById('profile-level').textContent = 'Lv.' + user.level;
  document.getElementById('stat-xp').textContent = formatNumber(user.xp);
  document.getElementById('stat-anime').textContent = user.history.length;
  document.getElementById('stat-friends').textContent = '0';
  document.getElementById('wallet-coins').textContent = formatNumber(user.coins);
  document.getElementById('bank-id').textContent = 'ID: NAN-' + String(user.createdAt?.slice(-4) || '0001');
  
  // Level progress
  const currentLevel = LEVELS.find(l => l.name === getLevelName(user.xp)) || LEVELS[0];
  const nextLevel = LEVELS[LEVELS.indexOf(currentLevel) + 1];
  const progress = nextLevel ? ((user.xp - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100 : 100;
  
  document.getElementById('level-progress').style.width = Math.min(progress, 100) + '%';
  document.getElementById('level-percent').textContent = Math.floor(Math.min(progress, 100)) + '%';
  document.getElementById('level-next').textContent = nextLevel 
    ? `Butuh ${formatNumber(nextLevel.min - user.xp)} XP ke ${nextLevel.name}`
    : 'Level MAX!';
  
  // History
  document.getElementById('history-list').innerHTML = user.history.slice(0, 5).map(h => `
    <div class="history-item" onclick="openAnimeDetail(${h.animeId})">
      <img src="${h.poster}" onerror="this.src='https://via.placeholder.com/50x70'">
      <div class="history-info">
        <h4>${h.title}</h4>
        <p>Episode ${h.episode}</p>
      </div>
    </div>
  `).join('') || '<p style="color:var(--text-muted);text-align:center;padding:20px;">Belum ada riwayat</p>';
}

function getLevelName(xp) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].min) return LEVELS[i].name;
  }
  return 'Newbie';
}

function addXP(amount) {
  if (!currentUser) return;
  const users = DB.get('users');
  const user = users[currentUser.username];
  user.xp += amount;
  
  // Check level up
  const newLevel = LEVELS.findIndex(l => l.name === getLevelName(user.xp)) + 1;
  if (newLevel > user.level) {
    user.level = newLevel;
    user.tag = TAGS[getLevelName(user.xp)] || 'KARBITAN';
  }
  
  DB.set('users', users);
  currentUser = { ...user, username: currentUser.username };
  DB.set('session', currentUser);
}

// ==================== SHOP ====================
function switchShopTab(tab) {
  document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  document.querySelectorAll('.shop-content').forEach(c => c.classList.add('hidden'));
  document.getElementById('shop-' + tab).classList.remove('hidden');
}

function buyItem(type, item, price) {
  if (!currentUser) {
    alert('Login dulu!');
    return;
  }
  
  const users = DB.get('users');
  const user = users[currentUser.username];
  
  if (user.coins < price) {
    alert('Coins tidak cukup!');
    return;
  }
  
  user.coins -= price;
  if (!user.inventory[type + 's']) user.inventory[type + 's'] = [];
  user.inventory[type + 's'].push(item);
  
  DB.set('users', users);
  currentUser = { ...user, username: currentUser.username };
  DB.set('session', currentUser);
  updateUI();
  
  alert(`${item} ${type} dibeli!`);
}

function buyVIP(tier, price) {
  if (!currentUser) {
    alert('Login dulu!');
    return;
  }
  
  const users = DB.get('users');
  const user = users[currentUser.username];
  
  // Simulasi pembayaran
  alert(`VIP ${tier.toUpperCase()} diaktifkan! (Demo - no real payment)`);
  user.inventory.vip = tier;
  DB.set('users', users);
}

// ==================== FEED ====================
function renderFeed() {
  const feed = DB.get('feed') || [];
  
  // Demo feed
  const demoFeed = [
    {
      user: 'Nanimex Official',
      avatar: 'https://via.placeholder.com/40',
      time: new Date().toISOString(),
      content: '🔥 Anime baru telah ditambahkan! Jangan lewatkan Demon Slayer Season 4!',
      likes: 128,
      comments: 45
    },
    {
      user: 'AnimeLover99',
      avatar: 'https://via.placeholder.com/40',
      time: new Date(Date.now() - 3600000).toISOString(),
      content: 'Baru selesai nonton Jujutsu Kaisen, endingnya GILA! 🔥🔥',
      likes: 67,
      comments: 23
    }
  ];
  
  const allFeed = [...feed, ...demoFeed];
  
  document.getElementById('feed-list').innerHTML = allFeed.map(f => `
    <div class="feed-item">
      <div class="feed-header">
        <img src="${f.avatar}">
        <div>
          <div class="feed-author">${f.user}</div>
          <div class="feed-time">${timeAgo(f.time)}</div>
        </div>
      </div>
      <div class="feed-content">${f.content}</div>
      <div class="feed-actions">
        <span><i class="fas fa-heart"></i> ${f.likes}</span>
        <span><i class="fas fa-comment"></i> ${f.comments}</span>
        <span><i class="fas fa-share"></i> Share</span>
      </div>
    </div>
  `).join('');
}

function showNewPost() {
  const content = prompt('Apa yang ingin kamu bagikan?');
  if (!content) return;
  
  const feed = DB.get('feed') || [];
  feed.unshift({
    user: currentUser?.username || 'Guest',
    avatar: currentUser?.avatar || 'https://via.placeholder.com/40',
    time: new Date().toISOString(),
    content,
    likes: 0,
    comments: 0
  });
  
  DB.set('feed', feed);
  renderFeed();
}

// ==================== NOTIFICATIONS ====================
function renderNotifications() {
  const notifs = DB.get('notifications') || [];
  
  const demoNotifs = [
    { title: 'Event Baru!', text: 'Summer Anime Festival telah dimulai!', icon: 'fa-calendar', unread: true },
    { title: 'Level Up!', text: 'Selamat! Kamu naik ke level 2!', icon: 'fa-trophy', unread: true },
    { title: 'Daily Reward', text: 'Jangan lupa klaim hadiah harianmu!', icon: 'fa-gift', unread: false }
  ];
  
  const all = [...notifs, ...demoNotifs];
  
  document.getElementById('notif-list').innerHTML = all.map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}">
      <div class="notif-icon"><i class="fas ${n.icon}"></i></div>
      <div class="notif-content">
        <h4>${n.title}</h4>
        <p>${n.text}</p>
      </div>
    </div>
  `).join('');
  
  document.getElementById('notif-badge').textContent = all.filter(n => n.unread).length;
}

// ==================== SETTINGS ====================
function editProfile() {
  const newName = prompt('Nama baru:', currentUser?.username);
  if (newName && currentUser) {
    const users = DB.get('users');
    const data = users[currentUser.username];
    delete users[currentUser.username];
    users[newName] = data;
    DB.set('users', users);
    currentUser.username = newName;
    DB.set('session', currentUser);
    updateUI();
  }
}

function toggleDark() {
  // Sudah dark mode by default
}

function logout() {
  if (confirm('Yakin mau keluar?')) {
    DB.set('session', null);
    currentUser = null;
    location.reload();
  }
}

function deleteAccount() {
  if (confirm('Yakin mau hapus akun? Data tidak bisa dikembalikan!')) {
    const users = DB.get('users');
    delete users[currentUser.username];
    DB.set('users', users);
    DB.set('session', null);
    currentUser = null;
    location.reload();
  }
}

// ==================== OWNER PANEL ====================
function renderOwner() {
  const users = DB.get('users') || {};
  const anime = DB.get('anime') || [];
  
  document.getElementById('owner-user-count').textContent = Object.keys(users).length;
  document.getElementById('owner-anime-count').textContent = anime.length;
  
  let totalCoins = 0;
  Object.values(users).forEach(u => totalCoins += u.coins || 0);
  document.getElementById('owner-total-coins').textContent = formatNumber(totalCoins);
}

function showUploadAnime() {
  document.getElementById('upload-form').classList.toggle('hidden');
}

function addEpisodeForm() {
  const container = document.getElementById('episode-forms');
  const div = document.createElement('div');
  div.className = 'ep-form';
  div.innerHTML = `
    <input type="number" placeholder="Ep" class="ep-num">
    <input type="text" placeholder="Judul Episode" class="ep-title">
    <input type="text" placeholder="YouTube URL" class="ep-url">
  `;
  container.appendChild(div);
}

function uploadAnime() {
  const title = document.getElementById('upload-title').value;
  const poster = document.getElementById('upload-poster').value;
  const synopsis = document.getElementById('upload-synopsis').value;
  const category = document.getElementById('upload-category').value.split(',').map(c => c.trim());
  
  const episodes = [];
  document.querySelectorAll('.ep-form').forEach(form => {
    const num = form.querySelector('.ep-num').value;
    const title = form.querySelector('.ep-title').value;
    const url = form.querySelector('.ep-url').value;
    if (num && title && url) {
      episodes.push({ num: parseInt(num), title, duration: '23:40', url });
    }
  });
  
  const anime = DB.get('anime') || [];
  anime.push({
    id: Date.now(),
    title,
    poster: poster || 'https://via.placeholder.com/200x300',
    rating: 0,
    year: new Date().getFullYear(),
    episodes: episodes.length,
    category,
    synopsis,
    episodes_list: episodes
  });
  
  DB.set('anime', anime);
  alert('Anime berhasil diupload!');
  document.getElementById('upload-form').classList.add('hidden');
  renderOwner();
}

function showEditEvent() {
  const title = prompt('Judul event:', 'Summer Anime Festival');
  const desc = prompt('Deskripsi:', 'Nonton anime gratis & dapatkan 2x coins!');
  if (title) {
    document.getElementById('event-title').textContent = title;
    document.getElementById('event-desc').textContent = desc;
  }
}

function showUserList() {
  const users = DB.get('users') || {};
  const list = Object.entries(users).map(([name, data]) => 
    `${name} - Level ${data.level} - Coins: ${data.coins}`
  ).join('\n');
  alert('Users:\n' + list);
}

function showEditLevels() {
  alert('Edit level system (Demo)');
}

// ==================== CATEGORY FILTER ====================
function filterCategory(cat) {
  const anime = (DB.get('anime') || []).filter(a => a.category.includes(cat));
  document.getElementById('latest-anime').innerHTML = anime.map(a => createAnimeCard(a)).join('');
}

function showAllCategories() {
  renderHome();
}

function showAllAnime() {
  const anime = DB.get('anime') || [];
  document.getElementById('latest-anime').innerHTML = anime.map(a => createAnimeCard(a)).join('');
}

function showEventDetail() {
  alert('Event detail page (Demo)');
}

// ==================== INIT APP ====================
document.addEventListener('DOMContentLoaded', init);

// Expose functions to window
window.switchTab = switchTab;
window.loginUser = loginUser;
window.loginOwner = loginOwner;
window.showRegister = showRegister;
window.registerUser = registerUser;
window.showScreen = showScreen;
window.showPage = showPage;
window.searchRealTime = searchRealTime;
window.switchSearchTab = switchSearchTab;
window.openAnimeDetail = openAnimeDetail;
window.watchAnime = watchAnime;
window.toggleFavorite = toggleFavorite;
window.shareAnime = shareAnime;
window.playEpisode = playEpisode;
window.togglePlay = togglePlay;
window.likeEpisode = likeEpisode;
window.showComments = showComments;
window.addSticker = addSticker;
window.sendComment = sendComment;
window.downloadEpisode = downloadEpisode;
window.switchShopTab = switchShopTab;
window.buyItem = buyItem;
window.buyVIP = buyVIP;
window.showNewPost = showNewPost;
window.editProfile = editProfile;
window.toggleDark = toggleDark;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.showUploadAnime = showUploadAnime;
window.addEpisodeForm = addEpisodeForm;
window.uploadAnime = uploadAnime;
window.showEditEvent = showEditEvent;
window.showUserList = showUserList;
window.showEditLevels = showEditLevels;
window.filterCategory = filterCategory;
window.showAllCategories = showAllCategories;
window.showAllAnime = showAllAnime;
window.showEventDetail = showEventDetail;
