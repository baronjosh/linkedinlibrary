// Entry point for LinkedIn Library UI.
// Loads posts into localStorage, renders the library, and wires basic actions.

const STORAGE_KEY = 'll_posts';
const POSTS_SOURCE = 'posts.json';

const state = {
  posts: [],
  selectedId: null,
};

const els = {};

function qs(id) {
  return document.getElementById(id);
}

async function fetchPosts() {
  const response = await fetch(POSTS_SOURCE);
  if (!response.ok) {
    throw new Error(`Failed to load posts: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function seedLocalStorage(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored posts, resetting.', e);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveToStorage(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function formatDate(dateString) {
  if (!dateString) return 'Never posted';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function getPreview(content, length = 80) {
  const clean = content.replace(/\s+/g, ' ').trim();
  return clean.length > length ? `${clean.slice(0, length)}…` : clean || 'Untitled';
}

function findNextPost(posts) {
  if (!posts.length) return null;
  return [...posts].sort((a, b) => {
    if (!a.lastPostedAt && !b.lastPostedAt) return 0;
    if (!a.lastPostedAt) return -1;
    if (!b.lastPostedAt) return 1;
    return new Date(a.lastPostedAt) - new Date(b.lastPostedAt);
  })[0];
}

function setStatus(message, isError = false) {
  if (!els.status) return;
  els.status.textContent = message;
  els.status.style.color = isError ? '#f87171' : '#38bdf8';
}

function renderList() {
  const list = els.postList;
  list.innerHTML = '';
  state.posts.forEach((post) => {
    const item = document.createElement('button');
    item.className = 'list-item';
    if (post.id === state.selectedId) {
      item.classList.add('selected');
    }
    item.dataset.id = post.id;

    const title = document.createElement('p');
    title.className = 'item-title';
    title.textContent = getPreview(post.content);

    const meta = document.createElement('p');
    meta.className = 'item-meta';
    meta.textContent = `Last posted: ${formatDate(post.lastPostedAt)}`;

    item.appendChild(title);
    item.appendChild(meta);
    item.addEventListener('click', () => selectPost(post.id));
    list.appendChild(item);
  });

  const label = `${state.posts.length} ${state.posts.length === 1 ? 'item' : 'items'}`;
  els.postCount.textContent = label;
}

function renderDetail() {
  const post = state.posts.find((p) => p.id === state.selectedId);
  if (!post) {
    els.selectedTitle.textContent = 'Choose a post';
    els.selectedLastPosted.textContent = '';
    els.postEditor.value = '';
    els.postEditor.disabled = true;
    els.copyButton.disabled = true;
    els.markButton.disabled = true;
    return;
  }

  els.selectedTitle.textContent = getPreview(post.content, 120);
  els.selectedLastPosted.textContent = `Last posted: ${formatDate(post.lastPostedAt)}`;
  els.postEditor.value = post.content;
  els.postEditor.disabled = false;
  els.copyButton.disabled = false;
  els.markButton.disabled = false;
}

function renderNextPost() {
  const next = findNextPost(state.posts);
  if (!next) {
    els.nextPostTitle.textContent = 'No posts found';
    els.nextPostDate.textContent = '';
    els.copyNextButton.disabled = true;
    return;
  }
  els.nextPostTitle.textContent = getPreview(next.content, 120);
  els.nextPostDate.textContent = `Last posted: ${formatDate(next.lastPostedAt)}`;
  els.copyNextButton.disabled = false;
  els.copyNextButton.onclick = () => copyPost(next);
}

async function copyPost(post) {
  try {
    await navigator.clipboard.writeText(post.content);
    setStatus('Copied to clipboard.');
  } catch (err) {
    console.error('Copy failed:', err);
    setStatus('Copy failed. Check clipboard permissions.', true);
  }
}

function markPosted(postId) {
  const index = state.posts.findIndex((p) => p.id === postId);
  if (index === -1) return;
  state.posts[index].lastPostedAt = new Date().toISOString();
  saveToStorage(state.posts);
  renderList();
  renderDetail();
  renderNextPost();
  setStatus('Marked as posted.');
}

function selectPost(postId) {
  state.selectedId = postId;
  renderList();
  renderDetail();
}

function bindControls() {
  els.copyButton.addEventListener('click', () => {
    const post = state.posts.find((p) => p.id === state.selectedId);
    if (post) copyPost(post);
  });
  els.markButton.addEventListener('click', () => {
    if (state.selectedId != null) markPosted(state.selectedId);
  });
  els.postEditor.addEventListener('input', (e) => {
    const post = state.posts.find((p) => p.id === state.selectedId);
    if (!post) return;
    post.content = e.target.value;
    saveToStorage(state.posts);
    renderList();
    renderNextPost();
    setStatus('Saved edit.');
  });
  els.deleteButton.addEventListener('click', () => {
    if (state.selectedId != null) deletePost(state.selectedId);
  });
  els.newPostButton.addEventListener('click', () => {
    createNewPost();
  });
}

function cacheElements() {
  els.postList = qs('post-list');
  els.postCount = qs('post-count-label');
  els.selectedTitle = qs('selected-title');
  els.selectedLastPosted = qs('selected-last-posted');
  els.postEditor = qs('post-editor');
  els.copyButton = qs('copy-button');
  els.markButton = qs('mark-button');
  els.deleteButton = qs('delete-button');
  els.nextPostTitle = qs('next-post-title');
  els.nextPostDate = qs('next-post-date');
  els.copyNextButton = qs('copy-next-button');
  els.status = qs('status-message');
  els.newPostButton = qs('new-post-button');
}

export async function initializeApp() {
  cacheElements();

  try {
    let posts = loadFromStorage();
    if (!posts.length) {
      posts = await fetchPosts();
      seedLocalStorage(posts);
      setStatus(`Seeded ${posts.length} posts.`);
    } else {
      setStatus(`Loaded ${posts.length} posts.`);
    }
    state.posts = posts;
    state.selectedId = posts[0]?.id ?? null;
    bindControls();
    renderList();
    renderDetail();
    renderNextPost();
  } catch (err) {
    console.error('Initialization failed:', err);
    setStatus('Failed to load posts.', true);
  }
}

function generateNewId() {
  const maxId = state.posts.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
  return maxId + 1;
}

function createNewPost() {
  const newId = generateNewId();
  const newPost = {
    id: newId,
    content: 'New post content...',
    lastPostedAt: null,
  };
  state.posts.unshift(newPost);
  state.selectedId = newId;
  saveToStorage(state.posts);
  renderList();
  renderDetail();
  renderNextPost();
  setStatus('Created new post. You can edit it now.');
  els.postEditor.focus();
}

function deletePost(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;
  const confirmDelete = window.confirm('Delete this post? This cannot be undone.');
  if (!confirmDelete) return;

  state.posts = state.posts.filter((p) => p.id !== postId);
  if (state.selectedId === postId) {
    state.selectedId = state.posts[0]?.id ?? null;
  }
  saveToStorage(state.posts);
  renderList();
  renderDetail();
  renderNextPost();
  setStatus('Post deleted.');
}

// Auto-run on module load.
initializeApp();
