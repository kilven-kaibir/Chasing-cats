const achievements = [
    { points: 50 },
    { points: 100 },
    { points: 150 },
    { points: 200 },
    { points: 280 },
    { points: 360 },
    { points: 410 },
    { points: 500 },
    { points: 560 },
    { points: 666 }
];

function readStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

let unlockedBadges = readStorage("unlockedBadges");
let unclaimedBadges = readStorage("unclaimedBadges");

function updateStats(data) {
    const totalPoints = document.getElementById("total-points");
    const answeredQuestions = document.getElementById("answered-questions");
    const totalWins = document.getElementById("total-wins");
    const completedGames = document.getElementById("completed-games");

    if (totalPoints) {
        totalPoints.textContent = data.totalPoints;
    }

    if (answeredQuestions) {
        answeredQuestions.textContent = data.answeredQuestions;
    }

    if (totalWins) {
        totalWins.textContent = data.totalWins;
    }

    if (completedGames) {
        completedGames.textContent = data.completedGames;
    }
}

function updateAchievements() {
    const data = PlayerData.getData();
    const totalPoints = data.totalPoints;

    const cards = document.querySelectorAll(".achievement-card");

    let newlyUnlocked = false;

    updateStats(data);

    achievements.forEach((achievement, index) => {
        const card = cards[index];

        if (!card) return;

        const requiredPoints = achievement.points;

        if (
            totalPoints >= requiredPoints &&
            !unlockedBadges.includes(index)
        ) {
            unlockedBadges.push(index);
            unclaimedBadges.push(index);
            newlyUnlocked = true;

            let pendingBadges = Number(
                localStorage.getItem("pendingBadges")
            ) || 0;

            localStorage.setItem(
                "pendingBadges",
                pendingBadges + 1
            );
        }

        const isUnlocked = unlockedBadges.includes(index);

        const remainingPoints = Math.max(
            0,
            requiredPoints - totalPoints
        );

        const percentage = Math.min(
            100,
            Math.floor((totalPoints / requiredPoints) * 100)
        );

        if (isUnlocked) {
            card.classList.remove("locked");

            const lock = card.querySelector(".badge-lock");

            if (lock) {
                lock.remove();
            }
        }

        const paragraphs = card.querySelectorAll("p");

        if (paragraphs[0]) {
            paragraphs[0].textContent =
                `النقاط المطلوبة: ${requiredPoints}`;
        }

        if (paragraphs[1]) {
            paragraphs[1].textContent =
                `المتبقي للفتح: ${remainingPoints} نقطة`;
        }

        const progressPercentage =
            card.querySelector(".badge-progress span");

        if (progressPercentage) {
            progressPercentage.textContent =
                `${isUnlocked ? 100 : percentage}%`;
        }

        const progressFill =
            card.querySelector(".badge-progress-fill");

        if (progressFill) {
            progressFill.style.width =
                `${isUnlocked ? 100 : percentage}%`;
        }

        if (index === 9) {
            const badgeTitle = card.querySelector("h3");
            const badgeImage = card.querySelector(".badge-image img");

            if (badgeTitle) {
                badgeTitle.textContent =
                    isUnlocked ? "انت فاضي؟؟" : "؟؟؟؟؟";
            }

            if (badgeImage) {
                badgeImage.style.visibility =
                    isUnlocked ? "visible" : "hidden";
            }
        }
    });

    localStorage.setItem(
        "unlockedBadges",
        JSON.stringify(unlockedBadges)
    );

    localStorage.setItem(
        "unclaimedBadges",
        JSON.stringify(unclaimedBadges)
    );

    if (newlyUnlocked) {
        launchConfetti();
    }
}

function launchConfetti() {
    const colors = [
        "#356AE6",
        "#FF8A3D",
        "#FFD166",
        "#06D6A0",
        "#EF476F"
    ];

    const pieces = [];
    const totalPieces = 120;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    for (let i = 0; i < totalPieces; i++) {
        const piece = document.createElement("div");

        piece.className = "confetti";
        piece.style.left = "0px";
        piece.style.top = "0px";

        const fromLeft = Math.random() < 0.5;
        const x = fromLeft ? 5 : screenWidth - 5;
        const y = screenHeight - 5;

        const horizontalSpeed = 150 + Math.random() * 500;

        const vx = fromLeft
            ? horizontalSpeed
            : -horizontalSpeed;

        const vy = -(450 + Math.random() * 550);

        const gravity = 450 + Math.random() * 350;
        const windPower = 20 + Math.random() * 65;
        const windPhase = Math.random() * Math.PI * 2;

        const width = 6 + Math.random() * 7;
        const height = 9 + Math.random() * 10;

        piece.style.width = width + "px";
        piece.style.height = height + "px";
        piece.style.animation = "none";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        if (Math.random() > 0.5) {
            piece.style.borderRadius = "50%";
        }

        document.body.appendChild(piece);

        pieces.push({
            element: piece,
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            gravity: gravity,
            windPower: windPower,
            windPhase: windPhase,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 1000,
            age: 0,
            duration: 4 + Math.random() * 2
        });
    }

    let previousTime = null;

    function animateConfetti(timestamp) {
        if (previousTime === null) {
            previousTime = timestamp;
        }

        const deltaTime = Math.min(
            (timestamp - previousTime) / 1000,
            0.032
        );

        previousTime = timestamp;

        for (let index = pieces.length - 1; index >= 0; index--) {
            const piece = pieces[index];

            piece.age += deltaTime;

            const wind =
                Math.sin(
                    piece.age * 2 + piece.windPhase
                ) * piece.windPower;

            piece.vx += wind * deltaTime;
            piece.vy += piece.gravity * deltaTime;

            piece.x += piece.vx * deltaTime;
            piece.y += piece.vy * deltaTime;

            piece.rotation +=
                piece.rotationSpeed * deltaTime;

            const remainingTime =
                piece.duration - piece.age;

            const opacity = Math.min(
                1,
                Math.max(0, remainingTime / 1.2)
            );

            piece.element.style.transform =
                `translate3d(${piece.x}px, ${piece.y}px, 0) rotate(${piece.rotation}deg)`;

            piece.element.style.opacity = opacity;

            if (
                piece.age >= piece.duration ||
                piece.y > screenHeight + 50 ||
                piece.x < -50 ||
                piece.x > screenWidth + 50
            ) {
                piece.element.remove();
                pieces.splice(index, 1);
            }
        }

        if (pieces.length > 0) {
            requestAnimationFrame(animateConfetti);
        }
    }

    requestAnimationFrame(animateConfetti);
}

function claimAchievements() {
    const cards = document.querySelectorAll(".achievement-card");
    const newBadges = [...unclaimedBadges];

    cards.forEach((card, index) => {
        if (!newBadges.includes(index)) {
            card.classList.add("show-badge");
        }
    });

    if (newBadges.length === 0) {
        return;
    }

    newBadges.forEach((badgeIndex, order) => {
        const card = cards[badgeIndex];

        if (!card) return;

        setTimeout(() => {
            card.classList.add("show-badge");
        }, order * 700);
    });

    setTimeout(() => {
        unclaimedBadges = [];

        localStorage.setItem(
            "unclaimedBadges",
            JSON.stringify(unclaimedBadges)
        );
    }, newBadges.length * 700 + 1000);
}

updateAchievements();
claimAchievements();