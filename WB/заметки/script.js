const MONTHS_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DOW_RU = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];

// Команды форматирования, для которых будем подсвечивать активные кнопки
const STATE_CMDS = ['bold','italic','underline','insertUnorderedList','insertOrderedList','justifyLeft','justifyCenter','justifyRight'];

// Ключ, под которым заметки хранятся в localStorage
const STORAGE_KEY = 'notes_app_v2';


let notes = [];

try {
  // попытка прочтения данных из локального хранилища и их переноса в заметки
  // убираем старые тестовые заметки с id от 1 до 9 (от предыдущей версии)
  notes = (JSON.parse(localStorage.getItem(STORAGE_KEY)) || []).filter(n => !(n.id >= 1 && n.id <= 9));
} catch {
  // если json битый - новая заметка
  notes = [];
}

// id заметки, открытой в редакторе. Если заметок нет — null.
let activeId = notes[0]?.id ?? null;

// Текущая поисковая строка (для фильтрации списка)
let searchQuery = '';

// Режим сортировки: 'date-desc' (новые сверху), 'date-asc', 'title'
let sortMode = 'date-desc';

// Сохранённое выделение текста в редакторе (чтобы не потерять его при клике на кнопку панели)
let savedRange = null;

// функция для document.getElementById
const $ = id => document.getElementById(id);

const notesScrollEl = $('notes-scroll'); // контейнер, куда рендерится список заметок
const editorEl = $('editor');            // контейнер редактора

// используется для превращения HTML в чистый текст (stripHtml)
const parserDiv = document.createElement('div');

// Записывает массив notes в localStorage в виде JSON-строки
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));

function stripHtml(html) {
  parserDiv.innerHTML = html || '';
  return parserDiv.textContent || '';
}

// Разбирает строку даты 'YYYY-MM-DD' на части: число, день недели, месяц, год
function formatDateParts(iso) {
  const d = new Date(iso + 'T00:00:00');
  return {
    day: d.getDate(),
    dow: DOW_RU[d.getDay()],
    month: d.getMonth(),
    year: d.getFullYear()
  };
}

//фильтр заметок по поиску, потом сортировка
function getFilteredSorted() {
  const q = searchQuery.trim().toLowerCase();

  // Если есть запрос — ищем совпадение в заголовке или тексте
  const list = q
    ? notes.filter(n =>
        (n.title || '').toLowerCase().includes(q) ||
        stripHtml(n.body).toLowerCase().includes(q)
      )
    : notes.slice(); // иначе — копия всех заметок (чтобы не менять оригинал)

  // Сортировка по выбранному режиму
  if (sortMode === 'date-desc') {
    list.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  } else if (sortMode === 'date-asc') {
    list.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  } else if (sortMode === 'title') {
    list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'ru'));
  }

  return list;
}

// Обновляет заголовок и сниппет конкретной карточки в списке (без полной перерисовки)
function updateCardPreview(note) {
  const card = notesScrollEl.querySelector(`.note-item[data-id="${note.id}"]`);
  if (!card) return;

  card.querySelector('strong').textContent = note.title || 'Без названия';
  card.querySelector('.snippet').textContent = stripHtml(note.body);
}

// Полностью перерисовывает левую панель со списком заметок
function renderList() {
  const list = getFilteredSorted();
  notesScrollEl.textContent = ''; // очищаем старый список

  // показываем заглушку если заметок нет
  if (!list.length) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:30px 18px;color:#9ca3af;font-size:15px;text-align:center;';
    empty.textContent = 'Заметок пока нет';
    notesScrollEl.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  let lastMonthKey = '';

  for (const n of list) {
    const p = formatDateParts(n.date);
    const mk = `${p.year}-${p.month}`;

    // Если сменился месяц — добавляем заголовок месяца
    if (mk !== lastMonthKey) {
      const lbl = document.createElement('div');
      lbl.className = 'month-label';
      lbl.textContent = `${MONTHS_RU[p.month]} ${p.year}`;
      frag.appendChild(lbl);
      lastMonthKey = mk;
    }

    // Карточка заметки
    const item = document.createElement('div');
    item.className = 'note-item' + (n.id === activeId ? ' active' : '');
    item.dataset.id = n.id;

    // Блок с датой: число + день недели
    const dateBox = document.createElement('div');
    dateBox.className = 'note-date';

    const dayEl = document.createElement('div');
    dayEl.className = 'day';
    dayEl.textContent = p.day;

    const dowEl = document.createElement('div');
    dowEl.className = 'dow';
    dowEl.textContent = p.dow;

    dateBox.append(dayEl, dowEl);

  //заголовок + сниппет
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

// При клике на карточку в списке переключаемся на эту заметку
notesScrollEl.addEventListener('click', e => {
  const item = e.target.closest('.note-item');
  if (!item) return;

  const id = Number(item.dataset.id);
  if (id === activeId) return; // уже открыта

  notesScrollEl.querySelector('.note-item.active')?.classList.remove('active');
  item.classList.add('active');

  activeId = id;
  savedRange = null;
  renderEditor();
});

// Сохраняет текущее выделение текста в редакторе в переменную savedRange
function storeSelection(bodyEl) {
  const sel = window.getSelection();
  if (sel?.rangeCount > 0 && bodyEl.contains(sel.getRangeAt(0).commonAncestorContainer)) {
    savedRange = sel.getRangeAt(0).cloneRange();
  }
}

// Восстанавливает сохранённое выделение (после клика по кнопке панели)
function restoreSelection(bodyEl) {
  bodyEl.focus();
  if (!savedRange) return;

  try {
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  } catch {}
}

// Подсвечивает активные кнопки на панели (например, bold, если текст жирный)
function updateToolbarButtons() {
  const toolbar = $('toolbar');
  if (!toolbar) return;

  for (const cmd of STATE_CMDS) {
    const btn = toolbar.querySelector(`button[data-cmd="${cmd}"]`);
    if (btn) {
      try {
        btn.classList.toggle('active', document.queryCommandState(cmd));
      } catch {}
    }
  }
}

document.addEventListener('selectionchange', () => {
  const bodyEl = $('body-input');
  if (bodyEl && document.activeElement === bodyEl) {
    storeSelection(bodyEl);
    updateToolbarButtons();
  }
});

// Отрисовывает редактор для активной заметки (или заглушку, если её нет)
function renderEditor() {
  editorEl.textContent = '';
  const note = notes.find(n => n.id === activeId);

  // Если активной заметки нет — показываем заглушку с кнопкой «создать»
  if (!note) {
    editorEl.appendChild($('tpl-empty').content.cloneNode(true));
    $('btn-empty-create').addEventListener('click', createNote);
    return;
  }

  // Клонируем шаблон редактора из <template id="tpl-editor">
  editorEl.appendChild($('tpl-editor').content.cloneNode(true));

  // Дата в формате «дд месяц гггг»
  const p = formatDateParts(note.date);
  $('note-meta').textContent = `${p.day} ${MONTHS_RU[p.month].toLowerCase()} ${p.year}`;

  const titleInput = $('title-input');
  const bodyEl = $('body-input');

  titleInput.value = note.title || '';
  bodyEl.innerHTML = note.body || '';

  // Синхронизация: берём текст из редактора, сохраняем в массив и обновляем превью карточки
  const syncNote = () => {
    note.body = bodyEl.innerHTML;
    save();
    updateCardPreview(note);
  };

  // Выполнить команду форматирования (bold, italic, fontSize и т.д.)
  const execFormat = (cmd, val = null) => {
    restoreSelection(bodyEl);           // вернуть выделение
    document.execCommand('styleWithCSS', false, true); // форматирование через CSS
    document.execCommand(cmd, false, val); // сама команда
    storeSelection(bodyEl);             // запомнить новое выделение
    updateToolbarButtons();             // обновить подсветку кнопок
    syncNote();                         // сохранить изменения
  };

  // Ввод заголовка
  titleInput.addEventListener('input', e => {
    note.title = e.target.value;
    save();

    // Если сортируем по названию — перерисовываем список, иначе просто обновляем карточку
    if (sortMode === 'title') renderList();
    else updateCardPreview(note);
  });

  // Ввод тела заметки: debounce 200 мс (сохраняем не на каждый символ)
  let saveTimer = null;
  bodyEl.addEventListener('input', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(syncNote, 200);
  });

  const toolbar = $('toolbar');

  // Не даём кнопкам панели забирать фокус (иначе выделение сбросится)
  toolbar.addEventListener('mousedown', e => {
    if (e.target.closest('button')) {
      e.preventDefault();
    } else if (e.target.matches('select, input')) {
      storeSelection(bodyEl);
    }
  });

  // Клик по кнопкам с data-cmd (bold, italic, списки, выравнивание)
  toolbar.addEventListener('click', e => {
    const btn = e.target.closest('button[data-cmd]');
    if (btn) execFormat(btn.dataset.cmd, btn.dataset.val || null);
  });

  // Выбор размера шрифта из выпадающего списка
  $('font-size-select').addEventListener('change', e => {
    if (!e.target.value) return;
    execFormat('fontSize', e.target.value);
    e.target.value = '';
  });

  // Выбор цвета текста
  $('fore-color').addEventListener('input', e => {
    $('fore-indicator').style.borderBottomColor = e.target.value;
    execFormat('foreColor', e.target.value);
  });

  // Выбор цвета фона (выделения)
  $('back-color').addEventListener('input', e => {
    $('back-indicator').style.background = e.target.value;
    execFormat('hiliteColor', e.target.value);
  });

  // Удаление текущей заметки
  $('btn-delete').addEventListener('click', () => {
    if (!confirm('Удалить заметку?')) return;

    notes = notes.filter(n => n.id !== note.id);
    save();

    // Открываем первую доступную заметку (или null, если пусто)
    activeId = getFilteredSorted()[0]?.id ?? null;
    savedRange = null;

    renderList();
    renderEditor();
  });
}

// Создаёт новую заметку, сохраняет и открывает её в редакторе
function createNote() {
  const newNote = {
    id: Date.now(),                                 // уникальный id = текущее время
    date: new Date().toISOString().slice(0, 10),    // дата в формате YYYY-MM-DD
    title: '',
    body: ''
  };

  notes.push(newNote);
  activeId = newNote.id;
  savedRange = null;

  save();
  renderList();
  renderEditor();

  // Ставим фокус в поле заголовка
  setTimeout(() => $('title-input')?.focus(), 0);
}

// Кнопка «Новая заметка»
$('btn-new').addEventListener('click', createNote);

// Поле поиска
$('search').addEventListener('input', e => {
  searchQuery = e.target.value;
  renderList();
});

// Выбор режима сортировки
$('sort-select').addEventListener('change', e => {
  sortMode = e.target.value;
  renderList();
});
// старт
renderList();
renderEditor();
