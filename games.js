// Games Page JavaScript

document.addEventListener('DOMContentLoaded', function () {
    // Game Tabs
    const gameTabs = document.querySelectorAll('.game-tab');
    const gamePanels = document.querySelectorAll('.game-panel');

    gameTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const game = tab.dataset.game;

            gameTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            gamePanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === game + '-panel') {
                    panel.classList.add('active');
                }
            });
        });
    });

    // Initialize Games
    initQuiz();
    initMemoryGame();
    initPreventionPuzzle();
    initSymptomsSorting();
});

// =====================
// QUIZ GAME
// =====================
const quizQuestions = [
    {
        question: "Manakah dari berikut ini yang merupakan penyebab utama selulitis?",
        options: ["Bakteri masuk melalui celah di kulit", "Infeksi virus", "Makan makanan pedas", "Kurang tidur"],
        correct: 0
    },
    {
        question: "Gejala umum selulitis meliputi semua berikut, KECUALI:",
        options: ["Kemerahan pada kulit", "Pembengkakan", "Rasa gatal hebat", "Demam"],
        correct: 2
    },
    {
        question: "Bagian tubuh mana yang paling sering terkena selulitis?",
        options: ["Wajah", "Tangan", "Kaki bagian bawah", "Perut"],
        correct: 2
    },
    {
        question: "Apa yang harus dilakukan jika mencurigai selulitis?",
        options: ["Tunggu sampai sembuh sendiri", "Oleskan minyak kelapa", "Segera konsultasi ke dokter", "Kompres dengan es"],
        correct: 2
    },
    {
        question: "Bakteri apa yang paling sering menyebabkan selulitis?",
        options: ["E. coli", "Streptococcus dan Staphylococcus", "Salmonella", "H. pylori"],
        correct: 1
    }
];

let currentQuestion = 0;
let score = 0;

function initQuiz() {
    currentQuestion = 0;
    score = 0;
    showQuestion();
}

function showQuestion() {
    const questionEl = document.getElementById('quizQuestion');
    const optionsEl = document.getElementById('quizOptions');
    const currentEl = document.getElementById('quizCurrent');
    const feedbackEl = document.getElementById('quizFeedback');
    const nextBtn = document.getElementById('nextQuestionBtn');

    if (currentQuestion >= quizQuestions.length) {
        showQuizResult();
        return;
    }

    const q = quizQuestions[currentQuestion];
    questionEl.textContent = q.question;
    currentEl.textContent = currentQuestion + 1;
    feedbackEl.innerHTML = '';
    feedbackEl.className = 'quiz-feedback';
    nextBtn.style.display = 'none';

    optionsEl.innerHTML = '';
    q.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = option;
        btn.addEventListener('click', () => selectAnswer(index));
        optionsEl.appendChild(btn);
    });
}

function selectAnswer(index) {
    const options = document.querySelectorAll('.quiz-option');
    const feedbackEl = document.getElementById('quizFeedback');
    const nextBtn = document.getElementById('nextQuestionBtn');
    const correct = quizQuestions[currentQuestion].correct;

    options.forEach((opt, i) => {
        opt.disabled = true;
        if (i === correct) {
            opt.classList.add('correct');
        } else if (i === index && i !== correct) {
            opt.classList.add('wrong');
        }
    });

    if (index === correct) {
        score++;
        feedbackEl.innerHTML = '✓ Jawaban benar!';
        feedbackEl.className = 'quiz-feedback correct';
    } else {
        feedbackEl.innerHTML = '✗ Jawaban salah. ' + quizQuestions[currentQuestion].options[correct] + ' adalah jawaban yang benar.';
        feedbackEl.className = 'quiz-feedback wrong';
    }

    nextBtn.style.display = 'inline-flex';
    nextBtn.onclick = () => {
        currentQuestion++;
        showQuestion();
    };
}

function showQuizResult() {
    document.querySelector('.quiz-container').style.display = 'none';
    const resultEl = document.getElementById('quizResult');
    resultEl.style.display = 'block';
    document.getElementById('quizScore').textContent = score;

    let message = '';
    if (score === 5) {
        message = 'Luar biasa! Pengetahuan Anda tentang selulitis sangat baik!';
    } else if (score >= 3) {
        message = 'Bagus! Terus tingkatkan pengetahuan Anda.';
    } else {
        message = 'Terus belajar untuk meningkatkan pengetahuan Anda!';
    }
    document.getElementById('quizMessage').textContent = message;
}

function resetQuiz() {
    document.querySelector('.quiz-container').style.display = 'block';
    document.getElementById('quizResult').style.display = 'none';
    initQuiz();
}

// =====================
// MEMORY GAME
// =====================
const memoryPairs = [
    { id: 1, term: 'Selulitis', definition: 'Infeksi bakteri kulit' },
    { id: 2, term: 'Eritema', definition: 'Kemerahan kulit' },
    { id: 3, term: 'Edema', definition: 'Pembengkakan' },
    { id: 4, term: 'Demam', definition: 'Suhu tubuh tinggi' },
    { id: 5, term: 'Antibiotik', definition: 'Obat bunuh bakteri' },
    { id: 6, term: 'Streptococcus', definition: 'Bakteri penyebab' }
];

let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let memoryScore = 0;

function initMemoryGame() {
    const grid = document.getElementById('memoryGrid');
    memoryCards = [];
    flippedCards = [];
    matchedPairs = 0;
    memoryScore = 0;
    document.getElementById('memoryScore').textContent = memoryScore;

    // Create cards array (terms and definitions)
    const cards = [];
    memoryPairs.forEach(pair => {
        cards.push({ id: pair.id, type: 'term', content: pair.term });
        cards.push({ id: pair.id, type: 'def', content: pair.definition });
    });

    // Shuffle cards
    const shuffled = cards.sort(() => Math.random() - 0.5);

    grid.innerHTML = '';
    shuffled.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'memory-card';
        cardEl.dataset.id = card.id;
        cardEl.dataset.index = index;
        cardEl.innerHTML = `<span class="card-content">${card.content}</span>`;
        cardEl.addEventListener('click', () => flipCard(cardEl, card));
        grid.appendChild(cardEl);
        memoryCards.push({ element: cardEl, data: card });
    });

    document.getElementById('resetMemoryBtn').onclick = initMemoryGame;
}

function flipCard(cardEl, cardData) {
    if (flippedCards.length >= 2) return;
    if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

    cardEl.classList.add('flipped');
    flippedCards.push({ element: cardEl, data: cardData });

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;

    if (card1.data.id === card2.data.id && card1.data.type !== card2.data.type) {
        // Match!
        setTimeout(() => {
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
            matchedPairs++;
            memoryScore += 10;
            document.getElementById('memoryScore').textContent = memoryScore;
            flippedCards = [];

            if (matchedPairs === memoryPairs.length) {
                setTimeout(() => {
                    alert('Selamat! Anda menyelesaikan game dengan skor ' + memoryScore);
                }, 500);
            }
        }, 500);
    } else {
        // No match
        setTimeout(() => {
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
            flippedCards = [];
        }, 1000);
    }
}

// =====================
// PREVENTION PUZZLE
// =====================
const preventionSteps = [
    { id: 1, text: 'Cuci luka dengan sabun & air bersih', order: 1 },
    { id: 2, text: 'Keringkan area luka dengan lembut', order: 2 },
    { id: 3, text: 'Oleskan salep antibiotik', order: 3 },
    { id: 4, text: 'Tutup luka dengan perban bersih', order: 4 },
    { id: 5, text: 'Ganti perban secara teratur', order: 5 }
];

function initPreventionPuzzle() {
    const list = document.getElementById('preventionList');
    const shuffled = [...preventionSteps].sort(() => Math.random() - 0.5);

    list.innerHTML = '';
    shuffled.forEach((step, index) => {
        const item = document.createElement('div');
        item.className = 'prevention-item';
        item.dataset.id = step.id;
        item.dataset.order = step.order;
        item.innerHTML = `
            <span class="item-number">${index + 1}</span>
            <span class="item-text">${step.text}</span>
            <div class="item-controls">
                <button class="move-btn move-up" onclick="movePreventionItem(this, -1)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"/>
                    </svg>
                </button>
                <button class="move-btn move-down" onclick="movePreventionItem(this, 1)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </button>
            </div>
        `;
        list.appendChild(item);
    });

    document.getElementById('checkPreventionBtn').onclick = checkPreventionOrder;
    document.getElementById('preventionFeedback').innerHTML = '';
    document.getElementById('preventionFeedback').className = 'prevention-feedback';
}

function movePreventionItem(btn, direction) {
    const item = btn.closest('.prevention-item');
    const list = document.getElementById('preventionList');
    const items = Array.from(list.children);
    const currentIndex = items.indexOf(item);
    const newIndex = currentIndex + direction;

    if (newIndex < 0 || newIndex >= items.length) return;

    if (direction === -1) {
        list.insertBefore(item, items[newIndex]);
    } else {
        list.insertBefore(items[newIndex], item);
    }

    // Update numbers
    updatePreventionNumbers();
}

function updatePreventionNumbers() {
    const items = document.querySelectorAll('.prevention-item');
    items.forEach((item, index) => {
        item.querySelector('.item-number').textContent = index + 1;
    });
}

function checkPreventionOrder() {
    const items = document.querySelectorAll('.prevention-item');
    const feedback = document.getElementById('preventionFeedback');
    let correct = true;

    items.forEach((item, index) => {
        const order = parseInt(item.dataset.order);
        if (order !== index + 1) {
            correct = false;
        }
    });

    if (correct) {
        feedback.innerHTML = '✓ Sempurna! Urutan langkah pencegahan sudah benar!';
        feedback.className = 'prevention-feedback correct';
    } else {
        feedback.innerHTML = '✗ Urutan belum tepat. Coba lagi!';
        feedback.className = 'prevention-feedback wrong';
    }
}

// =====================
// SYMPTOMS SORTING
// =====================
const symptomItems = [
    { id: 1, text: 'Kemerahan ringan pada kulit', severity: 1 },
    { id: 2, text: 'Hangat saat disentuh', severity: 2 },
    { id: 3, text: 'Pembengkakan area kulit', severity: 3 },
    { id: 4, text: 'Nyeri dan sensitif', severity: 4 },
    { id: 5, text: 'Demam & menggigil', severity: 5 },
    { id: 6, text: 'Lemas & gejala sistemik', severity: 6 }
];

function initSymptomsSorting() {
    const list = document.getElementById('symptomsList');
    const shuffled = [...symptomItems].sort(() => Math.random() - 0.5);

    list.innerHTML = '';
    shuffled.forEach((symptom) => {
        const item = document.createElement('div');
        item.className = 'symptom-item';
        item.dataset.severity = symptom.severity;
        item.innerHTML = `
            <div class="item-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
            </div>
            <span class="item-text">${symptom.text}</span>
            <div class="item-controls">
                <button class="move-btn move-up" onclick="moveSymptomItem(this, -1)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"/>
                    </svg>
                </button>
                <button class="move-btn move-down" onclick="moveSymptomItem(this, 1)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </button>
            </div>
        `;
        list.appendChild(item);
    });

    document.getElementById('checkSymptomsBtn').onclick = checkSymptomsOrder;
    document.getElementById('symptomsFeedback').innerHTML = '';
    document.getElementById('symptomsFeedback').className = 'symptoms-feedback';
}

function moveSymptomItem(btn, direction) {
    const item = btn.closest('.symptom-item');
    const list = document.getElementById('symptomsList');
    const items = Array.from(list.children);
    const currentIndex = items.indexOf(item);
    const newIndex = currentIndex + direction;

    if (newIndex < 0 || newIndex >= items.length) return;

    if (direction === -1) {
        list.insertBefore(item, items[newIndex]);
    } else {
        list.insertBefore(items[newIndex], item);
    }
}

function checkSymptomsOrder() {
    const items = document.querySelectorAll('.symptom-item');
    const feedback = document.getElementById('symptomsFeedback');
    let correct = true;

    items.forEach((item, index) => {
        const severity = parseInt(item.dataset.severity);
        if (severity !== index + 1) {
            correct = false;
        }
    });

    if (correct) {
        feedback.innerHTML = '✓ Benar! Anda berhasil mengurutkan gejala dari ringan ke berat!';
        feedback.className = 'symptoms-feedback correct';
    } else {
        feedback.innerHTML = '✗ Urutan belum tepat. Ingat: urutkan dari gejala paling ringan ke paling berat.';
        feedback.className = 'symptoms-feedback wrong';
    }
}
