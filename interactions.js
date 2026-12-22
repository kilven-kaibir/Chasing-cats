const questionList = document.getElementById("interaction-question-list");
const questionText = document.getElementById("interaction-question-text");
const questionNumber = document.getElementById("interaction-question-number");
const questionStatus = document.getElementById("interaction-question-status");
const choicesContainer = document.getElementById("interaction-choices");
const confirmButton = document.getElementById("confirm-interaction-answer");
const feedback = document.getElementById("interaction-feedback");

const answeredCountElement = document.getElementById("interaction-answered-count");
const remainingCountElement = document.getElementById("interaction-remaining-count");
const progressText = document.getElementById("interaction-progress-text");
const progressBar = document.getElementById("interaction-progress-bar");

const interactionToast = document.getElementById("interaction-toast");

let interactionToastTimer;


function showInteractionToast(message, type) {
    if (!interactionToast) return;

    clearTimeout(interactionToastTimer);

    interactionToast.textContent = message;
    interactionToast.className = `interaction-toast ${type} show`;

    interactionToastTimer = setTimeout(() => {
        interactionToast.classList.remove("show");
    }, 3000);
}


const PROGRESS_KEY = "channelInteractionsProgress";

let questions = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let answeredQuestions = {};

try {
    answeredQuestions = JSON.parse(
        localStorage.getItem(PROGRESS_KEY) || "{}"
    );

    if (
        !answeredQuestions ||
        typeof answeredQuestions !== "object" ||
        Array.isArray(answeredQuestions)
    ) {
        answeredQuestions = {};
    }
} catch {
    answeredQuestions = {};
}

function loadQuestions() {
    try {
        const allQuestions = JSON.parse(
            localStorage.getItem("academyQuestions") || "[]"
        );

        questions = allQuestions.filter(
            question => question.type === "choice"
        );

        const validQuestions = new Map(
            questions.map(question => [question.id, question])
        );

        Object.keys(answeredQuestions).forEach(id => {
            const savedAnswer = answeredQuestions[id];
            const currentQuestion = validQuestions.get(id);

            if (!currentQuestion) {
                delete answeredQuestions[id];
                return;
            }

            const questionChanged =
                savedAnswer.questionText !== currentQuestion.text ||
                JSON.stringify(savedAnswer.choices) !==
                JSON.stringify(currentQuestion.choices) ||
                savedAnswer.correctAnswer !== currentQuestion.correctAnswer;

            if (questionChanged) {
                delete answeredQuestions[id];
            }
        });

        localStorage.setItem(
            PROGRESS_KEY,
            JSON.stringify(answeredQuestions)
        );

    } catch {
        questions = [];
    }
}

function displayQuestionList() {
    questionList.innerHTML = "";

    questions.forEach((question, index) => {
        const button = document.createElement("button");

        button.className = "interaction-question-button";
        button.textContent = index + 1;

        button.addEventListener("click", () => {
            displayQuestion(index);
        });

        questionList.appendChild(button);
    });
}

function displayQuestion(index) {
    if (!questions.length) return;

    currentQuestionIndex = index;

    const question = questions[index];
    const savedAnswer = answeredQuestions[question.id];

    selectedAnswer = savedAnswer
        ? savedAnswer.selectedAnswer
        : null;

    questionNumber.textContent = `السؤال ${index + 1}`;
    questionText.textContent = question.text;

    choicesContainer.innerHTML = "";

    question.choices.forEach((choice, choiceIndex) => {
        const button = document.createElement("button");

        button.className = "interaction-choice";
        button.textContent = choice;

        if (savedAnswer) {
            button.disabled = true;

            if (choiceIndex === question.correctAnswer) {
                button.classList.add("correct");
            }

            if (
                choiceIndex === savedAnswer.selectedAnswer &&
                !savedAnswer.isCorrect
            ) {
                button.classList.add("wrong");
            }
        } else {
            button.addEventListener("click", () => {
                selectAnswer(choiceIndex);
            });

            if (choiceIndex === selectedAnswer) {
                button.classList.add("selected");
            }
        }

        choicesContainer.appendChild(button);
    });

    if (savedAnswer) {
        questionStatus.textContent = "تمت الإجابة";

        feedback.hidden = false;
        feedback.className = savedAnswer.isCorrect
            ? "correct"
            : "wrong";

        feedback.textContent = savedAnswer.isCorrect
            ? "إجابة صحيحة!"
            : "إجابة خاطئة!";

        confirmButton.disabled = true;
    } else {
        questionStatus.textContent = "لم تتم الإجابة";

        feedback.hidden = true;
        feedback.textContent = "";

        confirmButton.disabled = selectedAnswer === null;
    }

    updateActiveQuestion();
    updateQuestionList();
}

function selectAnswer(index) {
    if (answeredQuestions[questions[currentQuestionIndex].id]) return;

    selectedAnswer = index;

    const buttons = choicesContainer.querySelectorAll(
        ".interaction-choice"
    );

    buttons.forEach((button, buttonIndex) => {
        button.classList.toggle(
            "selected",
            buttonIndex === selectedAnswer
        );
    });

    confirmButton.disabled = false;
}

function confirmAnswer() {
    if (selectedAnswer === null) return;

    const question = questions[currentQuestionIndex];

    if (answeredQuestions[question.id]) return;

    const isCorrect = selectedAnswer === question.correctAnswer;

    answeredQuestions[question.id] = {
        selectedAnswer,
        isCorrect,
        questionText: question.text,
        choices: [...question.choices],
        correctAnswer: question.correctAnswer
    };

    localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify(answeredQuestions)
    );

if (isCorrect) {
    showInteractionToast("إجابة صحيحة! +1 نقطة 🎉", "correct");
} else {
    showInteractionToast("إجابة خاطئة! لم تُضف نقاط.", "wrong");
}

displayQuestion(currentQuestionIndex);
    
}

function updateActiveQuestion() {
    const buttons = questionList.querySelectorAll(
        ".interaction-question-button"
    );

    buttons.forEach((button, index) => {
        button.classList.toggle(
            "active",
            index === currentQuestionIndex
        );
    });
}

function updateQuestionList() {
    const buttons = questionList.querySelectorAll(
        ".interaction-question-button"
    );

    buttons.forEach((button, index) => {
        const question = questions[index];
        const answer = answeredQuestions[question.id];

        button.classList.toggle("answered", Boolean(answer));
        button.classList.toggle("correct", answer?.isCorrect === true);
        button.classList.toggle("wrong", answer?.isCorrect === false);
    });

    updateStatistics();
}

function updateStatistics() {
    const answeredCount = questions.filter(
        question => answeredQuestions[question.id]
    ).length;
    
    const remainingCount = questions.length - answeredCount;
    
    const progressPercentage = questions.length ?
        (answeredCount / questions.length) * 100 :
        0;
    
    answeredCountElement.textContent = answeredCount;
    remainingCountElement.textContent = remainingCount;
    
    progressText.textContent = `${answeredCount} / ${questions.length}`;
    progressBar.style.width = `${progressPercentage}%`;
}

function refreshQuestions() {
    const previousQuestion = questions[currentQuestionIndex];

    loadQuestions();

    if (
        previousQuestion &&
        questions.some(question => question.id === previousQuestion.id)
    ) {
        currentQuestionIndex = questions.findIndex(
            question => question.id === previousQuestion.id
        );
    } else {
        currentQuestionIndex = 0;
    }

    displayQuestionList();
    updateStatistics();

    if (questions.length) {
        displayQuestion(currentQuestionIndex);
    } else {
        questionText.textContent = "لا توجد أسئلة اختيار من متعدد حاليًا.";
        questionNumber.textContent = "لا توجد أسئلة";
        questionStatus.textContent = "";
        choicesContainer.innerHTML = "";
        feedback.hidden = true;
        confirmButton.disabled = true;
    }
}

confirmButton.addEventListener("click", confirmAnswer);

loadQuestions();
refreshQuestions();

window.addEventListener("storage", event => {
    if (event.key === "academyQuestions") {
        refreshQuestions();
    }
});

