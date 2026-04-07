const createForm = document.getElementById('create-form');
const joinForm = document.getElementById('join-form');
const createResult = document.getElementById('create-result');
const codeText = document.getElementById('code-text');
const roomLabel = document.getElementById('room-label');
const recentList = document.getElementById('recent-list');
const clearRecent = document.getElementById('clear-recent');
const toast = document.getElementById('toast');
const copyBtn = document.getElementById('copy-btn');
const shareBtn = document.getElementById('share-btn');
const ctaCreate = document.getElementById('cta-create');
const ctaJoin = document.getElementById('cta-join');
const joinInput = joinForm.roomCode;

let rooms = loadRooms();
renderRecent();

ctaCreate.addEventListener('click', () => document.getElementById('create-card').scrollIntoView({ behavior: 'smooth' }));
ctaJoin.addEventListener('click', () => document.getElementById('join-card').scrollIntoView({ behavior: 'smooth' }));

createForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = (createForm.roomName.value || 'Unnamed room').trim();
  const code = generateCode();
  const createdAt = new Date().toISOString();

  const entry = { code, name, createdAt };
  rooms = [entry, ...rooms.filter(r => r.code !== code)].slice(0, 20);
  saveRooms(rooms);

  codeText.textContent = code;
  roomLabel.textContent = name;
  createResult.hidden = false;

  showToast('Room created. Code ready to share.');
  renderRecent();
});

joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const code = (joinForm.roomCode.value || '').toUpperCase().replace(/\s+/g, '');
  if (!code) return;

  const existing = rooms.find(r => r.code === code);
  const name = existing ? existing.name : 'Guest room';
  const createdAt = existing ? existing.createdAt : new Date().toISOString();

  rooms = [{ code, name, createdAt }, ...rooms.filter(r => r.code !== code)].slice(0, 20);
  saveRooms(rooms);
  renderRecent();

  showToast(existing ? `Joining "${name}" with code ${code}.` : `Joining room with code ${code}.`);
  joinForm.reset();
});

copyBtn.addEventListener('click', () => {
  const code = codeText.textContent;
  navigator.clipboard?.writeText(code)
    .then(() => showToast('Code copied to clipboard.'))
    .catch(() => showToast('Unable to copy. Please copy manually.'));
});

shareBtn.addEventListener('click', async () => {
  const code = codeText.textContent;
  const text = `Join my room with this code: ${code}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Room code', text });
      showToast('Shared successfully.');
      return;
    } catch (_) {
      // Fall through to copy if sharing is cancelled or fails.
    }
  }
  navigator.clipboard?.writeText(text)
    .then(() => showToast('Share text copied to clipboard.'))
    .catch(() => showToast('Unable to share. Copy manually if needed.'));
});

clearRecent.addEventListener('click', () => {
  rooms = [];
  saveRooms(rooms);
  renderRecent();
  showToast('Recent rooms cleared.');
});

function renderRecent() {
  recentList.innerHTML = '';
  if (!rooms.length) {
    recentList.innerHTML = '<p class="dim">No rooms yet — create one to see it here.</p>';
    return;
  }

  rooms.forEach((room) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'recent-item';

    const left = document.createElement('div');
    left.innerHTML = `<div class="label">${room.code}</div><div class="muted">${room.name}</div>`;

    const btn = document.createElement('button');
    btn.className = 'btn btn-ghost';
    btn.textContent = 'Join';
    btn.addEventListener('click', () => {
      joinInput.value = room.code;
      joinInput.focus();
      showToast(`Code ${room.code} ready to join.`);
    });

    wrapper.append(left, btn);
    recentList.appendChild(wrapper);
  });
}

function loadRooms() {
  try {
    return JSON.parse(localStorage.getItem('rooms')) || [];
  } catch {
    return [];
  }
}

function saveRooms(list) {
  localStorage.setItem('rooms', JSON.stringify(list));
}

function generateCode() {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const chunk = (len, alphabet) =>
    Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `${chunk(3, letters)}-${chunk(4, '0123456789')}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}
