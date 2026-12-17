// Названия месяцев и дней недели для вывода дат
const MONTHS_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DOW_RU = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];

// Команды форматирования для подсветки кнопок
const STATE_CMDS = ['bold','italic','underline','insertUnorderedList','insertOrderedList','justifyLeft','justifyCenter','justifyRight'];

const STORAGE_KEY = 'notes_app_v2';

let notes = [];
try {
  notes = (JSON.parse(localStorage.getItem(STORAGE_KEY)) || []).filter(n => !(n.id >= 1 && n.id <= 9));
} catch { notes = []; }

let activeId = notes[0]?.id ?? null;
let searchQuery = '';
let sortMode = 'date-desc';
let savedRange = null;

const $ = id => document.getElementById(id);
const notesScrollEl = $('notes-scroll');
const editorEl = $('editor');
const parserDiv = document.createElement('div'); // для превращения HTML в текст

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));

function stripHtml(html) {
  parserDiv.innerHTML = html || '';
  return parserDiv.textContent || '';
}

function formatDateParts(iso) {
  const d = new Date(iso + 'T00:00:00');
  return { day: d.getDate(), dow: DOW_RU[d.getDay()], month: d.getMonth(), year: d.getFullYear() };
}

function getFilteredSorted() {
  const q = searchQuery.trim().toLowerCase();
  const list = q
    ? notes.filter(n => (n.title || '').toLowerCase().includes(q) || stripHtml(n.body).toLowerCase().includes(q))
    : notes.slice();

  if (sortMode === 'date-desc') list.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  else if (sortMode === 'date-asc') list.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  else if (sortMode === 'title') list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'ru'));
  return list;
}

function updateCardPreview(note) {
  const card = notesScrollEl.querySelector(`.note-item[data-id="${note.id}"]`);
  if (!card) return;
  card.querySelector('strong').textContent = note.title || 'Без названия';
  card.querySelector('.snippet').textContent = stripHtml(note.body);
}

function renderList() {
  const list = getFilteredSorted();
  notesScrollEl.textContent = '';

  if (!list.length) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:30px 18px;color:#9ca3af;font-size:15px;text-align:center;';
    empty.textContent = 'Заметок пока нет';
    notesScrollEl.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment(); // быстрая вставка всех карточек за раз
  let lastMonthKey = '';

  for (const n of list) {
    const p = formatDateParts(n.date);
    const mk = `${p.year}-${p.month}`;

    // Группировка по месяцам
    if (mk !== lastMonthKey) {
      const lbl = document.createElement('div');
      lbl.className = 'month-label';
      lbl.textContent = `${MONTHS_RU[p.month]} ${p.year}`;
      frag.appendChild(lbl);
      lastMonthKey = mk;
    }

    const item = document.createElement('div');
    item.className = 'note-item' + (n.id === activeId ? ' active' : '');
    item.dataset.id = n.id;

    const dateBox = document.createElement('div');
    dateBox.className = 'note-date';
    const dayEl = document.createElement('div');
    dayEl.className = 'day';
    dayEl.textContent = p.day;
    const dowEl = document.createElement('div');
    dowEl.className = 'dow';
    dowEl.textContent = p.dow;
    dateBox.append(dayEl, dowEl);

    const prevBox = document.createElement('div');
    prevBox.className = 'note-preview';
    const titleEl = document.createElement('strong');
    titleEl.textContent = n.title || 'Без названия';
    const snipEl = document.createElement('div');
    snipEl.className = 'snippet';
    snipEl.textContent = stripHtml(n.body);
    prevBox.append(titleEl, snipEl);

    item.append(dateBox, prevBox);
    frag.appendChild(item);
  }

  notesScrollEl.appendChild(frag);
}

// Клик по заметке в списке
notesScrollEl.addEventListener('click', e => {
  const item = e.target.closest('.note-item');
  if (!item) return;
  const id = Number(item.dataset.id);
  if (id === activeId) return;

  notesScrollEl.querySelector('.note-item.active')?.classList.remove('active');
  item.classList.add('active');
  activeId = id;
  savedRange = null;
  renderEditor();
});

// Сохранить выделение (чтобы не потерять при клике на кнопку панели)
function storeSelection(bodyEl) {
  const sel = window.getSelection();
  if (sel?.rangeCount > 0 && bodyEl.contains(sel.getRangeAt(0).commonAncestorContainer)) {
    savedRange = sel.getRangeAt(0).cloneRange();
  }
}

// Восстановить выделение
function restoreSelection(bodyEl) {
  bodyEl.focus();
  if (!savedRange) return;
  try {
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  } catch {}
}

// Подсветить активные кнопки панели
function updateToolbarButtons() {
  const toolbar = $('toolbar');
  if (!toolbar) return;
  for (const cmd of STATE_CMDS) {
    const btn = toolbar.querySelector(`button[data-cmd="${cmd}"]`);
    if (btn) {
      try { btn.classList.toggle('active', document.queryCommandState(cmd)); } catch {}
    }
  }
}

// Слежка за выделением текста
document.addEventListener('selectionchange', () => {
  const bodyEl = $('body-input');
  if (bodyEl && document.activeElement === bodyEl) {
    storeSelection(bodyEl);
    updateToolbarButtons();
  }
});

// Отрисовка редактора
function renderEditor() {
  editorEl.textContent = '';
  const note = notes.find(n => n.id === activeId);

  if (!note) {
    editorEl.appendChild($('tpl-empty').content.cloneNode(true));
    $('btn-empty-create').addEventListener('click', createNote);
    return;
  }

  editorEl.appendChild($('tpl-editor').content.cloneNode(true));

  const p = formatDateParts(note.date);
  $('note-meta').textContent = `${p.day} ${MONTHS_RU[p.month].toLowerCase()} ${p.year}`;

  const titleInput = $('title-input');
  const bodyEl = $('body-input');

  titleInput.value = note.title || '';
  bodyEl.innerHTML = note.body || '';

  // Сохранение и обновление превью
  const syncNote = () => {
    note.body = bodyEl.innerHTML;
    save();
    updateCardPreview(note);
  };

  // Выполнить команду форматирования
  const execFormat = (cmd, val = null) => {
    restoreSelection(bodyEl);
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, val);
    storeSelection(bodyEl);
    updateToolbarButtons();
    syncNote();
  };

  // Ввод заголовка
  titleInput.addEventListener('input', e => {
    note.title = e.target.value;
    save();
    if (sortMode === 'title') renderList();
    else updateCardPreview(note);
  });

  // сохранение через 200 мс после последнего ввода
  let saveTimer = null;
  bodyEl.addEventListener('input', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(syncNote, 200);
  });

  const toolbar = $('toolbar');

  toolbar.addEventListener('mousedown', e => {
    if (e.target.closest('button')) e.preventDefault();
    else if (e.target.matches('select, input')) storeSelection(bodyEl);
  });

  toolbar.addEventListener('click', e => {
    const btn = e.target.closest('button[data-cmd]');
    if (btn) execFormat(btn.dataset.cmd, btn.dataset.val || null);
  });

  $('font-size-select').addEventListener('change', e => {
    if (!e.target.value) return;
    execFormat('fontSize', e.target.value);
    e.target.value = '';
  });

  $('fore-color').addEventListener('input', e => {
    $('fore-indicator').style.borderBottomColor = e.target.value;
    execFormat('foreColor', e.target.value);
  });

  $('back-color').addEventListener('input', e => {
    $('back-indicator').style.background = e.target.value;
    execFormat('hiliteColor', e.target.value);
  });

  // Удаление заметки
  $('btn-delete').addEventListener('click', () => {
    if (!confirm('Удалить заметку?')) return;
    notes = notes.filter(n => n.id !== note.id);
    save();
    activeId = getFilteredSorted()[0]?.id ?? null;
    savedRange = null;
    renderList();
    renderEditor();
  });
}

// Создание новой заметки
function createNote() {
  const newNote = { id: Date.now(), date: new Date().toISOString().slice(0, 10), title: '', body: '' };
  notes.push(newNote);
  activeId = newNote.id;
  savedRange = null;
  save();
  renderList();
  renderEditor();
  setTimeout(() => $('title-input')?.focus(), 0);
}

$('btn-new').addEventListener('click', createNote);
$('search').addEventListener('input', e => { searchQuery = e.target.value; renderList(); });
$('sort-select').addEventListener('change', e => { sortMode = e.target.value; renderList(); });

renderList();
renderEditor();
