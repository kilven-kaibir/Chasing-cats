import {
    loadQuestionBank,
    loadTestSettings,
    migrateLocalQuestionBank,
    saveQuestion,
    removeQuestion,
    saveTestSettings
} from "./quiz-data.js";

const adminSections = document.querySelectorAll(".admin-panel");
const adminCards = document.getElementById("admin-sections");
const sectionButtons = document.querySelectorAll("[data-section]");
const backButtons = document.querySelectorAll(".back-button");

const questionType = document.getElementById("question-type");
const questionText = document.getElementById("question-text");
const choicesArea = document.getElementById("choices-area");
const choicesContainer = document.getElementById("choices-container");

const addChoiceButton = document.getElementById("add-choice-button");
const saveQuestionButton = document.getElementById("save-question-button");
const cancelEditButton = document.getElementById("cancel-edit-button");

const questionsContainer = document.getElementById("questions-container");
const questionsCount = document.getElementById("questions-count");
const questionMessage = document.getElementById("question-message");
const formTitle = document.getElementById("form-title");

const choiceQuestionsCount = document.getElementById("choice-questions-count");
const essayQuestionsCount = document.getElementById("essay-questions-count");
const testBankInfo = document.getElementById("test-bank-info");
const testStatus = document.getElementById("test-status");
const toggleTestButton = document.getElementById("toggle-test-button");
const testMessage = document.getElementById("test-message");

const pendingAttemptsCount = document.getElementById("pending-attempts-count");
const completedAttemptsCount = document.getElementById("completed-attempts-count");
const attemptsContainer = document.getElementById("attempts-container");
const attemptsList = document.getElementById("attempts-list");
const attemptDetails = document.getElementById("attempt-details");
const attemptTitle = document.getElementById("attempt-title");
const backToAttemptsButton = document.getElementById("back-to-attempts");
const attemptChoiceResult = document.getElementById("attempt-choice-result");
const essayCorrectionContainer = document.getElementById("essay-correction-container");
const attemptTotalResult = document.getElementById("attempt-total-result");
const finishCorrectionButton = document.getElementById("finish-correction-button");
const correctionMessage = document.getElementById("correction-message");

const totalCompletedResults = document.getElementById("total-completed-results");
const averageResult = document.getElementById("average-result");
const resultsContainer = document.getElementById("results-container");

const STORAGE_KEY = "academyQuestions";
const TEST_STATUS_KEY = "academyTestEnabled";
const ATTEMPTS_KEY = "quizAttempts";

let questions = [];
let editingQuestionId = null;
let testEnabled = false;
let currentAttemptId = null;

function loadQuestions() {
    try {
        const savedQuestions = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(savedQuestions) ? savedQuestions : [];
    } catch {
        return [];
    }
}

function saveQuestions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

function loadAttempts() {
    try {
        const savedAttempts = JSON.parse(localStorage.getItem(ATTEMPTS_KEY));
        return Array.isArray(savedAttempts) ? savedAttempts : [];
    } catch {
        return [];
    }
}

function saveAttempts(attempts) {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
}

function generateId() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return Date.now().toString() + Math.random().toString(16).slice(2);
}

function openSection(sectionId) {
    adminCards.hidden = true;

    adminSections.forEach(section => {
        section.hidden = section.id !== sectionId;
    });

    if (sectionId === "correction-section") {
        renderCorrectionAttempts();
    }

    if (sectionId === "results-section") {
        renderResults();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function showAdminSections() {
    adminSections.forEach(section => {
        section.hidden = true;
    });

    adminCards.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

sectionButtons.forEach(button => {
    button.addEventListener("click", function() {
        openSection(button.dataset.section);
    });
});

backButtons.forEach(button => {
    button.addEventListener("click", showAdminSections);
});

function createChoiceRow(value = "", checked = false) {
    const row = document.createElement("div");
    row.className = "choice-row";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "correct-choice";
    radio.checked = checked;
    radio.setAttribute("aria-label", "الإجابة الصحيحة");

    const input = document.createElement("input");
    input.type = "text";
    input.className = "choice-input";
    input.placeholder = "اكتب الاختيار...";
    input.value = value;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "✕";
    removeButton.className = "remove-choice-button";
    removeButton.setAttribute("aria-label", "حذف الاختيار");

    removeButton.addEventListener("click", function() {
        if (choicesContainer.children.length <= 2) {
            showMessage("لازم يكون فيه اختياران على الأقل.", false);
            return;
        }

        const wasChecked = radio.checked;
        row.remove();

        if (wasChecked) {
            const firstRadio = choicesContainer.querySelector(
                'input[name="correct-choice"]'
            );

            if (firstRadio) {
                firstRadio.checked = true;
            }
        }

        clearMessage();
    });

    row.append(radio, input, removeButton);
    choicesContainer.appendChild(row);
}

function resetChoices() {
    choicesContainer.innerHTML = "";

    createChoiceRow("", true);
    createChoiceRow();
}

function updateQuestionType() {
    const isChoice = questionType.value === "choice";

    choicesArea.hidden = !isChoice;

    if (isChoice && choicesContainer.children.length === 0) {
        resetChoices();
    }
}

questionType.addEventListener("change", updateQuestionType);

addChoiceButton.addEventListener("click", function() {
    createChoiceRow();
    clearMessage();
});

function showMessage(message, success = true) {
    questionMessage.textContent = message;
    questionMessage.style.color = success ? "#219653" : "#D94141";
}

function clearMessage() {
    questionMessage.textContent = "";
}

function resetForm() {
    editingQuestionId = null;

    questionType.value = "choice";
    questionText.value = "";

    resetChoices();
    updateQuestionType();

    formTitle.textContent = "إضافة سؤال جديد";
    saveQuestionButton.textContent = "حفظ السؤال";

    cancelEditButton.hidden = true;

    clearMessage();
}

function getQuestionData() {
    const type = questionType.value;
    const text = questionText.value.trim();

    if (!text) {
        showMessage("اكتب نص السؤال أولًا.", false);
        return null;
    }

    if (type === "essay") {
        return {
            type,
            text,
            choices: [],
            correctAnswer: null
        };
    }

    const rows = [...choicesContainer.querySelectorAll(".choice-row")];

    const choices = rows.map(row => {
        return row.querySelector(".choice-input").value.trim();
    });

    if (choices.length < 2) {
        showMessage("أضف اختيارين على الأقل.", false);
        return null;
    }

    if (choices.some(choice => !choice)) {
        showMessage("اكتب جميع الاختيارات أولًا.", false);
        return null;
    }

    if (new Set(choices).size !== choices.length) {
        showMessage("لا تكرر نفس الاختيار أكثر من مرة.", false);
        return null;
    }

    const correctIndex = rows.findIndex(row => {
        return row.querySelector('input[name="correct-choice"]').checked;
    });

    if (correctIndex === -1) {
        showMessage("حدد الإجابة الصحيحة.", false);
        return null;
    }

    return {
        type,
        text,
        choices,
        correctAnswer: correctIndex
    };
}


saveQuestionButton.addEventListener("click", async function() {
    const questionData = getQuestionData();

    if (!questionData) return;

    saveQuestionButton.disabled = true;
    showMessage("جارٍ حفظ السؤال...");

    try {
        let question;

        if (editingQuestionId) {
            const questionIndex = questions.findIndex(item => {
                return item.id === editingQuestionId;
            });

            if (questionIndex === -1) {
                showMessage("لم يتم العثور على السؤال المطلوب تعديله.", false);
                return;
            }

            question = {
                ...questions[questionIndex],
                ...questionData
            };

        } else {
            question = {
                id: generateId(),
                ...questionData
            };
        }

        await saveQuestion(question);

        const questionIndex = questions.findIndex(item => {
            return item.id === question.id;
        });

        if (questionIndex === -1) {
            questions.push(question);
        } else {
            questions[questionIndex] = question;
        }

        const successMessage = editingQuestionId
    ? "تم تعديل السؤال بنجاح!"
    : "تمت إضافة السؤال بنجاح!";

renderQuestions();
resetForm();
updateTestAvailability();
showMessage(successMessage);

    } catch (error) {
        console.error(error);
        showMessage("حدث خطأ أثناء حفظ السؤال في قاعدة البيانات.", false);

    } finally {
        saveQuestionButton.disabled = false;
    }
});

cancelEditButton.addEventListener("click", resetForm);

function renderQuestions() {
    questionsContainer.innerHTML = "";

    questionsCount.textContent = `عدد الأسئلة: ${questions.length}`;

    if (questions.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "لسه مفيش أسئلة في بنك الأسئلة.";
        emptyMessage.style.color = "var(--muted)";

        questionsContainer.appendChild(emptyMessage);
        return;
    }

    questions.forEach((question, index) => {
        const card = document.createElement("div");
        card.className = "question-item";

        const title = document.createElement("h4");
        title.textContent = `${index + 1}. ${question.text}`;

        const type = document.createElement("p");
        type.textContent = question.type === "choice"
            ? "نوع السؤال: اختيار من متعدد"
            : "نوع السؤال: مقالي";

        card.append(title, type);

        if (question.type === "choice") {
            question.choices.forEach((choice, choiceIndex) => {
                const choiceText = document.createElement("p");

                const isCorrect = choiceIndex === question.correctAnswer;

                choiceText.textContent =
                    `${isCorrect ? "✅" : "▫️"} ${choice}`;

                card.appendChild(choiceText);
            });
        }

        const actions = document.createElement("div");
        actions.className = "question-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "تعديل";

        editButton.addEventListener("click", function() {
            editQuestion(question.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.className = "delete-question";

        deleteButton.addEventListener("click", function() {
            deleteQuestion(question.id);
        });

        actions.append(editButton, deleteButton);
        card.appendChild(actions);

        questionsContainer.appendChild(card);
    });
}

function editQuestion(id) {
    const question = questions.find(item => item.id === id);

    if (!question) return;

    editingQuestionId = id;

    questionType.value = question.type;
    questionText.value = question.text;

    choicesContainer.innerHTML = "";

    if (question.type === "choice") {
        question.choices.forEach((choice, index) => {
            createChoiceRow(
                choice,
                index === question.correctAnswer
            );
        });
    }

    updateQuestionType();

    formTitle.textContent = "تعديل السؤال";
    saveQuestionButton.textContent = "حفظ التعديلات";

    cancelEditButton.hidden = false;

    clearMessage();

    document.querySelector(".question-form").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


async function deleteQuestion(id) {
    const confirmed = confirm("هل أنت متأكد من حذف هذا السؤال؟");

    if (!confirmed) return;

    try {
        await removeQuestion(id);

        questions = questions.filter(question => question.id !== id);

        renderQuestions();

        if (editingQuestionId === id) {
            resetForm();
        }

        updateTestAvailability();

        showMessage("تم حذف السؤال بنجاح!");

    } catch (error) {
        console.error(error);
        showMessage("حدث خطأ أثناء حذف السؤال من قاعدة البيانات.", false);
    }
}

async function updateTestAvailability() {
    const choiceCount = questions.filter(question => {
        return question.type === "choice";
    }).length;
    
    const essayCount = questions.filter(question => {
        return question.type === "essay";
    }).length;
    
    choiceQuestionsCount.textContent = choiceCount;
    essayQuestionsCount.textContent = essayCount;
    
    const missingChoice = Math.max(0, 7 - choiceCount);
    const missingEssay = Math.max(0, 3 - essayCount);
    
    const isReady = missingChoice === 0 && missingEssay === 0;
    
    if (!isReady && testEnabled) {
        try {
            await saveTestSettings(false);
            testEnabled = false;
        } catch (error) {
            console.error(error);
            testMessage.textContent = "تعذر إيقاف الاختبار في قاعدة البيانات.";
            testMessage.style.color = "#D94141";
        }
    }
    
    toggleTestButton.disabled = !isReady;
    
    if (!isReady) {
        let message = "الاختبار غير جاهز للتشغيل. ";
        
        if (missingChoice > 0) {
            message += `أضف ${missingChoice} سؤال اختيار من متعدد. `;
        }
        
        if (missingEssay > 0) {
            message += `أضف ${missingEssay} سؤالًا مقاليًا.`;
        }
        
        testBankInfo.textContent = message;
    } else {
        testBankInfo.textContent =
            "بنك الأسئلة جاهز! يمكن تشغيل الاختبار الآن.";
    }
    
    if (testEnabled) {
        testStatus.textContent = "الاختبار متاح للطلاب";
        testStatus.style.background = "rgba(33, 150, 83, 0.12)";
        testStatus.style.color = "#219653";
        toggleTestButton.textContent = "إيقاف الاختبار";
        testMessage.textContent = "الاختبار يعمل حاليًا.";
        testMessage.style.color = "#219653";
    } else {
        testStatus.textContent = isReady ?
            "الاختبار متوقف" :
            "الاختبار غير جاهز";
        
        testStatus.style.background = "rgba(217, 65, 65, 0.12)";
        testStatus.style.color = "#D94141";
        toggleTestButton.textContent = "تشغيل الاختبار";
        
        testMessage.textContent = isReady ?
            "يمكنك تشغيل الاختبار عندما تكون مستعدًا." :
            "أكمل بنك الأسئلة أولًا.";
        
        testMessage.style.color = "var(--muted)";
    }
}

    toggleTestButton.addEventListener("click", async function() {
    const choiceCount = questions.filter(question => {
        return question.type === "choice";
    }).length;

    const essayCount = questions.filter(question => {
        return question.type === "essay";
    }).length;

    if (choiceCount < 7 || essayCount < 3) {
        updateTestAvailability();
        return;
    }

    const newStatus = !testEnabled;

    toggleTestButton.disabled = true;
    testMessage.textContent = "جارٍ تحديث حالة الاختبار...";

    try {
        await saveTestSettings(newStatus);

        testEnabled = newStatus;
        updateTestAvailability();

    } catch (error) {
        console.error(error);

        testMessage.textContent = "حدث خطأ أثناء تحديث حالة الاختبار.";
        testMessage.style.color = "#D94141";

    } finally {
        updateTestAvailability();
    }
});

function renderCorrectionAttempts() {
    const attempts = loadAttempts();

    const pendingAttempts = attempts.filter(attempt => {
        return attempt.status === "pending";
    });

    const completedAttempts = attempts.filter(attempt => {
        return attempt.status === "completed";
    });

    pendingAttemptsCount.textContent = pendingAttempts.length;
    completedAttemptsCount.textContent = completedAttempts.length;

    attemptsContainer.innerHTML = "";

    if (attempts.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "لا توجد محاولات حتى الآن.";
        attemptsContainer.appendChild(emptyMessage);
        return;
    }

    attempts.slice().reverse().forEach(attempt => {
        const card = document.createElement("div");
        card.className = "attempt-card";

        const info = document.createElement("div");

        const title = document.createElement("h4");
        title.textContent = `محاولة رقم ${attempt.id}`;

        const status = document.createElement("p");
        status.textContent = attempt.status === "completed"
            ? `✅ مكتملة التصحيح | الدرجة: ${attempt.totalPoints}/10`
            : "⏳ في انتظار التصحيح";

        info.append(title, status);

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = attempt.status === "completed"
            ? "عرض النتيجة"
            : "تصحيح المحاولة";

        button.addEventListener("click", function() {
            openAttempt(attempt.id);
        });

        card.append(info, button);
        attemptsContainer.appendChild(card);
    });
}

function openAttempt(attemptId) {
    const attempts = loadAttempts();
    const attempt = attempts.find(item => String(item.id) === String(attemptId));

    if (!attempt) {
        alert("لم يتم العثور على المحاولة.");
        renderCorrectionAttempts();
        return;
    }

    currentAttemptId = attemptId;

    attemptsList.hidden = true;
    attemptDetails.hidden = false;

    attemptTitle.textContent = `تفاصيل المحاولة رقم ${attempt.id}`;

    renderAttemptDetails(attempt);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function renderAttemptDetails(attempt) {
    attemptChoiceResult.innerHTML = "";
    essayCorrectionContainer.innerHTML = "";
    attemptTotalResult.textContent = "";
    correctionMessage.textContent = "";

    const choiceHeading = document.createElement("h3");
    choiceHeading.textContent = "نتيجة أسئلة الاختيار";

    const choiceInfo = document.createElement("p");
    choiceInfo.textContent =
        `درجة الاختيار: ${Number(attempt.choicePoints) || 0} من ${attempt.choiceQuestionCount || 7}`;

    attemptChoiceResult.append(choiceHeading, choiceInfo);

    const essayAnswers = [];

    attempt.answers.forEach((answer, index) => {
        if (answer.type === "essay") {
            essayAnswers.push({
                answer,
                index
            });
        }
    });

    if (!Array.isArray(attempt.essayGrades)) {
        attempt.essayGrades = Array(attempt.answers.length).fill(null);
    }

    const essayHeading = document.createElement("h3");
    essayHeading.textContent = "تصحيح الأسئلة المقالية";

    essayCorrectionContainer.appendChild(essayHeading);

    essayAnswers.forEach((item, essayIndex) => {
        const card = document.createElement("div");
        card.className = "essay-correction-card";

        const questionTitle = document.createElement("h4");
        questionTitle.textContent = `السؤال المقالي ${essayIndex + 1}`;

        const questionTextElement = document.createElement("p");
        questionTextElement.textContent = item.answer.questionText;

        const answerBox = document.createElement("div");
        answerBox.className = "essay-answer";

        const answerLabel = document.createElement("strong");
        answerLabel.textContent = "إجابة الطالب:";

        const answerText = document.createElement("p");
        answerText.textContent = item.answer.answer || "لم يكتب الطالب إجابة.";

        answerBox.append(answerLabel, answerText);

        card.append(questionTitle, questionTextElement, answerBox);

        const actions = document.createElement("div");
        actions.className = "essay-correction-actions";

        const correctButton = document.createElement("button");
        correctButton.type = "button";
        correctButton.className = "essay-correct-button";
        correctButton.textContent = "✅ إجابة صحيحة";

        const wrongButton = document.createElement("button");
        wrongButton.type = "button";
        wrongButton.className = "essay-wrong-button";
        wrongButton.textContent = "❌ إجابة خاطئة";

        const grade = attempt.essayGrades[item.index];

        if (grade === true) {
            correctButton.classList.add("selected");
        } else if (grade === false) {
            wrongButton.classList.add("selected");
        }

        if (attempt.status === "completed") {
            correctButton.disabled = true;
            wrongButton.disabled = true;
        } else {
            correctButton.addEventListener("click", function() {
                setEssayGrade(item.index, true);
            });

            wrongButton.addEventListener("click", function() {
                setEssayGrade(item.index, false);
            });
        }

        actions.append(correctButton, wrongButton);
        card.appendChild(actions);

        essayCorrectionContainer.appendChild(card);
    });

    updateAttemptTotal(attempt);
}

function setEssayGrade(answerIndex, isCorrect) {
    const attempts = loadAttempts();

    const attempt = attempts.find(item => {
        return String(item.id) === String(currentAttemptId);
    });

    if (!attempt || attempt.status !== "pending") return;

    if (!Array.isArray(attempt.essayGrades)) {
        attempt.essayGrades = Array(attempt.answers.length).fill(null);
    }

    attempt.essayGrades[answerIndex] = isCorrect;

    saveAttempts(attempts);
    renderAttemptDetails(attempt);
}

function updateAttemptTotal(attempt) {
    const essayAnswers = attempt.answers.filter(answer => {
        return answer.type === "essay";
    });

    const essayGrades = essayAnswers.map(answer => {
        const originalIndex = attempt.answers.indexOf(answer);
        return attempt.essayGrades?.[originalIndex];
    });

    const gradedCount = essayGrades.filter(grade => {
        return grade === true || grade === false;
    }).length;

    const essayPoints = essayGrades.filter(grade => grade === true).length;
    const choicePoints = Number(attempt.choicePoints) || 0;

    attemptTotalResult.textContent =
        `درجة الاختيار: ${choicePoints}/7 | درجة المقال: ${essayPoints}/3 | تم تصحيح ${gradedCount} من ${essayAnswers.length} أسئلة مقالية.`;

    const allGraded = essayAnswers.length === gradedCount;

    finishCorrectionButton.disabled =
        !allGraded || attempt.status === "completed";

    if (attempt.status === "completed") {
        attemptTotalResult.textContent =
            `النتيجة النهائية: ${attempt.totalPoints}/10`;

        finishCorrectionButton.disabled = true;
        finishCorrectionButton.textContent = "تم اعتماد النتيجة";
    } else {
        finishCorrectionButton.textContent = "اعتماد التصحيح النهائي";
    }
}

backToAttemptsButton.addEventListener("click", function() {
    currentAttemptId = null;

    attemptDetails.hidden = true;
    attemptsList.hidden = false;

    correctionMessage.textContent = "";

    renderCorrectionAttempts();
});

finishCorrectionButton.addEventListener("click", function() {
    const attempts = loadAttempts();

    const attempt = attempts.find(item => {
        return String(item.id) === String(currentAttemptId);
    });

    if (!attempt || attempt.status !== "pending") return;

    const essayAnswers = attempt.answers.filter(answer => {
        return answer.type === "essay";
    });

    if (!Array.isArray(attempt.essayGrades)) {
        correctionMessage.textContent = "لم يتم تصحيح جميع الأسئلة المقالية.";
        return;
    }

    const grades = essayAnswers.map(answer => {
        const index = attempt.answers.indexOf(answer);
        return attempt.essayGrades[index];
    });

    const allGraded = grades.every(grade => {
        return grade === true || grade === false;
    });

    if (!allGraded) {
        correctionMessage.textContent = "صحح الأسئلة المقالية الثلاثة أولًا.";
        correctionMessage.style.color = "#D94141";
        return;
    }

    const essayPoints = grades.filter(grade => grade === true).length;
    const choicePoints = Number(attempt.choicePoints) || 0;

    attempt.essayPoints = essayPoints;
    attempt.totalPoints = choicePoints + essayPoints;
    attempt.status = "completed";

    saveAttempts(attempts);

    renderAttemptDetails(attempt);

    correctionMessage.textContent =
        `🎉 تم اعتماد النتيجة بنجاح! الدرجة النهائية ${attempt.totalPoints} من 10.`;

    correctionMessage.style.color = "#219653";

    renderCorrectionAttempts();
});

function renderResults() {
    const attempts = loadAttempts();

    const completedAttempts = attempts.filter(attempt => {
        return attempt.status === "completed";
    });

    totalCompletedResults.textContent = completedAttempts.length;

    if (completedAttempts.length === 0) {
        averageResult.textContent = "0";
        resultsContainer.innerHTML = "";

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "لا توجد نتائج مكتملة حتى الآن.";

        resultsContainer.appendChild(emptyMessage);
        return;
    }

    const totalPoints = completedAttempts.reduce((sum, attempt) => {
        return sum + (Number(attempt.totalPoints) || 0);
    }, 0);

    const average = totalPoints / completedAttempts.length;

    averageResult.textContent = `${average.toFixed(1)} / 10`;

    resultsContainer.innerHTML = "";

    completedAttempts.slice().reverse().forEach(attempt => {
        const card = document.createElement("div");
        card.className = "result-card";

        const title = document.createElement("h4");
        title.textContent = `محاولة رقم ${attempt.id}`;

        const grade = document.createElement("p");
        grade.textContent = "الدرجة النهائية";

        const gradeValue = document.createElement("strong");
        gradeValue.textContent = `${Number(attempt.totalPoints) || 0} / 10`;

        const messageLabel = document.createElement("p");
        messageLabel.textContent = "الرسالة التشجيعية";

        const messageInput = document.createElement("input");
        messageInput.type = "text";
        messageInput.placeholder = "اكتب رسالة تشجيعية للطالب...";
        messageInput.value = attempt.encouragementMessage || "";

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.textContent = "حفظ الرسالة";

        const feedback = document.createElement("p");

        saveButton.addEventListener("click", function() {
            const message = messageInput.value.trim();

            if (!message) {
                feedback.textContent = "اكتب الرسالة التشجيعية أولًا.";
                feedback.style.color = "#D94141";
                return;
            }

            const currentAttempts = loadAttempts();

            const currentAttempt = currentAttempts.find(item => {
                return String(item.id) === String(attempt.id);
            });

            if (!currentAttempt || currentAttempt.status !== "completed") {
                feedback.textContent = "لم يتم العثور على النتيجة المطلوبة.";
                feedback.style.color = "#D94141";
                return;
            }

            currentAttempt.encouragementMessage = message;

            saveAttempts(currentAttempts);

            feedback.textContent = "✅ تم حفظ الرسالة بنجاح!";
            feedback.style.color = "#219653";
        });

        card.append(
            title,
            grade,
            gradeValue,
            messageLabel,
            messageInput,
            saveButton,
            feedback
        );

        resultsContainer.appendChild(card);
    });
}

async function initializeAdmin() {
    try {
        await migrateLocalQuestionBank();

        questions = await loadQuestionBank();

        const settings = await loadTestSettings();
        testEnabled = settings.enabled === true;

        updateQuestionType();
        renderQuestions();
        updateTestAvailability();

    } catch (error) {
        console.error(error);

        showMessage(
            "حدث خطأ أثناء تحميل بنك الأسئلة من قاعدة البيانات.",
            false
        );
    }
}

initializeAdmin();
