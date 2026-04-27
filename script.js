// ============================================================
//  DIGIMON RPG — script.js (VERSÃO FINAL COM CAMPANHA)
// ============================================================

// ── DADOS DOS DIGIMONS ────────────────────────────────────────
const DIGIMONS = {
  // Jogáveis
  agumon: { name: 'Agumon', type: 'Dino', img: 'img/agumon.png', atk: 22, def: 14, specialDmg: 42, specialName: 'Pepper Breath', specialDesc: 'Sopro de fogo', strategy: 'agressivo', flavor: 'Agumon cospe uma chama poderosa!' },
  gabumon: { name: 'Gabumon', type: 'Réptil', img: 'img/gabumon.png', atk: 18, def: 20, specialDmg: 38, specialName: 'Blue Blaster', specialDesc: 'Rajada de gelo', strategy: 'balanceado', flavor: 'Gabumon dispara um feixe gelado!' },
  biyomon: { name: 'Biyomon', type: 'Pássaro', img: 'img/biyomon.png', atk: 20, def: 12, specialDmg: 44, specialName: 'Spiral Twister', specialDesc: 'Vento', strategy: 'agressivo', flavor: 'Biyomon lança um tornado!' },
  tentomon: { name: 'Tentomon', type: 'Inseto', img: 'img/tentomon.png', atk: 16, def: 22, specialDmg: 40, specialName: 'Super Shocker', specialDesc: 'Choque', strategy: 'defensivo', flavor: 'Tentomon dispara eletricidade!' },
  palmon: { name: 'Palmon', type: 'Planta', img: 'img/palmon.png', atk: 18, def: 18, specialDmg: 36, specialName: 'Poison Ivy', specialDesc: 'Veneno', strategy: 'balanceado', flavor: 'Palmon usa trepadeiras!' },
  gomamon: { name: 'Gomamon', type: 'Mar', img: 'img/gomamon.png', atk: 19, def: 16, specialDmg: 39, specialName: 'Marching Fishes', specialDesc: 'Peixes', strategy: 'agressivo', flavor: 'Gomamon invoca peixes!' },
  patamon: { name: 'Patamon', type: 'Mamífero', img: 'img/patamon.png', atk: 15, def: 24, specialDmg: 34, specialName: 'Boom Bubble', specialDesc: 'Bolha', strategy: 'defensivo', flavor: 'Patamon sopra uma bolha!' },
  gatomon: { name: 'Gatomon', type: 'Felino', img: 'img/gatomon.png', atk: 24, def: 10, specialDmg: 46, specialName: 'Lightning Paw', specialDesc: 'Garra', strategy: 'agressivo', flavor: 'Gatomon golpeia rápido!' },

  // Bosses da Campanha
  raremon: { name: 'Raremon', type: 'Fantasma', img: 'img/raremon.png', atk: 24, def: 15, specialDmg: 40, specialName: 'Gás Tóxico', strategy: 'agressivo', flavor: 'Raremon libera um odor fétido!' },
  unimon: { name: 'Unimon', type: 'Mítico', img: 'img/unimon.png', atk: 26, def: 18, specialDmg: 45, specialName: 'Chifre Sagrado', strategy: 'balanceado', flavor: 'Unimon brilha com luz divina!' },
  starmon: { name: 'Starmon', type: 'Mutante', img: 'img/starmon.png', atk: 28, def: 20, specialDmg: 50, specialName: 'Meteoro', strategy: 'agressivo', flavor: 'Starmon invoca estrelas cadentes!' },
  ogremon: { name: 'Ogremon', type: 'Ogre', img: 'img/ogremon.png', atk: 32, def: 22, specialDmg: 55, specialName: 'Punho do Rei', strategy: 'agressivo', flavor: 'Ogremon esmaga com sua clava!' },
  cyberdramon: { name: 'Cyberdramon', type: 'Ciborgue', img: 'img/cyberdramon.png', atk: 38, def: 28, specialDmg: 70, specialName: 'Apagar Erradicar', strategy: 'agressivo', flavor: 'O Lorde da Torre não terá piedade!' }
};

const CAMPAIGN_TOWER = ['raremon', 'unimon', 'starmon', 'ogremon', 'cyberdramon'];

// ── ESTADO GLOBAL ──────────────────────────────────────────────
let gameMode = 'casual'; 
let currentTowerLevel = 0;
let playerSelected = [];
let cpuSelected = [];
let playerTeam = [];
let cpuTeam = [];
let playerFighterIdx = 0;
let cpuFighterIdx = 0;
let round = 1;
let playerTurn = true;
let specialCooldown = 0;
let cpuSpecialCooldown = 0;
let playerDefending = false;
let cpuDefending = false;
let awaitingSwitch = false;

const SPECIAL_COOLDOWN = 2;

// ── NAVEGAÇÃO ──────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goToSelect(mode = 'casual') {
  gameMode = mode;
  currentTowerLevel = 0;
  playerSelected = [];
  renderGrid();
  updatePreview();
  updateCounter();
  document.getElementById('btn-ready').disabled = true;
  showScreen('screen-select');
}

function confirmReady() {
  if (gameMode === 'campaign') {
    cpuSelected = [CAMPAIGN_TOWER[currentTowerLevel]];
  } else {
    const pool = Object.keys(DIGIMONS).filter(k => !playerSelected.includes(k) && !CAMPAIGN_TOWER.includes(k));
    cpuSelected = shuffle(pool).slice(0, 3);
  }

  // Preenche lista de confirmação da CPU
  const cList = document.getElementById('confirm-cpu-list');
  cList.innerHTML = cpuSelected.map(id => `
    <div class="confirm-card ${gameMode === 'campaign' ? 'boss-card' : 'mystery'}">
      ${gameMode === 'campaign' ? `<img src="${DIGIMONS[id].img}"><div class="cname">${DIGIMONS[id].name}</div>` : '???'}
    </div>`).join('');

  const pList = document.getElementById('confirm-player-list');
  pList.innerHTML = playerSelected.map(id => `
    <div class="confirm-card">
      <img src="${DIGIMONS[id].img}">
      <div class="cname">${DIGIMONS[id].name}</div>
    </div>`).join('');

  showScreen('screen-confirm');
}

// ── LÓGICA DE BATALHA ──────────────────────────────────────────
function startBattle() {
  playerTeam = playerSelected.map(id => makeFighter(id, 'player'));
  
  cpuTeam = cpuSelected.map(id => {
    let f = makeFighter(id, 'cpu');
    if (gameMode === 'campaign') {
      f.hp = 200 + (currentTowerLevel * 60); // Boss tem mais vida
      f.maxHp = f.hp;
    }
    return f;
  });

  playerFighterIdx = 0;
  cpuFighterIdx = 0;
  round = 1;
  playerTurn = true;
  specialCooldown = 0;
  cpuSpecialCooldown = 0;
  awaitingSwitch = false;

  document.getElementById('battle-log').innerHTML = gameMode === 'campaign' 
    ? `<p class="log-entry system">🏰 TORRE: Andar ${currentTowerLevel + 1} - ${cpuTeam[0].name}</p>`
    : '<p class="log-entry system">⚡ Batalha Iniciada!</p>';

  renderBattle();
  showScreen('screen-battle');
}

function makeFighter(id, owner) {
  const d = DIGIMONS[id];
  return { ...d, id, owner, hp: 100, maxHp: 100, fainted: false };
}

function renderBattle() {
  renderTeamBar('player-team-bar', playerTeam, playerFighterIdx);
  renderTeamBar('cpu-team-bar',    cpuTeam,    cpuFighterIdx);
  renderFighter('player', playerTeam[playerFighterIdx]);
  renderFighter('cpu',    cpuTeam[cpuFighterIdx]);
  updateRoundUI();
  updateActionPanel();
}

function renderTeamBar(barId, team, activeIdx) {
  const bar = document.getElementById(barId);
  bar.innerHTML = team.map((f, i) => `
    <div class="team-mini ${i === activeIdx ? 'active' : ''} ${f.fainted ? 'fainted' : ''}">
      <img src="${f.img}">
      <div class="mini-hp-bar"><div class="mini-hp-fill" style="width:${(f.hp/f.maxHp)*100}%"></div></div>
    </div>`).join('');
}

function renderFighter(side, fighter) {
  document.getElementById(`${side}-fighter-name`).textContent = fighter.name.toUpperCase();
  document.getElementById(`${side}-img`).src = fighter.img;
  updateHpBar(side, fighter.hp, fighter.maxHp);
}

function updateHpBar(side, hp, maxHp) {
  const pct = Math.max(0, (hp / maxHp) * 100);
  document.getElementById(`${side}-hp-bar`).style.width = pct + '%';
  document.getElementById(`${side}-hp-val`).textContent = Math.round(hp);
}

function updateRoundUI() {
  document.getElementById('round-counter').textContent = `Rodada: ${round}`;
  document.getElementById('turn-indicator').textContent = playerTurn ? 'Sua vez!' : 'CPU pensando...';
}

function updateActionPanel() {
  const pf = playerTeam[playerFighterIdx];
  document.getElementById('hint-attack').textContent = `~${pf.atk} dano`;
  document.getElementById('hint-special').textContent = `~${pf.specialDmg} dano`;
  const btnSpec = document.getElementById('btn-special');
  btnSpec.disabled = !playerTurn || specialCooldown > 0;
  document.getElementById('special-cooldown').textContent = specialCooldown > 0 ? `Especial em ${specialCooldown} t` : 'Especial pronto!';
  document.querySelectorAll('.btn-action').forEach(b => b.disabled = !playerTurn || awaitingSwitch);
}

// ── AÇÕES ──────────────────────────────────────────────────────
function playerAction(action) {
  if (!playerTurn || awaitingSwitch) return;
  const atk = playerTeam[playerFighterIdx];
  const def = cpuTeam[cpuFighterIdx];

  if (action === 'attack') {
    let dmg = Math.max(5, atk.atk - (def.def * 0.3));
    if (cpuDefending) dmg = Math.round(dmg * 0.5);
    def.hp -= dmg;
    addLog(`⚔️ ${atk.name} causou ${Math.round(dmg)} de dano!`, 'player');
  } else if (action === 'defend') {
    playerDefending = true;
    addLog(`🛡️ ${atk.name} está se defendendo!`, 'player');
  } else if (action === 'special') {
    let dmg = atk.specialDmg;
    if (cpuDefending) dmg = Math.round(dmg * 0.6);
    def.hp -= dmg;
    specialCooldown = SPECIAL_COOLDOWN + 1;
    addLog(`✨ ${atk.specialName}! ${atk.flavor}`, 'player');
  }

  if (specialCooldown > 0) specialCooldown--;
  cpuDefending = false;
  renderBattle();
  if (checkFainted(def, 'cpu')) return;
  
  playerTurn = false;
  setTimeout(cpuTurn, 1000);
}

function cpuTurn() {
  const atk = cpuTeam[cpuFighterIdx];
  const def = playerTeam[playerFighterIdx];
  
  // IA Simples
  let action = 'attack';
  if (cpuSpecialCooldown === 0) action = 'special';

  if (action === 'attack') {
    let dmg = Math.max(5, atk.atk - (def.def * 0.3));
    if (playerDefending) dmg = Math.round(dmg * 0.5);
    def.hp -= dmg;
    addLog(`💻 CPU atacou: ${Math.round(dmg)} de dano!`, 'cpu');
  } else if (action === 'special') {
    let dmg = atk.specialDmg;
    if (playerDefending) dmg = Math.round(dmg * 0.6);
    def.hp -= dmg;
    cpuSpecialCooldown = SPECIAL_COOLDOWN + 1;
    addLog(`🔥 CPU Especial: ${atk.specialName}!`, 'cpu');
  }

  if (cpuSpecialCooldown > 0) cpuSpecialCooldown--;
  playerDefending = false;
  renderBattle();
  if (checkFainted(def, 'player')) return;

  round++;
  playerTurn = true;
  renderBattle();
}

function checkFainted(fighter, side) {
  if (fighter.hp > 0) return false;
  fighter.hp = 0;
  fighter.fainted = true;
  addLog(`💀 ${fighter.name} foi derrotado!`, 'system');

  const teamDead = side === 'player' ? playerTeam.every(f => f.fainted) : cpuTeam.every(f => f.fainted);

  if (teamDead) {
    if (side === 'cpu' && gameMode === 'campaign') {
      currentTowerLevel++;
      if (currentTowerLevel < CAMPAIGN_TOWER.length) {
        addLog(`🏆 Andar Limpo! Próximo desafio...`, 'system');
        setTimeout(() => { cpuSelected = [CAMPAIGN_TOWER[currentTowerLevel]]; startBattle(); }, 1500);
        return true;
      }
    }
    setTimeout(() => endGame(side !== 'player'), 1000);
    return true;
  }

  if (side === 'player') {
    awaitingSwitch = true;
    showSwitchPanel();
  } else {
    cpuFighterIdx++;
    cpuSpecialCooldown = 0;
    addLog(`💻 CPU enviou ${cpuTeam[cpuFighterIdx].name}!`, 'system');
    renderBattle();
    playerTurn = true;
  }
  return true;
}

// ── OUTROS ─────────────────────────────────────────────────────
function showSwitchPanel() {
  const panel = document.getElementById('switch-panel');
  const opts = document.getElementById('switch-options');
  panel.classList.remove('hidden');
  opts.innerHTML = playerTeam.filter(f => !f.fainted).map(f => `
    <button class="btn-switch" onclick="switchFighter('${f.id}')">
      <img src="${f.img}"> ${f.name}
    </button>`).join('');
}

function switchFighter(id) {
  playerFighterIdx = playerTeam.findIndex(f => f.id === id);
  awaitingSwitch = false;
  document.getElementById('switch-panel').classList.add('hidden');
  addLog(`🔄 Vai, ${playerTeam[playerFighterIdx].name}!`, 'player');
  renderBattle();
  playerTurn = false;
  setTimeout(cpuTurn, 800);
}

function renderGrid() {
  const grid = document.getElementById('digimon-grid');
  grid.innerHTML = Object.entries(DIGIMONS)
    .filter(([id]) => !CAMPAIGN_TOWER.includes(id))
    .map(([id, d]) => `
    <div class="digi-card" id="card-${id}" onclick="toggleSelect('${id}')">
      <img src="${d.img}">
      <div class="digi-name">${d.name}</div>
    </div>`).join('');
}

function toggleSelect(id) {
  if (playerSelected.includes(id)) {
    playerSelected = playerSelected.filter(x => x !== id);
  } else if (playerSelected.length < 3) {
    playerSelected.push(id);
  }
  updateCardStates();
  updatePreview();
  updateCounter();
  document.getElementById('btn-ready').disabled = playerSelected.length < 3;
}

function updateCardStates() {
  document.querySelectorAll('.digi-card').forEach(card => {
    const id = card.id.replace('card-', '');
    card.classList.toggle('selected', playerSelected.includes(id));
  });
}

function updatePreview() {
  const slots = document.querySelectorAll('#preview-slots .slot');
  slots.forEach((slot, i) => {
    const id = playerSelected[i];
    slot.innerHTML = id ? `<img src="${DIGIMONS[id].img}">` : '?';
    slot.className = id ? 'slot filled' : 'slot empty';
  });
}

function updateCounter() { document.getElementById('counter').textContent = playerSelected.length; }
function addLog(msg, type) {
  const log = document.getElementById('battle-log');
  log.innerHTML += `<p class="log-entry ${type}">${msg}</p>`;
  log.scrollTop = log.scrollHeight;
}
function shuffle(a) { return a.sort(() => Math.random() - 0.5); }
function resetGame() { showScreen('screen-intro'); }
function endGame(win) {
  document.getElementById('result-title').textContent = win ? "VITÓRIA!" : "DERROTA";
  showScreen('screen-result');
}

document.addEventListener('DOMContentLoaded', () => showScreen('screen-intro'));