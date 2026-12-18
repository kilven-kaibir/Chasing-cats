const PlayerData = (() => {
    const STORAGE_KEY = "playerData";

    function loadData() {
        try {
            const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (savedData && typeof savedData === "object") {
                return {
                    totalPoints: Number(savedData.totalPoints) || 0,
                    answeredQuestions: Number(savedData.answeredQuestions) || 0,
                    totalWins: Number(savedData.totalWins) || 0,
                    completedGames: Number(savedData.completedGames) || 0
                };
            }
        } catch {}

        localStorage.removeItem("unlockedBadges");
        localStorage.removeItem("unclaimedBadges");
        localStorage.removeItem("pendingBadges");

        return {
            totalPoints: 0,
            answeredQuestions: 0,
            totalWins: 0,
            completedGames: 0
        };
    }

    let data = loadData();

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function getData() {
        return { ...data };
    }

    function addPoints(amount) {
        amount = Number(amount);

        if (!Number.isFinite(amount) || amount <= 0) return;

        data.totalPoints += Math.floor(amount);
        saveData();
    }

    function recordQuestion(isCorrect) {
        data.answeredQuestions++;

        if (isCorrect) {
            data.totalPoints++;
        }

        saveData();
    }

    function completeGame(questionPoints = 0, won = false) {
        data.completedGames++;

        data.totalPoints += Math.max(
            0,
            Math.floor(Number(questionPoints) || 0)
        );

        data.totalPoints += 10;

        if (won) {
            data.totalWins++;
            data.totalPoints += 10;
        }

        saveData();
    }

    return {
        getData,
        addPoints,
        recordQuestion,
        completeGame
    };
})();