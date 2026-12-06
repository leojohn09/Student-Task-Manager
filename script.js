
// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const filterCategory = document.getElementById("filterCategory");

// Load saved tasks from LocalStorage
let tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];

// Current navigation filter
let currentFilter = "all";

// Set minimum date to today
const today = new Date().toISOString().split("T")[0];
taskDate.min = today;


// Add New Task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const category = taskCategory.value;
    const priority = taskPriority.value;
    const date = taskDate.value;

    if (!title || !date) {
        alert("Please fill in all required fields!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        category: category,
        priority: priority,
        date: date,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    taskPriority.value = "Medium";

    renderTasks();

});


// Save Tasks to LocalStorage
function saveTasks() {

    localStorage.setItem(
        "studentTasks",
        JSON.stringify(tasks)
    );

}


// Display Tasks
function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {

        const matchesCategory =
            filterCategory.value === "all" ||
            task.category === filterCategory.value;

        const matchesStatus =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesCategory && matchesStatus;

    });

    // Show empty message when no tasks exist
    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";


    filteredTasks.forEach(function(task) {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        taskItem.innerHTML = `
            <div class="task-info">

                <input
                    type="checkbox"
                    class="task-check"
                    ${task.completed ? "checked" : ""}
                    aria-label="Mark ${escapeHTML(task.title)} as completed"
                >

                <div class="task-details">
                    <h3>${escapeHTML(task.title)}</h3>
                    <p>Due: ${escapeHTML(task.date)}</p>
                </div>

            </div>

            <div class="task-meta">

                <span class="category">
                    ${escapeHTML(task.category)}
                </span>

                <span class="priority ${task.priority}">
                    ${escapeHTML(task.priority)}
                </span>

                <button class="delete-button" aria-label="Delete task">
                    ✕
                </button>

            </div>
        `;

        // Complete or uncomplete task
        const checkbox = taskItem.querySelector(".task-check");

        checkbox.addEventListener("change", function() {

            toggleTask(task.id);

        });


        // Delete task
        const deleteButton = taskItem.querySelector(".delete-button");

        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });


        taskList.appendChild(taskItem);

    });

    updateStatistics();

}


// Escape user input before displaying it as HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];

    });

}


// Mark Task as Completed
function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };

        }

        return task;

    });

    saveTasks();

    renderTasks();

}


// Delete Task
function deleteTask(id) {

    tasks = tasks.filter(function(task) {

        return task.id !== id;

    });

    saveTasks();

    renderTasks();

}


// Update Dashboard Statistics
function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;

}


// Filter by Category
filterCategory.addEventListener("change", function() {

    renderTasks();

});


// Sidebar Navigation
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        navLinks.forEach(function(nav) {

            nav.classList.remove("active");

        });

        link.classList.add("active");

        currentFilter = link.dataset.filter;

        renderTasks();

    });

});


// Initial Display
renderTasks();
