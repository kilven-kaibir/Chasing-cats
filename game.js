const joinRoomButton = document.getElementById("join-room-button");
const joinRoomForm = document.getElementById("join-room-form");
const roomCodeInput = document.getElementById("room-code-input");

const createRoomButton = document.getElementById("create-room-button");
const gameEntry = document.getElementById("game-entry");
const gameLobby = document.getElementById("game-lobby");
const roomCodeValue = document.getElementById("room-code-value");
const roomSettings = document.getElementById("room-settings");
const startGameButton = document.getElementById("start-game-button");

const countButtons = document.querySelectorAll(".count-button");
const answerTimeInput = document.getElementById("answer-time");

const playerList = document.getElementById("player-list");
const playerCount = document.getElementById("player-count");
const waitingMessage = document.getElementById("waiting-message");

const gamePlay = document.getElementById("game-play");
const roundTimer = document.getElementById("round-timer");
const timeProgress = document.getElementById("time-progress");
const roundNumber = document.getElementById("round-number");
const gameQuestionText = document.getElementById("game-question-text");
const gameChoices = document.getElementById("game-choices");
const gameAnswerStatus = document.getElementById("game-answer-status");

let currentRoomCode = "";
let selectedQuestionCount = 10;
let roundInterval = null;
let selectedAnswer = null;
let answerSubmitted = false;
let roundFinished = false;

let gameQuestions = [];
let currentQuestionIndex = 0;

let correctAnswers = 0;
let wrongAnswers = 0;
let unansweredQuestions = 0;

const gameQuestionBank = JSON.parse(
    localStorage.getItem("academyQuestions") || "[]"
).filter(question => question.type === "choice");

const submitAnswerButton = document.createElement("button");
submitAnswerButton.type = "button";
submitAnswerButton.className = "game-choice submit-answer-button";
submitAnswerButton.textContent = "إرسال الإجابة";
submitAnswerButton.disabled = true;
submitAnswerButton.hidden = true;

const nextQuestionButton = document.createElement("button");
nextQuestionButton.type = "button";
nextQuestionButton.className = "game-choice next-question-button";
nextQuestionButton.textContent = "السؤال التالي";
nextQuestionButton.hidden = true;

gameChoices.insertAdjacentElement("afterend", submitAnswerButton);
submitAnswerButton.insertAdjacentElement("afterend", nextQuestionButton);

joinRoomButton.addEventListener("click", function() {
    joinRoomForm.hidden = !joinRoomForm.hidden;

    if (!joinRoomForm.hidden) {
        roomCodeInput.focus();
    }
});

joinRoomForm.addEventListener("submit", function(event) {
    event.preventDefault();
});

createRoomButton.addEventListener("click", function() {
    currentRoomCode = Math.floor(
        100000 + Math.random() * 900000
    ).toString();

    roomCodeValue.textContent = currentRoomCode;

    gameEntry.hidden = true;
    gameLobby.hidden = false;
    roomSettings.hidden = false;
    startGameButton.hidden = false;

    playerList.innerHTML = "";

    const hostItem = document.createElement("li");
    hostItem.classList.add("player-item");

    const hostName = document.createElement("span");
    hostName.textContent = "المضيف (Admin)";

    const youBadge = document.createElement("span");
    youBadge.className = "you-badge";
    youBadge.textContent = "انت";

    hostItem.appendChild(hostName);
    hostItem.appendChild(youBadge);

    playerList.appendChild(hostItem);

    playerCount.textContent = playerList.children.length;
    waitingMessage.textContent = "انتظار باقي اللاعبين...";
});

countButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        selectedQuestionCount = Number(button.dataset.count);

        countButtons.forEach(function(item) {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
    });
});

function getAnswerTime() {
    const seconds = Number(answerTimeInput.value);

    if (!Number.isInteger(seconds) || seconds < 1) {
        answerTimeInput.reportValidity();
        return null;
    }

    return seconds;
}

function showGameQuestion(question) {
    selectedAnswer = null;
    answerSubmitted = false;
    roundFinished = false;

    gameQuestionText.textContent = question.text;
    gameChoices.innerHTML = "";

    submitAnswerButton.hidden = false;
    submitAnswerButton.disabled = true;
    submitAnswerButton.textContent = "إرسال الإجابة";

    if (gameAnswerStatus) {
        gameAnswerStatus.textContent = "";
    }

    question.choices.forEach(function(choice, index) {
        const button = document.createElement("button");

        button.textContent = choice;
        button.className = "game-choice";
        button.type = "button";

        button.addEventListener("click", function() {
            if (button.disabled || answerSubmitted || roundFinished) return;

            selectedAnswer = index;

            gameChoices.querySelectorAll("button").forEach(function(item) {
                item.classList.remove("selected");
            });

            button.classList.add("selected");
            submitAnswerButton.disabled = false;

            if (gameAnswerStatus) {
                gameAnswerStatus.textContent = "تم اختيار إجابتك";
            }
        });

        gameChoices.appendChild(button);
    });
}

submitAnswerButton.addEventListener("click", function() {
    if (selectedAnswer === null || answerSubmitted || roundFinished) return;

    answerSubmitted = true;
    submitAnswerButton.disabled = true;
    submitAnswerButton.textContent = "تم الإرسال ✓";

    gameChoices.querySelectorAll("button").forEach(function(button) {
        button.disabled = true;
    });

    if (gameAnswerStatus) {
        gameAnswerStatus.textContent =
            "تم إرسال إجابتك، في انتظار انتهاء الجولة...";
    }
});

function finishRound(question) {
    if (roundFinished) return;

    roundFinished = true;

    clearInterval(roundInterval);
    roundInterval = null;

    submitAnswerButton.hidden = true;

    const buttons = gameChoices.querySelectorAll("button");
    const correctIndex = question.correctAnswer;

    let resultMessage = "";

    if (!answerSubmitted) {
        unansweredQuestions++;
        resultMessage = "لم تجب!";
    } else if (selectedAnswer === correctIndex) {
        correctAnswers++;
        resultMessage = "إجابة صحيحة!";
    } else {
        wrongAnswers++;
        resultMessage = "إجابة خاطئة!";
    }

    buttons.forEach(function(button, index) {
        button.disabled = true;
        button.classList.remove("selected");

        if (index === correctIndex) {
            button.classList.add("correct");
        } else if (answerSubmitted && index === selectedAnswer) {
            button.classList.add("wrong");
        }
    });

    if (gameAnswerStatus) {
        gameAnswerStatus.textContent = resultMessage;
    }
}

function startRound() {
    clearInterval(roundInterval);

    const question = gameQuestions[currentQuestionIndex];
    const seconds = getAnswerTime();

    if (seconds === null) return;

    nextQuestionButton.hidden = true;
    nextQuestionButton.textContent = "السؤال التالي";

    if (roundNumber) {
        roundNumber.textContent =
            `${currentQuestionIndex + 1} / ${gameQuestions.length}`;
    }

    showGameQuestion(question);

    let remainingTime = seconds;

    roundTimer.textContent = remainingTime;
    timeProgress.style.width = "100%";
    timeProgress.classList.remove("time-warning");

    if (remainingTime <= 5) {
        timeProgress.classList.add("time-warning");
    }

    roundInterval = setInterval(function() {
        remainingTime--;
        roundTimer.textContent = remainingTime;

        timeProgress.style.width =
            `${(remainingTime / seconds) * 100}%`;

        if (remainingTime <= 5) {
            timeProgress.classList.add("time-warning");
        }

        if (remainingTime <= 0) {
            finishRound(question);

            if (currentQuestionIndex === gameQuestions.length - 1) {
                nextQuestionButton.textContent = "عرض النتائج";
            }

            nextQuestionButton.hidden = false;
        }
    }, 1000);
}

function showGameResults() {
    clearInterval(roundInterval);
    roundInterval = null;

    nextQuestionButton.hidden = true;
    submitAnswerButton.hidden = true;

    gameChoices.innerHTML = "";
    gameQuestionText.textContent = "انتهت اللعبة! 🎉";
    roundTimer.textContent = "0";

    timeProgress.style.width = "0%";

    if (roundNumber) {
        roundNumber.textContent =
            `${gameQuestions.length} / ${gameQuestions.length}`;
    }

    const successRate = Math.round(
        (correctAnswers / gameQuestions.length) * 100
    );

    gameChoices.innerHTML = `
        <div class="results-grid">
            <div class="result-card result-correct">
                <span>الإجابات الصحيحة</span>
                <strong>${correctAnswers}</strong>
            </div>

            <div class="result-card result-wrong">
                <span>الإجابات الخاطئة</span>
                <strong>${wrongAnswers}</strong>
            </div>

            <div class="result-card result-unanswered">
                <span>لم يجب</span>
                <strong>${unansweredQuestions}</strong>
            </div>
        </div>

        <div class="result-rate">
            <span>نسبة النجاح</span>
            <strong>${successRate}%</strong>

            <div class="result-progress">
                <div
                    class="result-progress-fill"
                    style="width: ${successRate}%"
                ></div>
            </div>
        </div>
    `;

    if (gameAnswerStatus) {
        gameAnswerStatus.textContent =
            `إجمالي الأسئلة: ${gameQuestions.length}`;
    }

    const replayButton = document.createElement("button");

    replayButton.type = "button";
    replayButton.className = "replay-button";
    replayButton.textContent = "العب تاني....";

    gameAnswerStatus.insertAdjacentElement(
        "afterend",
        replayButton
    );

    replayButton.addEventListener("click", function() {
        replayButton.remove();

        gamePlay.hidden = true;
        gameLobby.hidden = false;

        gameChoices.innerHTML = "";
        gameAnswerStatus.textContent = "";

        gameQuestions = [];
        currentQuestionIndex = 0;

        correctAnswers = 0;
        wrongAnswers = 0;
        unansweredQuestions = 0;

        selectedAnswer = null;
        answerSubmitted = false;
        roundFinished = false;

        waitingMessage.textContent = "انتظار باقي اللاعبين...";
    });
}

startGameButton.addEventListener("click", function() {
    const seconds = getAnswerTime();

    if (seconds === null) return;

    if (gameQuestionBank.length === 0) {
        alert("مفيش أسئلة متاحة!");
        return;
    }

    gameQuestions = [...gameQuestionBank]
        .sort(() => Math.random() - 0.5)
        .slice(0, selectedQuestionCount);

    currentQuestionIndex = 0;

    correctAnswers = 0;
    wrongAnswers = 0;
    unansweredQuestions = 0;

    gameLobby.hidden = true;
    gamePlay.hidden = false;

    startRound();
});

nextQuestionButton.addEventListener("click", function() {
    if (!roundFinished) return;

    currentQuestionIndex++;

    if (currentQuestionIndex >= gameQuestions.length) {
        showGameResults();
        return;
    }

    startRound();
});