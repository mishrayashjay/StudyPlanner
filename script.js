/* =============================
   GLOBAL VARIABLES
============================= */
const motivationQuotes = [
    "🔥 You’re unstoppable!",
    "💪 Keep pushing forward!",
    "🚀 Small progress is still progress!",
    "🎯 Stay focused!",
    "⚡ Momentum is building!",
    "🏆 Discipline beats motivation!",
    "🌟 Great job! Keep going!",
    "📈 Success is loading..."
];


let difficultyChartInstance = null;
let countdownInterval = null;

/* =============================
   GENERATE PLAN
============================= */

function generatePlan() {

    const topicsText = document.getElementById("topicsInput").value.trim();
    const examDateValue = document.getElementById("examDate").value;

    if (!topicsText) return alert("Please enter topics");
    if (!examDateValue) return alert("Please select exam date");

    const examDate = new Date(examDateValue);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
    if (days <= 0) return alert("Select a valid future date");

    let topics = topicsText.split(",").map(t => {

        const [name, difficultyRaw] = t.trim().split("-");
        const difficulty = difficultyRaw ? difficultyRaw.trim() : "medium";

        let hours = 1.5;
        if (difficulty === "hard") hours = 2;
        if (difficulty === "easy") hours = 1;

        return { name, difficulty, hours };
    });

    const order = { hard: 1, medium: 2, easy: 3 };
    topics.sort((a, b) => order[a.difficulty] - order[b.difficulty]);

    const topicsPerDay = Math.ceil(topics.length / days);

    let schedule = [];
    let topicIndex = 0;

    for (let i = 1; i <= days; i++) {

        let dayTopics = [];

        if (i % 3 === 0) {
            let start = Math.max(0, topicIndex - 2);
            let revisionTopics = topics.slice(start, topicIndex);

            revisionTopics.forEach(topic => {
                dayTopics.push({
                    name: `🔁 Revise: ${topic.name} (${topic.difficulty}, ${topic.hours}h)`,
                    difficulty: topic.difficulty,
                    hours: topic.hours,
                    completed: false
                });
            });

        } else {

            for (let j = 0; j < topicsPerDay && topicIndex < topics.length; j++) {

                const topic = topics[topicIndex];

                dayTopics.push({
                    name: `${topic.name} (${topic.difficulty}, ${topic.hours}h)`,
                    difficulty: topic.difficulty,
                    hours: topic.hours,
                    completed: false
                });

                topicIndex++;
            }
        }

        schedule.push(dayTopics);
    }

    localStorage.setItem("studyPlan", JSON.stringify(schedule));
    localStorage.setItem("examDate", examDateValue);
    localStorage.setItem("streak", 0);

    showResults();
    displayPlan();
    startCountdown();
}


/* =============================
   DISPLAY PLAN
============================= */

function displayPlan() {

    const scheduleDiv = document.getElementById("schedule");
    scheduleDiv.innerHTML = "";

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    schedule.forEach((day, dayIndex) => {

        const dayDiv = document.createElement("div");
        dayDiv.className = "day-card";

        dayDiv.innerHTML = `<h3>Day ${dayIndex + 1}</h3>`;

        let totalHours = 0;

        day.forEach((task, taskIndex) => {

            totalHours += task.hours;

            const taskDiv = document.createElement("div");
            taskDiv.className = "task-row";

            taskDiv.innerHTML = `
                <input type="checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${dayIndex}, ${taskIndex})">
                <span class="${task.difficulty}">${task.name}</span>
            `;

            dayDiv.appendChild(taskDiv);
        });

        const totalText = document.createElement("p");
        totalText.innerHTML = `<strong>Total Study Time: ${totalHours} hrs</strong>`;
        dayDiv.appendChild(totalText);

        scheduleDiv.appendChild(dayDiv);
    });

    updateProgress();
    updateStreak();
    updateAnalytics();
    updateMotivation();
    updateDifficultyChart();
}


/* =============================
   TOGGLE TASK
============================= */

function toggleTask(dayIndex, taskIndex) {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    const wasCompleted = schedule[dayIndex][taskIndex].completed;

    schedule[dayIndex][taskIndex].completed = !wasCompleted;
    localStorage.setItem("studyPlan", JSON.stringify(schedule));

    if (!wasCompleted) {

        celebrationBlast();

        setTimeout(() => {
            showMotivationToast();
        }, 1200);
    }

    displayPlan();
}






/* =============================
   PROGRESS + STREAK
============================= */

function updateProgress() {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    let total = 0, completed = 0;

    schedule.forEach(day =>
        day.forEach(task => {
            total++;
            if (task.completed) completed++;
        })
    );

    const percentage = total === 0 ? 0 : (completed / total) * 100;

    document.getElementById("progressText").innerText =
        percentage.toFixed(0) + "% Completed";

    document.getElementById("progressBar").style.width =
        percentage + "%";
}


function updateStreak() {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    const todayTasks = schedule[0];
    if (!todayTasks) return;

    const allCompleted = todayTasks.every(task => task.completed);

    let streak = parseInt(localStorage.getItem("streak")) || 0;

    if (allCompleted && streak === 0) {
        streak = 1;
        localStorage.setItem("streak", streak);
    }

    document.getElementById("streak").innerText =
        `🔥 Study Streak: ${streak} Days`;
}


/* =============================
   ANALYTICS
============================= */

function updateAnalytics() {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    let totalTopics = 0;
    let totalHours = 0;
    let completed = 0;

    schedule.forEach(day =>
        day.forEach(task => {
            totalTopics++;
            totalHours += task.hours;
            if (task.completed) completed++;
        })
    );

    const completionRate =
        totalTopics === 0 ? 0 :
        ((completed / totalTopics) * 100).toFixed(0);

    document.getElementById("totalTopics").innerText =
        `Total Topics: ${totalTopics}`;

    document.getElementById("totalHours").innerText =
        `Total Hours: ${totalHours} hrs`;

    document.getElementById("completionRate").innerText =
        `Completion Rate: ${completionRate}%`;
}


/* =============================
   MOTIVATION
============================= */

function updateMotivation() {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    let total = 0, completed = 0;

    schedule.forEach(day =>
        day.forEach(task => {
            total++;
            if (task.completed) completed++;
        })
    );

    const percent = total === 0 ? 0 : (completed / total) * 100;

    let message =
        percent === 0 ? "🚀 Let’s begin!" :
        percent < 30 ? "💪 Good start!" :
        percent < 70 ? "🔥 Keep going!" :
        percent < 100 ? "⚡ Almost there!" :
        "🏆 Amazing! Completed!";

    document.getElementById("motivation").innerText = message;
}


/* =============================
   CHART
============================= */

function updateDifficultyChart() {

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return;

    let hard = 0, medium = 0, easy = 0;

    schedule.forEach(day =>
        day.forEach(task => {
            if (task.difficulty === "hard") hard++;
            else if (task.difficulty === "medium") medium++;
            else easy++;
        })
    );

    const ctx = document.getElementById("difficultyChart").getContext("2d");

    if (difficultyChartInstance)
        difficultyChartInstance.destroy();

    difficultyChartInstance = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Hard", "Medium", "Easy"],
            datasets: [{
                data: [hard, medium, easy],
                backgroundColor: ["#e74c3c", "#f39c12", "#27ae60"]
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: "bottom" } }
        }
    });
}


/* =============================
   COUNTDOWN
============================= */

function startCountdown() {

    const savedDate = localStorage.getItem("examDate");
    if (!savedDate) return;

    const examDate = new Date(savedDate);

    if (countdownInterval)
        clearInterval(countdownInterval);

    function updateTimer() {

        const now = new Date();
        const difference = examDate - now;

        if (difference <= 0) {
            document.getElementById("countdown").innerText =
                "🎯 Exam Day is Here!";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);

        document.getElementById("countdown").innerText =
            `⏳ ${days}d ${hours}h ${minutes}m left`;
    }

    updateTimer();
    countdownInterval = setInterval(updateTimer, 60000);
}


/* =============================
   THEME
============================= */

function toggleTheme() {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    document.getElementById("themeToggle").innerText =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("theme", isDark ? "dark" : "light");
}

function loadTheme() {

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-mode");
        document.getElementById("themeToggle").innerText = "☀️ Light Mode";
    }
}


/* =============================
   SECTION CONTROL
============================= */

function showResults() {
    document.getElementById("setupSection").style.display = "none";
    document.getElementById("resultSection").style.display = "block";
}

function editPlan() {
    document.getElementById("setupSection").style.display = "block";
    document.getElementById("resultSection").style.display = "none";
}


/* =============================
   CLEAR PLAN
============================= */

function clearPlan() {

    localStorage.clear();

    document.getElementById("schedule").innerHTML = "";
    document.getElementById("progressText").innerText = "0% Completed";
    document.getElementById("progressBar").style.width = "0%";
    document.getElementById("streak").innerText = "🔥 Study Streak: 0 Days";
    document.getElementById("countdown").innerText = "";

    editPlan();
}


/* =============================
   PDF EXPORT
============================= */

async function exportPDF() {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));
    if (!schedule) return alert("Generate a plan first!");

    let y = 20;

    doc.setFontSize(18);
    doc.text("AI Study Planner - Study Plan", 20, y);
    y += 10;

    doc.setFontSize(12);

    schedule.forEach((day, dayIndex) => {

        doc.text(`Day ${dayIndex + 1}`, 20, y);
        y += 8;

        day.forEach(task => {
            doc.text(`- ${task.name}`, 25, y);
            y += 6;
        });

        y += 5;
    });

    doc.save("AI_Study_Plan.pdf");
}
/* =============================
   CELEBRATION + FLOATING QUOTES
============================= */

function showMotivationToast() {

    // 1️⃣ First celebration blast
    celebrationBlast();

    // 2️⃣ Then quotes after slight delay
    setTimeout(() => {

        const layer = document.getElementById("floatingLayer");

        if (!layer) return; // safety check

        const selectedQuote =
            motivationQuotes[Math.floor(Math.random() * motivationQuotes.length)];

        const colors = [
            "#ff4d6d",
            "#ff8a00",
            "#e52e71",
            "#9b5de5",
            "#00bbf9",
            "#2ecc71",
            "#f15bb5"
        ];

        const spawnCount = 10;

        for (let i = 0; i < spawnCount; i++) {

            const quote = document.createElement("div");
            quote.className = "floating-quote";
            quote.innerText = selectedQuote;

            quote.style.left = Math.random() * 95 + "%";
            quote.style.color =
                colors[Math.floor(Math.random() * colors.length)];

            quote.style.fontSize =
                (18 + Math.random() * 12) + "px";

            const duration = 4 + Math.random() * 2;
            quote.style.animationDuration = duration + "s";

            layer.appendChild(quote);

            setTimeout(() => {
                quote.remove();
            }, duration * 1000);
        }

    }, 700); // delay after blast
}


function celebrationBlast() {

    const layer = document.getElementById("celebrationLayer");

    // Create box
    const box = document.createElement("div");
    box.className = "treasure-box";
    box.innerText = "🎁";
    layer.appendChild(box);

    // After pop, burst confetti
    setTimeout(() => {

        const shapes = ["🎉","✨","💥","🔥","🌟","🚀"];

        for (let i = 0; i < 20; i++) {

            const confetti = document.createElement("div");
            confetti.className = "confetti";
            confetti.innerText =
                shapes[Math.floor(Math.random() * shapes.length)];

            confetti.style.left = "50%";
            confetti.style.bottom = "30%";

            confetti.style.setProperty(
                "--x",
                (Math.random() * 300 - 150) + "px"
            );

            layer.appendChild(confetti);

            setTimeout(() => {
                confetti.remove();
            }, 1500);
        }

    }, 500);

    // Remove box
    setTimeout(() => {
        box.remove();
    }, 1200);
}


window.onload = function () {

    loadTheme();

    const schedule = JSON.parse(localStorage.getItem("studyPlan"));

    if (schedule) {
        showResults();
        displayPlan();
        startCountdown();
    }
};