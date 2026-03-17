const state = {
  allGames: [],
  filteredGames: [],
  page: 1,
  pageSize: 50,
};

const gamesGrid = document.getElementById('gamesGrid');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search');
const categoryFilter = document.getElementById('categoryFilter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageLabel = document.getElementById('pageLabel');
const modal = document.getElementById('playerModal');
const modalTitle = document.getElementById('modalTitle');
const gameFrame = document.getElementById('gameFrame');
const closeModal = document.getElementById('closeModal');

async function fetchGames() {
  statusEl.textContent = 'Loading games...';

  try {
    const response = await fetch(`/api/games?page=${state.page}&num=${state.pageSize}`);

    if (!response.ok) {
      throw new Error(`Feed error (${response.status})`);
    }

    state.allGames = await response.json();
    applyFilters();
    updateCategoryOptions();
    pageLabel.textContent = `Page ${state.page}`;
    prevBtn.disabled = state.page <= 1;
    nextBtn.disabled = state.allGames.length < state.pageSize;
  } catch (error) {
    statusEl.textContent = `Failed to load games: ${error.message}`;
  }
}

function updateCategoryOptions() {
  const categories = [...new Set(state.allGames.map((game) => game.category || 'Other'))].sort();
  const currentValue = categoryFilter.value;

  categoryFilter.innerHTML = '<option value="all">All categories</option>';

  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  if ([...categoryFilter.options].some((opt) => opt.value === currentValue)) {
    categoryFilter.value = currentValue;
  }
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  state.filteredGames = state.allGames.filter((game) => {
    const name = String(game.title || '').toLowerCase();
    const gameCategory = game.category || 'Other';
    const matchSearch = !query || name.includes(query);
    const matchCategory = category === 'all' || category === gameCategory;
    return matchSearch && matchCategory;
  });

  renderGames();
}

function renderGames() {
  gamesGrid.innerHTML = '';

  if (!state.filteredGames.length) {
    statusEl.textContent = 'No games found for current filters.';
    return;
  }

  statusEl.textContent = `Showing ${state.filteredGames.length} games.`;

  state.filteredGames.forEach((game) => {
    const card = document.createElement('article');
    card.className = 'game-card';

    card.innerHTML = `
      <img src="${game.thumb || ''}" alt="${game.title || 'Game thumbnail'}" loading="lazy" />
      <div class="game-info">
        <h3>${game.title || 'Untitled game'}</h3>
        <div class="game-meta">${game.category || 'Other'}</div>
        <button class="play-btn" type="button">Play now</button>
      </div>
    `;

    card.querySelector('.play-btn').addEventListener('click', () => openPlayer(game));
    gamesGrid.appendChild(card);
  });
}

function openPlayer(game) {
  modalTitle.textContent = game.title || 'Game';
  gameFrame.src = game.url || '';
  modal.showModal();
}

function closePlayer() {
  modal.close();
  gameFrame.src = '';
}

searchInput.addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
prevBtn.addEventListener('click', () => {
  if (state.page > 1) {
    state.page -= 1;
    fetchGames();
  }
});
nextBtn.addEventListener('click', () => {
  state.page += 1;
  fetchGames();
});
closeModal.addEventListener('click', closePlayer);
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closePlayer();
  }
});

fetchGames();
