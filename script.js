const TIMER_PRESETS = {
"Focus": { minutes: 25, label: "FOCUS TIME", hint: "One thing at a time." },
"Short break": { minutes: 5, label: "TAKE A BREATHER", hint: "You earned a little pause." },
"Long break": { minutes: 15, label: "RESET & RECHARGE", hint: "Step away and refresh." }
};

const GOAL_KEY = "focusflow-daily-goals";
const CIRCUMFERENCE = 2 * Math.PI * 112;

let activeMode = "Focus";
let totalSeconds = 1500;
let remainingSeconds = totalSeconds;
let timerId = null;
let goals = loadGoals();

const timerDisplay = document.getElementById("timerDisplay");
const startButton = document.getElementById("startButton");
const ringProgress = document.getElementById("ringProgress");

function loadGoals() {
try {
const stored = JSON.parse(localStorage.getItem(GOAL_KEY));
return Array.isArray(stored) ? stored : [];
} catch {
return [];
}
}

function saveGoals() {
localStorage.setItem(GOAL_KEY, JSON.stringify(goals));
}

function formatTime(seconds) {
const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
const secs = (seconds % 60).toString().padStart(2, "0");
return ${minutes}:${secs};
}

function updateTimer() {
timerDisplay.textContent = formatTime(remainingSeconds);
const progress = 1 - remainingSeconds / totalSeconds;
ringProgress.style.strokeDasharray = CIRCUMFERENCE;
ringProgress.style.strokeDashoffset = CIRCUMFERENCE * progress;
document.title = ${formatTime(remainingSeconds)} · FocusFlow;
}

function pauseTimer() {
if (timerId) clearInterval(timerId);
timerId = null;
startButton.textContent = "▶ Resume";
}

function startTimer() {
if (timerId) {
pauseTimer();
return;
}

if (remainingSeconds <= 0) remainingSeconds = totalSeconds;

startButton.textContent = "Ⅱ Pause";

timerId = setInterval(() => {
remainingSeconds--;
updateTimer();

if (remainingSeconds <= 0) {  
  pauseTimer();  
  startButton.textContent = "↻ Start again";  
  document.getElementById("timerHint").textContent =  
    "Session complete. Well done!";  
}

}, 1000);
}

function setMode(mode) {
pauseTimer();
activeMode = mode;
totalSeconds = TIMER_PRESETS[mode].minutes * 60;
remainingSeconds = totalSeconds;

document.querySelectorAll(".mode").forEach(button => {
button.classList.toggle("active", button.dataset.mode === mode);
});

document.getElementById("timerMode").textContent =
TIMER_PRESETS[mode].label;
document.getElementById("timerHint").textContent =
TIMER_PRESETS[mode].hint;

startButton.textContent = "▶ Start focus";
updateTimer();
}

document.querySelectorAll(".mode").forEach(button => {
button.addEventListener("click", () => setMode(button.dataset.mode));
});

startButton.addEventListener("click", startTimer);

document.getElementById("resetButton").addEventListener("click", () => {
pauseTimer();
remainingSeconds = totalSeconds;
document.getElementById("timerHint").textContent =
TIMER_PRESETS[activeMode].hint;
startButton.textContent = "▶ Start focus";
updateTimer();
});

function renderGoals() {
const list = document.getElementById("goalList");
list.replaceChildren();

const completed = goals.filter(goal => goal.done).length;

document.getElementById("goalCount").textContent =
${completed}/${goals.length};

document.getElementById("goalProgressFill").style.width =
${goals.length ? completed / goals.length * 100 : 0}%;

document.getElementById("goalEmpty").hidden = goals.length > 0;

goals.forEach(goal => {
const item = document.createElement("li");
item.className = goal-item${goal.done ? " done" : ""};

const checkbox = document.createElement("input");  
checkbox.type = "checkbox";  
checkbox.checked = goal.done;  
checkbox.setAttribute("aria-label", `Complete goal: ${goal.text}`);  

checkbox.addEventListener("change", () => {  
  goal.done = checkbox.checked;  
  saveGoals();  
  renderGoals();  
});  

const text = document.createElement("span");  
text.textContent = goal.text;  

const remove = document.createElement("button");  
remove.className = "remove-goal";  
remove.type = "button";  
remove.textContent = "×";  
remove.setAttribute("aria-label", `Remove goal: ${goal.text}`);  

remove.addEventListener("click", () => {  
  goals = goals.filter(entry => entry.id !== goal.id);  
  saveGoals();  
  renderGoals();  
});  

item.append(checkbox, text, remove);  
list.append(item);

});
}

document.getElementById("goalForm").addEventListener("submit", event => {
event.preventDefault();

const input = document.getElementById("goalInput");
const text = input.value.trim();

if (!text) return;

goals.push({
id: ${Date.now()}-${Math.random()},
text,
done: false
});

saveGoals();
renderGoals();
input.value = "";
input.focus();
});

const quotes = [
"You don't have to see the whole staircase, just take the first step.",
"Almost everything will work again if you unplug it for a few minutes, including you.",
"The secret of getting ahead is getting started.",
"Focus on the step in front of you, not the whole staircase.",
"A little progress each day adds up to big results."
];

let quoteIndex = 0;

document.getElementById("newQuote").addEventListener("click", () => {
quoteIndex = (quoteIndex + 1) % quotes.length;
document.getElementById("quoteText").textContent = quotes[quoteIndex];
});

document.getElementById("themeToggle").addEventListener("click", () => {
document.body.classList.toggle("dark");

const dark = document.body.classList.contains("dark");

document.getElementById("themeToggle").textContent =
dark ? "☾" : "☼";

localStorage.setItem("focusflow-dark-mode", dark ? "yes" : "no");
});

if (localStorage.getItem("focusflow-dark-mode") === "yes") {
document.body.classList.add("dark");
document.getElementById("themeToggle").textContent = "☾";
}

const now = new Date();
const hour = now.getHours();

document.getElementById("greeting").textContent =
hour < 12 ? "GOOD MORNING" :
hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";

document.getElementById("weekday").textContent =
new Intl.DateTimeFormat("en", { weekday: "long" }).format(now);

document.getElementById("fullDate").textContent =
new Intl.DateTimeFormat("en", {
day: "numeric",
month: "short",
year: "numeric"
}).format(now);

updateTimer();
renderGoals();
