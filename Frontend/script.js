const fileInput = document.getElementById('fileInput');
const fileStatus = document.getElementById('fileStatus');
const chooseBtn = document.getElementById('chooseBtn');
const dropZone = document.getElementById('dropZone');
const note = document.getElementById('note');
const cards = document.querySelectorAll('.card');

const labels = { summarize: 'Summarize', quiz: 'Generate quiz', ask: 'Ask questions' };
let selectedFile = null;

function setFile(file) {
  if (!file) return;
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    selectedFile = null;
    fileStatus.textContent = 'That file is not a PDF. Choose a .pdf file.';
    chooseBtn.textContent = 'Choose PDF';
    return;
  }
  selectedFile = file;
  const mb = (file.size / 1024 / 1024).toFixed(2);
  fileStatus.textContent = `Selected: ${file.name} (${mb} MB)`;
  chooseBtn.textContent = 'Change PDF';
}

chooseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => setFile(fileInput.files[0]));

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragging');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragging'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragging');
  setFile(e.dataTransfer.files[0]);
});

cards.forEach((card) => {
  card.addEventListener('click', () => {
    cards.forEach((c) => c.classList.remove('active'));
    card.classList.add('active');
    const name = labels[card.dataset.action];
    note.textContent = selectedFile
      ? `${name} is not connected to an AI service yet.`
      : `Choose a PDF first, then select ${name}.`;
  });
});


document.getElementById('askForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const question = document.getElementById('question').value.trim();
  if (!question) note.textContent = 'Type a question first.';
  else if (!selectedFile) note.textContent = 'Choose a PDF first, then ask your question.';
  else note.textContent = 'Ask questions is not connected to an AI service yet.';
  note.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});