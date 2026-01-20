// --- 1. تعريف العناصر ---
const userNameInput = document.getElementById('userNameInput');
const welcomeBtn = document.getElementById('welcomeBtn');
const welcomeMessage = document.getElementById('welcomeMessage');
const darkModeBtn = document.getElementById('darkModeBtn');
const todoInput = document.getElementById('todoInput');
const todoDateTime = document.getElementById('todoDateTime');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');

// --- 2. وظيفة طلب الإذن (تم تحديثها لتجنب الخطأ) ---
function requestNotificationPermission() {
    // التأكد أولاً إذا كان المتصفح يدعم التنبيهات أصلاً
    if ("Notification" in window) {
        if (Notification.permission !== "granted" && Notification.permission !== "denied") {
            Notification.requestPermission();
        }
    } else {
        console.log("هذا المتصفح لا يدعم التنبيهات.");
    }
}

// --- 3. تشغيل الوظائف عند التحميل ---
window.addEventListener('load', function() {
    const savedName = localStorage.getItem('storedName');
    if (savedName) {
        welcomeMessage.textContent = "مرحباً بعودتك يا " + savedName + " ✨";
    }

    const savedTasks = JSON.parse(localStorage.getItem('myTasksWithDate')) || [];
    savedTasks.forEach(taskObj => {
        createNewTaskElement(taskObj.text, taskObj.date);
    });

    // طلب الإذن عند أول نقرة لتجنب حظر المتصفح
    document.body.addEventListener('click', requestNotificationPermission, { once: true });
});

// --- 4. برمجة الأزرار (نفس المنطق السابق) ---
welcomeBtn.addEventListener('click', function() {
    const name = userNameInput.value;
    if (name.trim() !== "") {
        localStorage.setItem('storedName', name); 
        welcomeMessage.textContent = "أهلاً بك يا " + name + "!";
        userNameInput.value = "";
    }
});

darkModeBtn.addEventListener('click', function() {
    document.body.classList.toggle('dark-mode');
    darkModeBtn.textContent = document.body.classList.contains('dark-mode') ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
});

function createNewTaskElement(taskText, taskDate) {
    const li = document.createElement('li');
    li.innerHTML = `
        <div class="task-content">
            <span>${taskText}</span>
            <span class="task-date">${taskDate ? "⏰ " + taskDate.replace('T', ' ') : "بدون موعد"}</span>
        </div>
        <button class="delete-btn">حذف</button>
    `;

    li.querySelector('.delete-btn').onclick = function() {
        li.remove();
        saveAllTasks();
    };

    todoList.appendChild(li);
}

function saveAllTasks() {
    const allTasks = [];
    document.querySelectorAll('#todoList li').forEach(li => {
        const text = li.querySelector('.task-content span').textContent;
        const date = li.querySelector('.task-date').textContent.replace('⏰ ', '');
        allTasks.push({ text: text, date: date });
    });
    localStorage.setItem('myTasksWithDate', JSON.stringify(allTasks));
}

addTodoBtn.addEventListener('click', function() {
    if (todoInput.value.trim() !== "") {
        createNewTaskElement(todoInput.value, todoDateTime.value);
        saveAllTasks();
        todoInput.value = "";
        todoDateTime.value = "";
    }
});

// --- 5. نظام التنبيهات (تم تحديثه لتجنب الانهيار) ---
function checkDeadlines() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const now = new Date();
    const currentTime = now.getFullYear() + "-" + 
                        String(now.getMonth() + 1).padStart(2, '0') + "-" + 
                        String(now.getDate()).padStart(2, '0') + " " + 
                        String(now.getHours()).padStart(2, '0') + ":" + 
                        String(now.getMinutes()).padStart(2, '0');

    const savedTasks = JSON.parse(localStorage.getItem('myTasksWithDate')) || [];
    savedTasks.forEach(task => {
        if (task.date === currentTime) {
            new Notification("موعد مهمة!", { body: task.text });
        }
    });
}
setInterval(checkDeadlines, 60000);
