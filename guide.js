const guideBook = document.getElementById("guide-book");
const openGuideButton = document.getElementById("open-guide-button");

openGuideButton.addEventListener("click", function() {
    guideBook.innerHTML = `
        <div id="guide-page">
            <h2>أهلًا بك في اللعبها! 🎮</h2>

            <p>
                الدليل ده هيشرحلك كل حاجة تحتاج تعرفها
                علشان تستمتع باللعبة وتنافس باقي اللاعبين.
            </p>

            <p>
                مستعد تبدأ الرحلة؟
            </p>
        </div>
    `;
});