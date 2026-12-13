const fileInput = document.getElementById('fileInput');
const fileStatus = document.getElementById('fileStatus');
const chooseBtn = document.getElementById('chooseBtn');
const dropZone = document.getElementById('dropZone');
const note = document.getElementById('note');
const cards = document.querySelectorAll('.card');

const labels = {
  summarize: 'Summarize',
  quiz: 'Generate quiz',
  ask: 'Ask questions'
};

let selectedFile = null;
let isUploaded = false;

let pdfName = '';
const items = [];      // every answer, summary and quiz from this visit
let openItem = null;   // the one shown in the popup


// ==============================
// PDF UPLOAD FUNCTION
// ==============================

async function uploadPdf(file) {
  isUploaded = false;

  note.textContent = "Uploading and processing your PDF... Please wait.";

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch("http://127.0.0.1:8001/upload", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "PDF upload failed.");
    }

    isUploaded = true;
    pdfName = data.filename;

    note.textContent =
      `Success! ${data.filename} processed. ` +
      `${data.total_pages} pages and ${data.total_chunks} chunks created.`;

    fileStatus.textContent = `Uploaded: ${data.filename}`;

    note.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });

  } catch (error) {
    isUploaded = false;
    note.textContent = "Upload error: " + error.message;
    fileStatus.textContent = "Upload failed. Please try again.";
  }
}


// ==============================
// PDF SELECTION FUNCTION
// ==============================

function setFile(file) {
  if (!file) return;

  const isPdf =
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf');

  if (!isPdf) {
    selectedFile = null;
    isUploaded = false;

    fileStatus.textContent =
      'That file is not a PDF. Choose a .pdf file.';

    chooseBtn.textContent = 'Choose PDF';
    return;
  }

  selectedFile = file;

  const mb = (file.size / 1024 / 1024).toFixed(2);

  fileStatus.textContent =
    `Selected: ${file.name} (${mb} MB)`;

  chooseBtn.textContent = 'Change PDF';

  uploadPdf(file);
}


// ==============================
// FILE INPUT EVENTS
// ==============================

chooseBtn.addEventListener('click', () => {
  fileInput.click();
});

fileInput.addEventListener('change', () => {
  setFile(fileInput.files[0]);
});


// ==============================
// DRAG AND DROP EVENTS
// ==============================

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragging');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('dragging');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragging');
  setFile(e.dataTransfer.files[0]);
});


// ==============================
// POPUP AND HISTORY
// ==============================

const sheet = document.getElementById('sheet');
const sheetBody = document.getElementById('sheetBody');

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, className, onClick) {
  const node = el('button', text, className);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

// Turns headings, bullets and **bold** into real formatting (no raw HTML).
function formatText(text) {
  const box = el('div', '', 'reading');
  let list = null;

  String(text).split('\n').forEach((raw) => {
    let line = raw.trim();
    if (!line) { list = null; return; }

    const bullet = line.match(/^([-*•]|\d+[.)])\s+(.*)/);
    const heading = line.match(/^#{1,6}\s+(.*)/);
    let node;

    if (bullet) {
      const type = /\d/.test(bullet[1]) ? 'OL' : 'UL';
      if (!list || list.tagName !== type) {
        list = el(type);
        if (type === 'OL') list.start = parseInt(bullet[1], 10);
        box.appendChild(list);
      }
      node = list.appendChild(el('li'));
      line = bullet[2];
    } else {
      list = null;
      node = box.appendChild(el(heading ? 'h3' : 'p'));
      if (heading) line = heading[1];
    }

    line.split(/\*\*(.+?)\*\*/).forEach((part, i) => {
      node.append(i % 2 ? el('strong', part) : part);
    });
  });
  return box;
}

function addItem(title, sub) {
  const item = { title, sub, status: 'loading' };
  items.unshift(item);
  renderHistory();
  showItem(item);
  return item;
}

function finishItem(item, changes) {
  Object.assign(item, { status: 'done' }, changes);
  renderHistory();
  if (openItem === item && sheet.open) renderSheet();
}

function renderHistory() {
  const list = document.getElementById('historyList');
  list.replaceChildren();

  items.forEach((item) => {
    const row = button('', 'glass', () => showItem(item));
    const state = item.status === 'loading' ? ' (working…)'
      : item.status === 'error' ? ' (failed)' : '';
    row.append(el('strong', item.title), el('span', item.sub + state));
    list.appendChild(el('li')).appendChild(row);
  });

  document.getElementById('history').hidden = items.length === 0;
}

function showItem(item) {
  openItem = item;
  renderSheet();
  if (!sheet.open) sheet.showModal();
}

function renderSheet() {
  const item = openItem;
  document.getElementById('sheetTitle').textContent = item.title;
  document.getElementById('sheetSub').textContent = item.sub;
  sheetBody.replaceChildren();
  sheetBody.scrollTop = 0;

  if (item.status === 'loading') {
    sheetBody.appendChild(el('p', 'Working on it… This may take a moment.', 'loading'));
  } else if (item.status === 'error') {
    sheetBody.appendChild(el('p', item.error, 'error'));
  } else if (item.quiz) {
    renderQuiz(item.quiz);
  } else {
    sheetBody.appendChild(formatText(item.text));
    if (item.pages) sheetBody.appendChild(el('p', item.pages, 'pages-used'));
  }
}

document.getElementById('sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => {
  if (e.target === sheet) sheet.close();   // click outside the popup
});

// Sends a request to the backend and returns its JSON.
async function callApi(path, options, fallback) {
  const response = await fetch("http://127.0.0.1:8001" + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || fallback);
  return data;
}

function ready(what) {
  if (isUploaded) return true;
  note.textContent = `Please upload a PDF and wait for processing before ${what}.`;
  return false;
}


// ==============================
// SUMMARIZE
// ==============================

async function generateSummary() {
  if (!ready('generating a summary')) return;
  const item = addItem('Document summary', `Key points from ${pdfName}`);

  try {
    const data = await callApi('/summarize', { method: 'POST' },
      'Failed to generate summary.');
    finishItem(item, { text: data.summary });
  } catch (error) {
    finishItem(item, { status: 'error', error: 'Summary error: ' + error.message });
  }
}


// ==============================
// QUIZ
// ==============================

async function generateQuiz(forceNew) {
  if (!ready('generating a quiz')) return;

  // Reopen the quiz already made for this PDF instead of losing progress.
  const existing = items.find((i) => i.isQuiz && i.pdf === pdfName && i.status !== 'error');
  if (existing && !forceNew) { showItem(existing); return; }

  const item = addItem('Study quiz', `Questions from ${pdfName}`);
  item.isQuiz = true;
  item.pdf = pdfName;

  try {
    const data = await callApi('/quiz', { method: 'POST' }, 'Failed to generate quiz.');
    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      throw new Error('No questions could be made. Try a document with more study material.');
    }
    finishItem(item, {
      quiz: { questions: data.questions, current: 0, picks: [], checked: [], results: false }
    });
  } catch (error) {
    finishItem(item, { status: 'error', error: 'Quiz error: ' + error.message });
  }
}

function renderQuiz(quiz) {
  const total = quiz.questions.length;
  const score = quiz.questions.filter(
    (q, i) => quiz.checked[i] && quiz.picks[i] === q.correct_answer).length;
  const goTo = (i) => { quiz.current = i; quiz.results = false; renderSheet(); };

  // Numbered buttons jump to any question.
  const dots = el('div', '', 'dots');
  quiz.questions.forEach((q, i) => {
    let state = '';
    if (quiz.checked[i]) state = quiz.picks[i] === q.correct_answer ? 'right' : 'wrong';
    if (i === quiz.current && !quiz.results) state += ' here';
    const dot = button(String(i + 1), state, () => goTo(i));
    dot.setAttribute('aria-label', `Question ${i + 1}`);
    dots.appendChild(dot);
  });
  sheetBody.appendChild(dots);

  if (quiz.results) {
    const answered = quiz.checked.filter(Boolean).length;
    sheetBody.append(
      el('h3', `You scored ${score} out of ${total}`),
      el('p', `${answered} of ${total} answered. Select a number above to review it.`));
    const actions = el('div', '', 'quiz-nav');
    actions.append(
      button('Try again', '', () => {
        Object.assign(quiz, { picks: [], checked: [] });
        goTo(0);
      }),
      button('New quiz', 'primary', () => generateQuiz(true)));
    sheetBody.appendChild(actions);
    return;
  }

  const i = quiz.current;
  const question = quiz.questions[i];
  const done = quiz.checked[i];

  const group = el('fieldset', '', 'options');
  group.appendChild(el('legend', question.question));

  Object.entries(question.options).forEach(([key, value]) => {
    const label = el('label');
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.checked = quiz.picks[i] === key;
    radio.disabled = !!done;
    radio.addEventListener('change', () => {
      quiz.picks[i] = key;
      check.disabled = false;
    });

    if (done && key === question.correct_answer) label.className = 'right';
    else if (done && quiz.picks[i] === key) label.className = 'wrong';

    label.append(radio, el('span', `${key}. ${value}`));
    group.appendChild(label);
  });
  sheetBody.appendChild(group);

  if (done) {
    const verdict = quiz.picks[i] === question.correct_answer
      ? 'Correct!'
      : `Incorrect. The correct answer is ${question.correct_answer}.`;
    sheetBody.append(el('p', verdict, 'verdict'),
      el('p', 'Explanation: ' + question.explanation));
  }

  const nav = el('div', '', 'quiz-nav');
  const previous = button('Previous', '', () => goTo(i - 1));
  previous.disabled = i === 0;

  const check = button('Check answer', 'primary', () => {
    quiz.checked[i] = true;
    renderSheet();
  });
  check.disabled = !quiz.picks[i];

  const next = button(i === total - 1 ? 'See results' : 'Next', '', () => {
    if (i === total - 1) { quiz.results = true; renderSheet(); }
    else goTo(i + 1);
  });

  nav.append(previous, ...(done ? [] : [check]), next);
  sheetBody.appendChild(nav);
}


// ==============================
// FEATURE CARD EVENTS
// ==============================

cards.forEach((card) => {
  card.addEventListener('click', () => {
    cards.forEach((c) => c.classList.remove('active'));

    card.classList.add('active');

    const action = card.dataset.action;

    if (action === 'ask') {
      document.getElementById('question').focus();

      note.textContent =
        "Type your question about the uploaded PDF.";
    }

    else if (action === 'summarize') {
      generateSummary();
    }

    else if (action === 'quiz') {
      generateQuiz(false);
    }
  });
});


// ==============================
// ASK QUESTIONS FUNCTION
// ==============================

document.getElementById('askForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const input = document.getElementById('question');
  const question = input.value.trim();

  if (!question) {
    note.textContent = "Please type a question first.";
    return;
  }
  if (!ready('asking a question')) return;

  input.value = '';
  const item = addItem(question, `Answer from ${pdfName}`);

  try {
    const data = await callApi('/ask', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question })
    }, "Failed to get an answer.");

    finishItem(item, {
      text: data.answer,
      pages: "Source pages: " + data.source_pages.join(", ")
    });
  } catch (error) {
    finishItem(item, { status: 'error', error: "Error: " + error.message });
  }
});