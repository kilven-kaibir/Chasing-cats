import { db } from "./firebase.js";

import {
    collection,
    doc,
    getDocs,
    getDoc,
    setDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const QUESTIONS_COLLECTION = "quizQuestions";
const ANSWERS_COLLECTION = "quizAnswerKeys";
const SETTINGS_COLLECTION = "quizSettings";

export async function loadQuestionBank() {
    const snapshot = await getDocs(
        collection(db, QUESTIONS_COLLECTION)
    );

    const questions = [];

    for (const questionDoc of snapshot.docs) {
        const data = questionDoc.data();

        const answerDoc = await getDoc(
            doc(db, ANSWERS_COLLECTION, questionDoc.id)
        );

        questions.push({
            id: questionDoc.id,
            type: data.type,
            text: data.text,
            choices: data.choices || [],
            correctAnswer: answerDoc.exists()
                ? answerDoc.data().correctAnswer
                : null
        });
    }

    return questions;
}

export async function saveQuestion(question) {
    const questionRef = doc(
        db,
        QUESTIONS_COLLECTION,
        question.id
    );

    const answerRef = doc(
        db,
        ANSWERS_COLLECTION,
        question.id
    );

    const publicData = {
        type: question.type,
        text: question.text,
        choices: question.choices || []
    };

    await setDoc(questionRef, publicData);

    await setDoc(answerRef, {
        correctAnswer: question.correctAnswer
    });
}

export async function removeQuestion(questionId) {
    await deleteDoc(
        doc(db, QUESTIONS_COLLECTION, questionId)
    );

    await deleteDoc(
        doc(db, ANSWERS_COLLECTION, questionId)
    );
}

export async function loadTestSettings() {
    const settingsDoc = await getDoc(
        doc(db, SETTINGS_COLLECTION, "main")
    );

    if (!settingsDoc.exists()) {
        return {
            enabled: false
        };
    }

    return settingsDoc.data();
}

export async function saveTestSettings(enabled) {
    await setDoc(
        doc(db, SETTINGS_COLLECTION, "main"),
        {
            enabled
        }
    );
}

export async function migrateLocalQuestionBank() {
    const cloudQuestions = await getDocs(
        collection(db, QUESTIONS_COLLECTION)
    );

    if (!cloudQuestions.empty) {
        return false;
    }

    let localQuestions = [];

    try {
        const saved = JSON.parse(
            localStorage.getItem("academyQuestions")
        );

        if (Array.isArray(saved)) {
            localQuestions = saved;
        }
    } catch {
        localQuestions = [];
    }

    for (const question of localQuestions) {
        await saveQuestion(question);
    }

    const localStatus =
        localStorage.getItem("academyTestEnabled") === "true";

    await saveTestSettings(localStatus);

    return localQuestions.length > 0;
}