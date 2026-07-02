const API = '/api';
let contentCache = [];
let editingId = null;

// ---------- Helpers ----------
function $(id) { return document.getElementById(id); }

function excerpt(text, len = 140) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len) + '…' : text;
}

async function apiCall(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ---------- Load & Render Content ----------
async function loadContent() {
  try {
    contentCache = await apiCall(`${API}/content`);
    renderContent();
  } catch (err) {
    $('contentList').innerHTML = `<p class="empty-state">Failed to load content: ${err.message}</p>`;
  }
}

function renderContent() {
  const search = $('searchBox').value.toLowerCase();
  const statusFilter = $('filterStatus').value;

  let items = contentCache.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search) ||
      item.body.toLowerCase().includes(search);
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const list = $('contentList');
  if (items.length === 0) {
    list.innerHTML = `<p class="empty-state">No content yet. Create some above!</p>`;
    return;
  }

  list.innerHTML = items
    .map(
      (item) => `
    <div class="content-card" data-id="${item.id}">
      <span class="badge ${item.status}">${item.status}</span>
      <span class="badge" style="background:#dfe6e9;color:#2d3436;">${item.category || 'General'}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="excerpt">${escapeHtml(excerpt(item.body))}</p>
      ${
        item.tags && item.tags.length
          ? `<div class="tags">${item.tags.map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join('')}</div>`
          : ''
      }
      <div class="card-actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    </div>`
    )
    .join('');

  list.querySelectorAll('.edit-btn').forEach((btn) =>
    btn.addEventListener('click', (e) => openEditModal(e.target.closest('.content-card').dataset.id))
  );
  list.querySelectorAll('.delete-btn').forEach((btn) =>
    btn.addEventListener('click', (e) => deleteContent(e.target.closest('.content-card').dataset.id))
  );
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Create Content ----------
$('contentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = $('title').value.trim();
  const body = $('body').value.trim();
  const category = $('category').value.trim();
  const status = $('status').value;

  if (!title || !body) return;

  try {
    await apiCall(`${API}/content`, {
      method: 'POST',
      body: JSON.stringify({ title, body, category, status }),
    });
    $('contentForm').reset();
    $('statusMsg').textContent = 'Content saved!';
    await loadContent();
    setTimeout(() => ($('statusMsg').textContent = ''), 2000);
  } catch (err) {
    $('statusMsg').textContent = 'Error: ' + err.message;
  }
});

// ---------- AI Generate ----------
$('btnGenerate').addEventListener('click', async () => {
  const topic = $('aiTopic').value.trim();
  if (!topic) {
    $('statusMsg').textContent = 'Enter a topic first.';
    return;
  }
  const tone = $('aiTone').value;
  const length = $('aiLength').value;

  $('statusMsg').textContent = 'Generating with AI...';
  try {
    const { content } = await apiCall(`${API}/ai/generate`, {
      method: 'POST',
      body: JSON.stringify({ topic, tone, length }),
    });
    $('title').value = topic;
    $('body').value = content;
    $('statusMsg').textContent = 'AI draft ready. Review and save!';
  } catch (err) {
    $('statusMsg').textContent = 'AI Error: ' + err.message;
  }
});

// ---------- Delete ----------
async function deleteContent(id) {
  if (!confirm('Delete this content item?')) return;
  try {
    await apiCall(`${API}/content/${id}`, { method: 'DELETE' });
    await loadContent();
  } catch (err) {
    alert('Error deleting: ' + err.message);
  }
}

// ---------- Edit Modal ----------
function openEditModal(id) {
  const item = contentCache.find((i) => i.id === id);
  if (!item) return;
  editingId = id;

  $('editTitle').value = item.title;
  $('editBody').value = item.body;
  $('editCategory').value = item.category || '';
  $('editStatus').value = item.status;
  renderEditTags(item.tags || []);
  $('editStatusMsg').textContent = '';
  $('editModal').classList.remove('hidden');
}

function renderEditTags(tags) {
  $('editTags').innerHTML = tags.length
    ? tags.map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join('')
    : '';
}

$('btnCloseModal').addEventListener('click', () => {
  $('editModal').classList.add('hidden');
  editingId = null;
});

$('btnSaveEdit').addEventListener('click', async () => {
  if (!editingId) return;
  try {
    await apiCall(`${API}/content/${editingId}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: $('editTitle').value.trim(),
        body: $('editBody').value.trim(),
        category: $('editCategory').value.trim(),
        status: $('editStatus').value,
      }),
    });
    $('editModal').classList.add('hidden');
    editingId = null;
    await loadContent();
  } catch (err) {
    $('editStatusMsg').textContent = 'Error: ' + err.message;
  }
});

$('btnImprove').addEventListener('click', async () => {
  const text = $('editBody').value.trim();
  if (!text) return;
  $('editStatusMsg').textContent = 'Improving with AI...';
  try {
    const { content } = await apiCall(`${API}/ai/improve`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    $('editBody').value = content;
    $('editStatusMsg').textContent = 'Improved! Review before saving.';
  } catch (err) {
    $('editStatusMsg').textContent = 'AI Error: ' + err.message;
  }
});

$('btnSummarize').addEventListener('click', async () => {
  const text = $('editBody').value.trim();
  if (!text) return;
  $('editStatusMsg').textContent = 'Summarizing with AI...';
  try {
    const { summary, tags } = await apiCall(`${API}/ai/summarize`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    renderEditTags(tags || []);
    if (editingId) {
      await apiCall(`${API}/content/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify({ summary, tags }),
      });
      await loadContent();
    }
    $('editStatusMsg').textContent = `Summary: ${summary}`;
  } catch (err) {
    $('editStatusMsg').textContent = 'AI Error: ' + err.message;
  }
});

// ---------- Filters ----------
$('searchBox').addEventListener('input', renderContent);
$('filterStatus').addEventListener('change', renderContent);

// ---------- Init ----------
loadContent();
