const QUESTIONS_KEY = "academyQuestions";
const TEST_STATUS_KEY = "academyTestEnabled";
const ATTEMPTS_KEY = "quizAttempts";

const startButton = document.getElementById("start-quiz-button");
const startMessage = document.getElementById("quiz-start-message");

const introSection = document.getElementById("quiz-intro");
const quizContent = document.getElementById("quiz-content");
const resultSection = document.getElementById("quiz-result");

const timerElement = document.getElementById("timer");
const currentNumber = document.getElementById("current-question-number");
const questionTypeLabel = document.getElementById("question-type-label");
const questionText = document.getElementById("question-text");
const answerArea = document.getElementById("answer-area");

const questionNumbers = document.getElementById("question-numbers");

const previousButton = document.getElementById("previous-question-button");
const nextButton = document.getElementById("next-question-button");
const submitButton = document.getElementById("submit-quiz-button");

const resultMessage = document.getElementById("quiz-result-message");
const historyContainer = document.getElementById("quiz-history");

let quizQuestions = [];
let currentQuestionIndex = 0;
let answers = {};
let remainingTime = 15 * 60;
let timerInterval = null;
let quizSubmitted = false;

function loadQuestions() {
    try {
        const saved = JSON.parse(localStorage.getItem(QUESTIONS_KEY));

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function loadAttempts() {
    try {
        const saved = JSON.parse(localStorage.getItem(ATTEMPTS_KEY));

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

function prepareQuiz() {
    const questions = loadQuestions();

    const choiceQuestions = questions.filter(question => {
        return question.type === "choice" &&
            Array.isArray(question.choices) &&
            question.choices.length >= 2 &&
            Number.isInteger(question.correctAnswer) &&
            question.correctAnswer >= 0 &&
            question.correctAnswer < question.choices.length;
    });

    const essayQuestions = questions.filter(question => {
        return question.type === "essay";
    });

    if (choiceQuestions.length < 7 || essayQuestions.length < 3) {
        startMessage.textContent =
            "بنك الأسئلة غير مكتمل حاليًا. الاختبار يحتاج 7 أسئلة اختيار و3 أسئلة مقالية سليمة.";

        return false;
    }

    const selectedChoice = shuffleArray(choiceQuestions).slice(0, 7);
    const selectedEssay = shuffleArray(essayQuestions).slice(0, 3);

    const preparedChoice = selectedChoice.map(question => {
        const choices = question.choices.map((choice, index) => {
            return {
                text: choice,
                correct: index === question.correctAnswer
            };
        });

        return {
            ...question,
            choices: shuffleArray(choices)
        };
    });

    quizQuestions = shuffleArray([
        ...preparedChoice,
        ...selectedEssay
    ]);

    answers = {};
    currentQuestionIndex = 0;
    remainingTime = 15 * 60;
    quizSubmitted = false;

    return true;
}

function startQuiz() {
    if (quizSubmitted) return;

    const testEnabled = localStorage.getItem(TEST_STATUS_KEY) === "true";

    if (!testEnabled) {
        startMessage.textContent = "اختبار الكلفنة متوقف حاليًا.";

        return;
    }

    if (!prepareQuiz()) return;

    introSection.hidden = true;
    resultSection.hidden = true;
    quizContent.hidden = false;

    renderQuestion();
    renderQuestionNumbers();
    updateTimer();

    timerInterval = setInterval(function() {
        remainingTime--;

        updateTimer();

        if (remainingTime <= 0) {
            submitQuiz(true);
        }
    }, 1000);
}

function updateTimer() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    timerElement.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (remainingTime <= 60) {
        timerElement.style.color = "#D94141";
    } else {
        timerElement.style.color = "";
    }
}

function renderQuestion() {
    const question = quizQuestions[currentQuestionIndex];

    currentNumber.textContent = currentQuestionIndex + 1;
    questionText.textContent = question.text;

    answerArea.innerHTML = "";

    if (question.type === "choice") {
        questionTypeLabel.textContent = "🔘 اختيار من متعدد";

        question.choices.forEach((choice, index) => {
            const label = document.createElement("label");
            label.className = "quiz-choice";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "quiz-answer";
            radio.value = index;

            if (answers[question.id] === choice.text) {
                radio.checked = true;
            }

            const text = document.createElement("span");
            text.textContent = choice.text;

            radio.addEventListener("change", function() {
                answers[question.id] = choice.text;

                renderQuestionNumbers();
            });

            label.append(radio, text);

            answerArea.appendChild(label);
        });
    } else {
        questionTypeLabel.textContent = "✍️ سؤال مقالي";

        const textarea = document.createElement("textarea");

        textarea.id = "essay-answer";
        textarea.placeholder = "اكتب إجابتك هنا...";
        textarea.value = answers[question.id] || "";

        textarea.addEventListener("input", function() {
            answers[question.id] = textarea.value;

            renderQuestionNumbers();
        });

        answerArea.appendChild(textarea);
    }

    previousButton.disabled = currentQuestionIndex === 0;

    nextButton.disabled =
        currentQuestionIndex === quizQuestions.length - 1;

    renderQuestionNumbers();
}

function renderQuestionNumbers() {
    questionNumbers.innerHTML = "";

    quizQuestions.forEach((question, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = index + 1;

        button.className = "question-number";

        if (answers[question.id] !== undefined &&
            answers[question.id].toString().trim() !== "") {
            button.classList.add("answered");
        }

        if (index === currentQuestionIndex) {
            button.classList.add("current");
        }

        button.addEventListener("click", function() {
            currentQuestionIndex = index;

            renderQuestion();
        });

        questionNumbers.appendChild(button);
    });
}

previousButton.addEventListener("click", function() {
    if (currentQuestionIndex <= 0) return;

    currentQuestionIndex--;

    renderQuestion();
});

nextButton.addEventListener("click", function() {
    if (currentQuestionIndex >= quizQuestions.length - 1) return;

    currentQuestionIndex++;

    renderQuestion();
});

function submitQuiz(autoSubmit = false) {
    if (quizSubmitted) return;

    if (!autoSubmit) {
        const confirmed = confirm(
            "هل أنت متأكد من تسليم الاختبار؟ لن تتمكن من تغيير إجاباتك بعد التسليم."
        );

        if (!confirmed) return;
    }

    quizSubmitted = true;

    clearInterval(timerInterval);

    const choiceQuestions = quizQuestions.filter(question => {
        return question.type === "choice";
    });

    const essayQuestions = quizQuestions.filter(question => {
        return question.type === "essay";
    });

    let choicePoints = 0;

    choiceQuestions.forEach(question => {
        const selectedAnswer = answers[question.id];

        const correctChoice = question.choices.find(choice => {
            return choice.correct;
        });

        if (correctChoice && selectedAnswer === correctChoice.text) {
            choicePoints++;
        }
    });

    const attempt = {
        id: Date.now().toString(),
        status: "pending",
        choicePoints,
        essayPoints: null,
        totalPoints: null,
        answers: quizQuestions.map(question => {
            return {
                questionId: question.id,
                type: question.type,
                questionText: question.text,
                answer: answers[question.id] || ""
            };
        }),
        choiceQuestionCount: choiceQuestions.length,
        essayQuestionCount: essayQuestions.length
    };

    const attempts = loadAttempts();

    attempts.push(attempt);

    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));

    quizContent.hidden = true;
    resultSection.hidden = false;

    resultMessage.textContent = autoSubmit
        ? "انتهى الوقت وتم تسليم إجاباتك تلقائيًا."
        : "تم استلام إجاباتك بنجاح.";

    renderHistory();
}

submitButton.addEventListener("click", function() {
    submitQuiz(false);
});

startButton.addEventListener("click", startQuiz);

function renderHistory() {
    historyContainer.innerHTML = "";

    const attempts = loadAttempts();

    if (attempts.length === 0) {
        const message = document.createElement("p");

        message.textContent = "لم تخض أي محاولة حتى الآن.";

        historyContainer.appendChild(message);

        return;
    }

    attempts.forEach((attempt, index) => {
        const card = document.createElement("div");

        card.className = "quiz-history-card";

        const title = document.createElement("h3");

        title.textContent = `المحاولة رقم ${index + 1}`;

        const status = document.createElement("p");

        if (attempt.status === "completed") {
            status.textContent = `الدرجة: ${attempt.totalPoints} من 10`;
        } else {
            status.textContent = "⏳ في انتظار تصحيح الأسئلة المقالية";
        }

        card.append(title, status);

        historyContainer.appendChild(card);
    });
}

function checkQuizAvailability() {
    const questions = loadQuestions();

    const choiceCount = questions.filter(question => {
        return question.type === "choice";
    }).length;

    const essayCount = questions.filter(question => {
        return question.type === "essay";
    }).length;

    const testEnabled = localStorage.getItem(TEST_STATUS_KEY) === "true";

    if (!testEnabled) {
        startButton.disabled = true;
        startMessage.textContent = "اختبار الكلفنة متوقف حاليًا.";
        return;
    }

    if (choiceCount < 7 || essayCount < 3) {
        startButton.disabled = true;
        startMessage.textContent =
            `البنك غير مكتمل. أسئلة الاختيار: ${choiceCount}/7، والأسئلة المقالية: ${essayCount}/3.`;

        return;
    }

    startButton.disabled = false;
    startMessage.textContent = "الاختبار جاهز! بالتوفيق. 🎯";
}

checkQuizAvailability();
renderHistory();