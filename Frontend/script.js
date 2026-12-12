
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

// Quiz state
let quizQuestions = [];
let currentQuestion = 0;
let score = 0;
let selectedAnswer = null;
let answerSubmitted = false;


// ==============================
// PDF UPLOAD FUNCTION
// ==============================

async function uploadPdf(file) {
  isUploaded = false;
  quizQuestions = [];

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
// SUMMARIZE FUNCTION
// ==============================

async function generateSummary() {
  if (!isUploaded) {
    note.textContent =
      "Please upload a PDF and wait for processing before generating a summary.";
    return;
  }

  note.textContent =
    "Generating your document summary... This may take a moment.";

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

  try {
    const response = await fetch("http://127.0.0.1:8001/summarize", {
      method: "POST"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to generate summary.");
    }

    note.textContent =
      "DOCUMENT SUMMARY\n\n" + data.summary;

  } catch (error) {
    note.textContent = "Summary error: " + error.message;
  }

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}


// ==============================
// GENERATE QUIZ FUNCTION
// ==============================

async function generateQuiz() {
  if (!isUploaded) {
    note.textContent =
      "Please upload a PDF and wait for processing before generating a quiz.";
    return;
  }

  note.textContent =
    "Generating your quiz... This may take a moment.";

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

  try {
    const response = await fetch("http://127.0.0.1:8001/quiz", {
      method: "POST"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to generate quiz.");
    }

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      note.textContent =
        "Couldn't generate questions from this document. Try uploading a document with more study material.";
      return;
    }

    quizQuestions = data.questions;
    currentQuestion = 0;
    score = 0;
    selectedAnswer = null;
    answerSubmitted = false;

    displayQuestion();

  } catch (error) {
    note.textContent = "Quiz error: " + error.message;
  }
}


// ==============================
// DISPLAY QUESTION
// ==============================

function displayQuestion() {
  const question = quizQuestions[currentQuestion];

  selectedAnswer = null;
  answerSubmitted = false;

  note.innerHTML = "";

  const container = document.createElement("div");
  container.className = "quiz-container";

  const heading = document.createElement("h2");
  heading.textContent = "Your Study Quiz";

  const progress = document.createElement("p");
  progress.textContent =
    `Question ${currentQuestion + 1} of ${quizQuestions.length}`;

  const questionText = document.createElement("h3");
  questionText.textContent = question.question;

  const optionsContainer = document.createElement("div");
  optionsContainer.className = "quiz-options";

  Object.entries(question.options).forEach(([key, value]) => {
    const option = document.createElement("button");

    option.type = "button";
    option.className = "quiz-option";
    option.textContent = `${key}. ${value}`;

    option.addEventListener("click", () => {
      if (answerSubmitted) return;

      selectedAnswer = key;

      optionsContainer.querySelectorAll("button").forEach((button) => {
        button.classList.remove("selected");
      });

      option.classList.add("selected");
    });

    optionsContainer.appendChild(option);
  });

  const submitButton = document.createElement("button");
  submitButton.type = "button";
  submitButton.textContent = "Submit Answer";
  submitButton.className = "quiz-submit";

  const feedback = document.createElement("p");
  feedback.className = "quiz-feedback";

  const explanation = document.createElement("p");
  explanation.className = "quiz-explanation";

  
submitButton.addEventListener("click", () => {

  // If the answer was already submitted, move forward.
  if (answerSubmitted) {

    if (currentQuestion < quizQuestions.length - 1) {
      currentQuestion++;
      displayQuestion();
    } else {
      displayResults();
    }

    return;
  }

  // Make sure the user selects an option.
  if (!selectedAnswer) {
    feedback.textContent = "Please select an option first.";
    return;
  }

  answerSubmitted = true;

  const isCorrect =
    selectedAnswer === question.correct_answer;

  if (isCorrect) {
    score++;
    feedback.textContent = "Correct! Well done!";
  } else {
    feedback.textContent =
      `Incorrect. The correct answer is ${question.correct_answer}.`;
  }

  explanation.textContent =
    "Explanation: " + question.explanation;

  optionsContainer.querySelectorAll("button").forEach((button) => {

    button.disabled = true;

    const optionKey = button.textContent.charAt(0);

    if (optionKey === question.correct_answer) {
      button.classList.add("correct");
    } else if (optionKey === selectedAnswer && !isCorrect) {
      button.classList.add("incorrect");
    }

  });

  submitButton.textContent =
    currentQuestion === quizQuestions.length - 1
      ? "View Results"
      : "Next Question";

});


  container.appendChild(heading);
  container.appendChild(progress);
  container.appendChild(questionText);
  container.appendChild(optionsContainer);
  container.appendChild(feedback);
  container.appendChild(explanation);
  container.appendChild(submitButton);

  note.appendChild(container);

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}


// ==============================
// DISPLAY FINAL RESULTS
// ==============================

function displayResults() {
  note.innerHTML = "";

  const container = document.createElement("div");
  container.className = "quiz-results";

  const heading = document.createElement("h2");
  heading.textContent = "Quiz Completed!";

  const result = document.createElement("h3");
  result.textContent =
    `Your score: ${score} / ${quizQuestions.length}`;

  const message = document.createElement("p");

  const percentage =
    (score / quizQuestions.length) * 100;

  if (percentage === 100) {
    message.textContent = "Perfect score! Excellent work!";
  } else if (percentage >= 60) {
    message.textContent = "Good job! Keep learning!";
  } else {
    message.textContent = "Keep practising. You'll improve!";
  }

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.textContent = "Try Again";
  restartButton.className = "quiz-submit";

  restartButton.addEventListener("click", () => {
    currentQuestion = 0;
    score = 0;
    displayQuestion();
  });

  container.appendChild(heading);
  container.appendChild(result);
  container.appendChild(message);
  container.appendChild(restartButton);

  note.appendChild(container);

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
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
      generateQuiz();
    }
  });
});


// ==============================
// ASK QUESTIONS FUNCTION
// ==============================

document.getElementById('askForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const question =
    document.getElementById('question').value.trim();

  if (!question) {
    note.textContent = "Please type a question first.";
    return;
  }

  if (!isUploaded) {
    note.textContent =
      "Please upload a PDF and wait for processing.";
    return;
  }

  note.textContent = "Thinking... Please wait.";

  try {
    const response = await fetch("http://127.0.0.1:8001/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question: question
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to get an answer.");
    }

    note.textContent =
      data.answer +
      "\n\nSource pages: " +
      data.source_pages.join(", ");

  } catch (error) {
    note.textContent = "Error: " + error.message;
  }

  note.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
});
