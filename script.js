// ==========================================
// PENNYWISE - PERSONAL EXPENSE TRACKER
// ==========================================

// HTML Elements
const transactionForm = document.getElementById("transactionForm");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const transactionList = document.getElementById("transactionList");

// Search and Filter
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const resetFilters = document.getElementById("resetFilters");
const exportCSVButton = document.getElementById("exportCSV");

// Monthly Overview
const monthFilter = document.getElementById("monthFilter");
const monthlyIncome = document.getElementById("monthlyIncome");
const monthlyExpense = document.getElementById("monthlyExpense");
const monthlySavings = document.getElementById("monthlySavings");
const monthlySavingsRate = document.getElementById("monthlySavingsRate");

// Financial Goals Tracker
const goalNameInput = document.getElementById("goalName");
const goalTargetInput = document.getElementById("goalTarget");
const goalSavedInput = document.getElementById("goalSaved");
const addGoalBtn = document.getElementById("addGoalBtn");
const goalsList = document.getElementById("goalsList");

// Budget Planner
const monthlyBudgetInput = document.getElementById("monthlyBudgetInput");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");
const budgetLimit = document.getElementById("budgetLimit");
const budgetSpent = document.getElementById("budgetSpent");
const budgetRemaining = document.getElementById("budgetRemaining");
const budgetPercentage = document.getElementById("budgetPercentage");
const budgetProgress = document.getElementById("budgetProgress");
const budgetStatus = document.getElementById("budgetStatus");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let editingId = null;

// Load saved financial goals
let financialGoals = JSON.parse(
    localStorage.getItem("financialGoals")
) || [];

// Track which financial goal is being edited
let editingGoalId = null;

// Store a separate budget for each month
let monthlyBudgets = JSON.parse(
    localStorage.getItem("monthlyBudgets")
) || {};

// Chart instances
let expenseChart = null;
let incomeExpenseChart = null;
let expenseTrendChart = null;


// ==========================================
// FORMAT CURRENCY
// ==========================================

function formatCurrency(amount) {
    const currency = localStorage.getItem("pennywiseCurrency") || "INR";
    const localeByCurrency = {
        INR: "en-IN", USD: "en-US", EUR: "de-DE", GBP: "en-GB", AED: "en-AE"
    };
    return new Intl.NumberFormat(localeByCurrency[currency] || "en-IN", {
        style: "currency",
        currency: currency,
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ==========================================
// SAVE TRANSACTIONS
// ==========================================

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// ==========================================
// SEARCH AND FILTER
// ==========================================

function getFilteredTransactions() {

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedType = typeFilter.value;

    return transactions.filter(transaction => {

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        return matchesSearch && matchesCategory && matchesType;

    });

}


// ==========================================
// UPDATE CHARTS
// ==========================================

function updateCharts() {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }

    let income = 0;
    let expense = 0;

    const categoryTotals = {};

    transactions.forEach(transaction => {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0)
                + transaction.amount;
        }

    });

    // Expense Doughnut Chart
    const expenseCanvas = document.getElementById("expenseChart");

    if (expenseCanvas) {

        const categories = Object.keys(categoryTotals);
        const amounts = Object.values(categoryTotals);

        if (expenseChart) {

            expenseChart.data.labels = categories;
            expenseChart.data.datasets[0].data = amounts;
            expenseChart.update();

        } else {

            expenseChart = new Chart(expenseCanvas, {

                type: "doughnut",

                data: {
                    labels: categories,

                    datasets: [{
                        data: amounts,

                        backgroundColor: [
                            "#22c55e",
                            "#3b82f6",
                            "#f59e0b",
                            "#ec4899",
                            "#a78bfa",
                            "#06b6d4"
                        ],

                        borderColor: "#0b1120",
                        borderWidth: 3
                    }]
                },

                options: {
                    responsive: true,

                    plugins: {
                        legend: {
                            position: "bottom",

                            labels: {
                                color: "#e2e8f0",
                                padding: 18
                            }
                        },

                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return context.label + ": " +
                                        formatCurrency(context.raw);
                                }
                            }
                        }
                    }

                }

            });

        }

    }
        // Income vs Expenses Bar Chart
    const incomeExpenseCanvas =
        document.getElementById("incomeExpenseChart");

    if (incomeExpenseCanvas) {

        if (incomeExpenseChart) {

            incomeExpenseChart.data.datasets[0].data = [
                income,
                expense
            ];

            incomeExpenseChart.update();

        } else {

            incomeExpenseChart = new Chart(
                incomeExpenseCanvas,
                {

                    type: "bar",

                    data: {
                        labels: ["Income", "Expenses"],

                        datasets: [{
                            label: "Amount",
                            data: [income, expense],

                            backgroundColor: [
                                "#22c55e",
                                "#fb7185"
                            ],

                            borderRadius: 8,
                            maxBarThickness: 90
                        }]
                    },

                    options: {
                        responsive: true,

                        plugins: {
                            legend: {
                                display: false
                            },

                            tooltip: {
                                callbacks: {
                                    label: function(context) {
                                        return formatCurrency(context.raw);
                                    }
                                }
                            }
                        },

                        scales: {
                            x: {
                                ticks: {
                                    color: "#e2e8f0"
                                },

                                grid: {
                                    display: false
                                }
                            },

                            y: {
                                beginAtZero: true,

                                ticks: {
                                    color: "#94a3b8",

                                    callback: function(value) {
                                        return "₹" +
                                            Number(value).toLocaleString("en-IN");
                                    }
                                },

                                grid: {
                                    color: "#263449"
                                }
                            }
                        }
                    }
                }
            );

        }

    }

}


// ==========================================
// UPDATE MONTHLY EXPENSE TREND
// ==========================================

function updateExpenseTrendChart() {

    const canvas = document.getElementById("expenseTrendChart");

    if (!canvas || typeof Chart === "undefined") return;

    const labels = [];
    const expenseData = [];

    const currentDate = new Date();

    // Get the last 6 months
    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
        );

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");

        const monthKey = `${year}-${month}`;

        labels.push(
            date.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
            })
        );

        let monthlyTotal = 0;

        transactions.forEach(transaction => {

            if (
                transaction.type === "expense" &&
                transaction.date.startsWith(monthKey)
            ) {
                monthlyTotal += transaction.amount;
            }

        });

        expenseData.push(monthlyTotal);

    }

    if (expenseTrendChart) {

        expenseTrendChart.data.labels = labels;
        expenseTrendChart.data.datasets[0].data = expenseData;

        expenseTrendChart.update();

    } else {

        expenseTrendChart = new Chart(canvas, {

            type: "line",

            data: {
                labels: labels,

                datasets: [{
                    label: "Monthly Expenses",
                    data: expenseData,

                    borderColor: "#22c55e",
                    backgroundColor: "rgba(34, 197, 94, 0.15)",

                    fill: true,
                    tension: 0.4,

                    pointBackgroundColor: "#22c55e",
                    pointRadius: 4
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        labels: {
                            color: "#e2e8f0"
                        }
                    }
                },

                scales: {
                    x: {
                        ticks: {
                            color: "#94a3b8"
                        },

                        grid: {
                            color: "#263449"
                        }
                    },

                    y: {
                        beginAtZero: true,

                        ticks: {
                            color: "#94a3b8",

                            callback: function(value) {
                                return "₹" +
                                    Number(value).toLocaleString("en-IN");
                            }
                        },

                        grid: {
                            color: "#263449"
                        }
                    }
                }
            }

        });

    }

}


// ==========================================
// MONTHLY OVERVIEW
// ==========================================

function updateMonthlyOverview() {

    const selectedMonth = monthFilter.value;

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.date.startsWith(selectedMonth)) {

            if (transaction.type === "income") {
                income += transaction.amount;
            } else {
                expense += transaction.amount;
            }

        }

    });

    const savings = income - expense;

    monthlyIncome.textContent = formatCurrency(income);
    monthlyExpense.textContent = formatCurrency(expense);
    monthlySavings.textContent = formatCurrency(savings);

    let savingsRate = 0;

    if (income > 0) {
        savingsRate = (savings / income) * 100;
    }

    monthlySavingsRate.textContent = savingsRate.toFixed(1) + "%";

}


// ==========================================
// BUDGET PLANNER
// ==========================================

function getSelectedBudgetMonth() {
    return monthFilter.value || getCurrentMonth();
}


function saveMonthlyBudget() {

    const amount = Number(monthlyBudgetInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget greater than zero.");
        return;
    }

    const selectedMonth = getSelectedBudgetMonth();

    monthlyBudgets[selectedMonth] = amount;

    localStorage.setItem(
        "monthlyBudgets",
        JSON.stringify(monthlyBudgets)
    );

    monthlyBudgetInput.value = "";

    updateBudgetPlanner();

    alert("Monthly budget saved successfully!");

}


function updateBudgetPlanner() {

    const selectedMonth = getSelectedBudgetMonth();

    const budget = Number(monthlyBudgets[selectedMonth]) || 0;

    let spent = 0;

    transactions.forEach(transaction => {

        if (
            transaction.date.startsWith(selectedMonth) &&
            transaction.type === "expense"
        ) {
            spent += transaction.amount;
        }

    });

    const remaining = budget - spent;

    const percentage = budget > 0
        ? (spent / budget) * 100
        : 0;

    budgetLimit.textContent = formatCurrency(budget);
    budgetSpent.textContent = formatCurrency(spent);
    budgetRemaining.textContent = formatCurrency(remaining);

    budgetPercentage.textContent = percentage.toFixed(1) + "%";

    budgetProgress.style.width = Math.min(percentage, 100) + "%";

    if (budget === 0) {

        budgetProgress.style.backgroundColor = "#4ade80";

        budgetStatus.textContent =
            "Set a monthly budget to get started.";

    } else if (percentage >= 100) {

        budgetProgress.style.backgroundColor = "#ef4444";

        budgetStatus.textContent =
            "Budget exceeded! You have spent more than your limit.";

    } else if (percentage >= 80) {

        budgetProgress.style.backgroundColor = "#f59e0b";

        budgetStatus.textContent =
            "Warning! You are close to your monthly budget limit.";

    } else {

        budgetProgress.style.backgroundColor = "#4ade80";

        budgetStatus.textContent =
            "You're within your monthly budget. Keep it up!";

    }

}


saveBudgetBtn.addEventListener("click", saveMonthlyBudget);


// ==========================================
// FINANCIAL GOALS - SAVE
// ==========================================

function saveFinancialGoals() {

    localStorage.setItem(
        "financialGoals",
        JSON.stringify(financialGoals)
    );

}
// ==========================================
// FINANCIAL GOALS - DISPLAY
// ==========================================

function updateFinancialGoals() {

    if (!goalsList) return;

    if (financialGoals.length === 0) {

        goalsList.innerHTML = `
            <p class="empty-goals">
                No financial goals yet. Add your first goal!
            </p>
        `;

        return;
    }

    goalsList.innerHTML = "";

    financialGoals.forEach(goal => {

        const target = Number(goal.target) || 0;
        const saved = Number(goal.saved) || 0;

        const remaining = Math.max(target - saved, 0);

        const percentage = target > 0
            ? Math.min((saved / target) * 100, 100)
            : 0;

        const isComplete = saved >= target;

        const goalCard = document.createElement("div");

        goalCard.className = "goal-card";

        goalCard.innerHTML = `

            <h3>${escapeHTML(goal.name)}</h3>

            <div class="goal-amounts">

                <span>
                    Saved: ${formatCurrency(saved)}
                </span>

                <span>
                    Target: ${formatCurrency(target)}
                </span>

            </div>

            <div class="goal-progress-track">

                <div
                    class="goal-progress-fill"
                    style="width: ${percentage}%;"
                ></div>

            </div>

            <p class="goal-percentage">

                ${percentage.toFixed(1)}% complete

                ${isComplete
                    ? "— Goal reached!"
                    : `— ${formatCurrency(remaining)} remaining`
                }

            </p>

            <button
                type="button"
                class="edit-btn"
                onclick="editFinancialGoal(${goal.id})"
            >
                Edit Goal
            </button>

            <button
                type="button"
                class="goal-delete-btn"
                onclick="deleteFinancialGoal(${goal.id})"
            >
                Delete Goal
            </button>

        `;

        goalsList.appendChild(goalCard);

    });

}


// ==========================================
// ADD OR UPDATE FINANCIAL GOAL
// ==========================================

function addFinancialGoal() {

    const name = goalNameInput.value.trim();

    const target = Number(goalTargetInput.value);

    const saved = Number(goalSavedInput.value || 0);

    if (!name) {

        alert("Please enter a name for your goal.");

        goalNameInput.focus();

        return;
    }

    if (!Number.isFinite(target) || target <= 0) {

        alert("Please enter a valid target amount greater than zero.");

        goalTargetInput.focus();

        return;
    }

    if (
        !Number.isFinite(saved) ||
        saved < 0 ||
        saved > target
    ) {

        alert(
            "Already Saved must be zero or more, and cannot exceed the target amount."
        );

        goalSavedInput.focus();

        return;
    }


    // UPDATE EXISTING GOAL
    if (editingGoalId !== null) {

        financialGoals = financialGoals.map(goal => {

            if (goal.id === editingGoalId) {

                return {
                    ...goal,
                    name: name,
                    target: target,
                    saved: saved
                };

            }

            return goal;

        });

        editingGoalId = null;

        addGoalBtn.textContent = "Add Goal";

        alert("Financial goal updated successfully!");

    } else {

        // CREATE NEW GOAL
        const newGoal = {

            id: Date.now(),

            name: name,

            target: target,

            saved: saved

        };

        financialGoals.push(newGoal);

    }


    saveFinancialGoals();

    updateFinancialGoals();

    // Clear input fields
    goalNameInput.value = "";

    goalTargetInput.value = "";

    goalSavedInput.value = "";

}


// ==========================================
// EDIT FINANCIAL GOAL
// ==========================================

function editFinancialGoal(id) {

    const goal = financialGoals.find(
        item => item.id === id
    );

    if (!goal) return;

    // Load existing goal details into the form
    goalNameInput.value = goal.name;

    goalTargetInput.value = goal.target;

    goalSavedInput.value = goal.saved;

    // Remember which goal is being edited
    editingGoalId = id;

    // Change button text
    addGoalBtn.textContent = "Update Goal";

    // Scroll to the goal form
    goalNameInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    // Focus on the goal name
    goalNameInput.focus();

}


// ==========================================
// CANCEL GOAL EDITING
// ==========================================

function cancelGoalEditing() {

    editingGoalId = null;

    goalNameInput.value = "";

    goalTargetInput.value = "";

    goalSavedInput.value = "";

    addGoalBtn.textContent = "Add Goal";

}


// ==========================================
// DELETE FINANCIAL GOAL
// ==========================================

function deleteFinancialGoal(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this financial goal?"
    );

    if (!confirmDelete) return;

    financialGoals = financialGoals.filter(
        goal => goal.id !== id
    );

    // Cancel editing if this goal was being edited
    if (editingGoalId === id) {
        cancelGoalEditing();
    }

    saveFinancialGoals();

    updateFinancialGoals();

}


// Connect Add / Update Goal button
if (addGoalBtn) {

    addGoalBtn.addEventListener(
        "click",
        addFinancialGoal
    );

}
// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }

    });

    // Update summary cards
    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    totalBalance.textContent = formatCurrency(income - expense);

    // Display filtered transactions
    transactionList.innerHTML = "";

    const filteredTransactions = getFilteredTransactions();

    if (filteredTransactions.length === 0) {

        const message = transactions.length === 0
            ? "No transactions yet."
            : "No matching transactions found.";

        transactionList.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    ${message}
                </td>
            </tr>
        `;

    } else {

        filteredTransactions.slice().reverse().forEach(transaction => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(transaction.description)}</td>
                <td>${escapeHTML(transaction.category)}</td>
                <td>${escapeHTML(transaction.date)}</td>

                <td class="${transaction.type}-text">
                    ${escapeHTML(transaction.type)}
                </td>

                <td class="${transaction.type}-text">
                    ${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}
                </td>

                <td>
                    <button
                        class="edit-btn"
                        onclick="editTransaction(${transaction.id})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteTransaction(${transaction.id})"
                    >
                        Delete
                    </button>
                </td>
            `;

            transactionList.appendChild(row);

        });

    }

    // Update analytics and monthly data
    updateCharts();
    updateMonthlyOverview();
    updateExpenseTrendChart();
    updateBudgetPlanner();
    updateFinancialGoals();

    saveTransactions();

}


// ==========================================
// ADD OR UPDATE TRANSACTION
// ==========================================

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    // Validate inputs
    if (
        !description ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date
    ) {

        alert("Please enter valid transaction details.");

        return;
    }

    // Update existing transaction
    if (editingId !== null) {

        transactions = transactions.map(transaction => {

            if (transaction.id === editingId) {

                return {
                    ...transaction,
                    description,
                    amount,
                    type,
                    category,
                    date
                };

            }

            return transaction;

        });

        editingId = null;

        document.querySelector(
            "#transactionForm button[type='submit']"
        ).textContent = "Add Transaction";

    } else {

        // Add new transaction
        const newTransaction = {

            id: Date.now(),
            description,
            amount,
            type,
            category,
            date

        };

        transactions.push(newTransaction);

    }

    saveTransactions();

    transactionForm.reset();

    updateDashboard();
    renderCalendar();

});


// ==========================================
// EDIT TRANSACTION
// ==========================================

function editTransaction(id) {

    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) return;

    document.getElementById("description").value =
        transaction.description;

    document.getElementById("amount").value =
        transaction.amount;

    document.getElementById("type").value =
        transaction.type;

    document.getElementById("category").value =
        transaction.category;

    document.getElementById("date").value =
        transaction.date;

    editingId = id;

    document.querySelector(
        "#transactionForm button[type='submit']"
    ).textContent = "Update Transaction";

    document.getElementById("transactionForm").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ==========================================
// DELETE TRANSACTION
// ==========================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    // Cancel editing if the transaction being edited is deleted
    if (editingId === id) {

        editingId = null;

        transactionForm.reset();

        document.querySelector(
            "#transactionForm button[type='submit']"
        ).textContent = "Add Transaction";

    }

    saveTransactions();

    updateDashboard();
    renderCalendar();

}


// ==========================================
// SEARCH AND FILTER EVENT LISTENERS
// ==========================================

searchInput.addEventListener("input", updateDashboard);

categoryFilter.addEventListener("change", updateDashboard);

typeFilter.addEventListener("change", updateDashboard);


// Reset all filters
resetFilters.addEventListener("click", function() {

    searchInput.value = "";

    categoryFilter.value = "all";

    typeFilter.value = "all";

    updateDashboard();

});
// ==========================================
// EXPORT TRANSACTIONS TO CSV
// ==========================================

function exportTransactionsToCSV() {

    if (transactions.length === 0) {

        alert("There are no transactions to export yet.");

        return;
    }

    // Handle commas, quotation marks and line breaks
    function escapeCSV(value) {

        const text = String(value ?? "");

        return `"${text.replace(/"/g, '""')}"`;

    }

    const headers = [
        "Description",
        "Amount (INR)",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(transaction => [

        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date

    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const csvBlob = new Blob(
        ["\uFEFF", csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const downloadURL = URL.createObjectURL(csvBlob);

    const downloadLink = document.createElement("a");

    const today = new Date().toISOString().slice(0, 10);

    downloadLink.href = downloadURL;

    downloadLink.download =
        `pennywise-transactions-${today}.csv`;

    document.body.appendChild(downloadLink);

    downloadLink.click();

    document.body.removeChild(downloadLink);

    URL.revokeObjectURL(downloadURL);

}


// Connect Export button
if (exportCSVButton) {

    exportCSVButton.addEventListener(
        "click",
        exportTransactionsToCSV
    );

}


// ==========================================
// MONTH SELECTOR
// ==========================================

function getCurrentMonth() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;

}


// Set current month by default
monthFilter.value = getCurrentMonth();


// Update monthly overview and budget when month changes
monthFilter.addEventListener("change", function() {

    updateMonthlyOverview();

    updateBudgetPlanner();
    renderCalendar();

});


// ==========================================
// INITIAL DASHBOARD
// ==========================================

// Display saved transactions, budgets and financial goals
updateDashboard();

// Display saved financial goals
updateFinancialGoals();

// ==========================================
// SETTINGS: CURRENCY, THEME, PANEL
// ==========================================

const currencySelect = document.getElementById("currencySelect");
const themeSelect = document.getElementById("themeSelect");
const settingsToggle = document.getElementById("settingsToggle");
const settingsContent = document.getElementById("settingsContent");
const backupBtn = document.getElementById("backupBtn");
const restoreBtn = document.getElementById("restoreBtn");
const restoreFile = document.getElementById("restoreFile");

function initializePennywiseSettings() {
    const savedCurrency = localStorage.getItem("pennywiseCurrency") || "INR";
    const savedTheme = localStorage.getItem("pennywiseTheme") || "dark";

    if (currencySelect) currencySelect.value = savedCurrency;
    if (themeSelect) themeSelect.value = savedTheme;
    applyPennywiseTheme(savedTheme);

    if (currencySelect) {
        currencySelect.addEventListener("change", () => {
            localStorage.setItem("pennywiseCurrency", currencySelect.value);
            updateDashboard();
        });
    }

    if (themeSelect) {
        themeSelect.addEventListener("change", () => {
            localStorage.setItem("pennywiseTheme", themeSelect.value);
            applyPennywiseTheme(themeSelect.value);
        });
    }

    if (settingsToggle && settingsContent) {
        settingsToggle.addEventListener("click", () => {
            const isHidden = settingsContent.hidden;
            settingsContent.hidden = !isHidden;
            settingsToggle.textContent = isHidden ? "Hide Settings" : "Show Settings";
            settingsToggle.setAttribute("aria-expanded", String(isHidden));
        });
    }

    if (backupBtn) backupBtn.addEventListener("click", exportPennywiseBackup);
    if (restoreBtn && restoreFile) {
        restoreBtn.addEventListener("click", () => restoreFile.click());
        restoreFile.addEventListener("change", importPennywiseBackup);
    }
}

function applyPennywiseTheme(theme) {
    document.body.classList.toggle("light-theme", theme === "light");
}

function exportPennywiseBackup() {
    const keys = [
        "transactions", "financialGoals", "monthlyBudgets",
        "pennywiseCurrency", "pennywiseTheme"
    ];
    const backup = {
        app: "PENNYWISE",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {}
    };

    keys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value !== null) backup.data[key] = value;
    });

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pennywise-backup-${getCurrentMonth()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function importPennywiseBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);
            const allowedKeys = [
                "transactions", "financialGoals", "monthlyBudgets",
                "pennywiseCurrency", "pennywiseTheme"
            ];

            if (
                backup.app !== "PENNYWISE" ||
                !backup.data ||
                typeof backup.data !== "object"
            ) {
                throw new Error("This is not a valid PENNYWISE backup.");
            }

            const hasTransactions = typeof backup.data.transactions === "string";
            const hasGoals = typeof backup.data.financialGoals === "string";
            const hasBudgets = typeof backup.data.monthlyBudgets === "string";
            if (!hasTransactions || !hasGoals || !hasBudgets) {
                throw new Error("The backup is missing required data.");
            }

            // Validate the JSON payload before changing existing browser data.
            JSON.parse(backup.data.transactions);
            JSON.parse(backup.data.financialGoals);
            JSON.parse(backup.data.monthlyBudgets);

            if (!confirm("Restore this backup? Current PENNYWISE data will be replaced.")) {
                event.target.value = "";
                return;
            }

            allowedKeys.forEach(key => {
                if (Object.prototype.hasOwnProperty.call(backup.data, key)) {
                    localStorage.setItem(key, backup.data[key]);
                }
            });

            alert("Backup restored. PENNYWISE will now reload.");
            window.location.reload();
        } catch (error) {
            alert("Could not restore backup: " + error.message);
        } finally {
            event.target.value = "";
        }
    };
    reader.onerror = () => alert("The selected backup file could not be read.");
    reader.readAsText(file);
}


// ==========================================
// CALENDAR VIEW
// ==========================================

const calendarGrid = document.getElementById("calendarGrid");
const calendarMonthLabel = document.getElementById("calendarMonthLabel");
const calendarDayDetails = document.getElementById("calendarDayDetails");
const calendarPrev = document.getElementById("calendarPrev");
const calendarNext = document.getElementById("calendarNext");

function renderCalendar() {
    if (!calendarGrid || !monthFilter) return;

    const selectedMonth = monthFilter.value || getCurrentMonth();
    const [year, month] = selectedMonth.split("-").map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startingWeekday = firstDay.getDay();

    calendarMonthLabel.textContent = firstDay.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const totalsByDate = {};
    transactions.forEach(transaction => {
        if (!transaction.date || !transaction.date.startsWith(selectedMonth)) return;
        if (!totalsByDate[transaction.date]) {
            totalsByDate[transaction.date] = { income: 0, expense: 0, count: 0 };
        }
        const type = transaction.type === "income" ? "income" : "expense";
        totalsByDate[transaction.date][type] += Number(transaction.amount) || 0;
        totalsByDate[transaction.date].count += 1;
    });

    calendarGrid.innerHTML = "";

    for (let blank = 0; blank < startingWeekday; blank++) {
        const spacer = document.createElement("div");
        spacer.className = "calendar-cell calendar-empty";
        spacer.setAttribute("aria-hidden", "true");
        calendarGrid.appendChild(spacer);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        const totals = totalsByDate[dateKey];
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "calendar-cell calendar-day";
        cell.dataset.date = dateKey;

        const number = document.createElement("span");
        number.className = "calendar-date-number";
        number.textContent = day;
        cell.appendChild(number);

        if (totals) {
            const marks = document.createElement("span");
            marks.className = "calendar-marks";
            if (totals.income > 0) {
                const incomeMark = document.createElement("i");
                incomeMark.className = "legend-dot income-dot";
                incomeMark.title = `Income: ${formatCurrency(totals.income)}`;
                marks.appendChild(incomeMark);
            }
            if (totals.expense > 0) {
                const expenseMark = document.createElement("i");
                expenseMark.className = "legend-dot expense-dot";
                expenseMark.title = `Expenses: ${formatCurrency(totals.expense)}`;
                marks.appendChild(expenseMark);
            }
            cell.appendChild(marks);
            const count = document.createElement("small");
            count.textContent = `${totals.count} item${totals.count === 1 ? "" : "s"}`;
            cell.appendChild(count);
        }

        cell.addEventListener("click", () => showCalendarDay(dateKey));
        calendarGrid.appendChild(cell);
    }

    const today = new Date();
    if (
        today.getFullYear() === year &&
        today.getMonth() + 1 === month
    ) {
        const todayCell = calendarGrid.querySelector(
            `[data-date="${selectedMonth}-${String(today.getDate()).padStart(2, "0")}"]`
        );
        if (todayCell) todayCell.classList.add("calendar-today");
    }

    calendarDayDetails.textContent = "Select a date to view its transactions.";
}

function showCalendarDay(dateKey) {
    const dayTransactions = transactions.filter(item => item.date === dateKey);
    calendarDayDetails.innerHTML = "";

    const heading = document.createElement("h3");
    const date = new Date(`${dateKey}T00:00:00`);
    heading.textContent = date.toLocaleDateString("en-IN", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    calendarDayDetails.appendChild(heading);

    if (dayTransactions.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No transactions recorded on this date.";
        calendarDayDetails.appendChild(empty);
        return;
    }

    dayTransactions.forEach(item => {
        const row = document.createElement("div");
        row.className = "calendar-transaction-row";

        const description = document.createElement("span");
        description.textContent = `${item.description} · ${item.category}`;

        const amount = document.createElement("strong");
        amount.className = item.type === "income" ? "income-text" : "expense-text";
        amount.textContent = `${item.type === "income" ? "+" : "−"}${formatCurrency(item.amount)}`;

        row.append(description, amount);
        calendarDayDetails.appendChild(row);
    });
}

function shiftCalendarMonth(offset) {
    const [year, month] = (monthFilter.value || getCurrentMonth()).split("-").map(Number);
    const nextDate = new Date(year, month - 1 + offset, 1);
    monthFilter.value = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}`;
    updateMonthlyOverview();
    updateBudgetPlanner();
    renderCalendar();
}

if (calendarPrev) calendarPrev.addEventListener("click", () => shiftCalendarMonth(-1));
if (calendarNext) calendarNext.addEventListener("click", () => shiftCalendarMonth(1));


// ==========================================
// MONTHLY PDF REPORT
// ==========================================

const pdfReportBtn = document.getElementById("pdfReportBtn");

function downloadMonthlyPDFReport() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("The PDF library could not load. Check your internet connection and try again.");
        return;
    }

    const selectedMonth = monthFilter.value || getCurrentMonth();
    const [year, month] = selectedMonth.split("-").map(Number);
    const monthDate = new Date(year, month - 1, 1);
    const monthTransactions = transactions
        .filter(item => item.date && item.date.startsWith(selectedMonth))
        .sort((a, b) => a.date.localeCompare(b.date));

    const income = monthTransactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expenses = monthTransactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const savings = income - expenses;
    const budget = Number(monthlyBudgets[selectedMonth]) || 0;
    const currency = localStorage.getItem("pennywiseCurrency") || "INR";

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const monthName = monthDate.toLocaleDateString("en-IN", {
        month: "long", year: "numeric"
    });

    doc.setFontSize(20);
    doc.text("PENNYWISE", 14, 18);
    doc.setFontSize(11);
    doc.text(`Monthly Financial Report — ${monthName}`, 14, 27);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 14, 34);

    doc.setFontSize(12);
    doc.text("Summary", 14, 47);
    doc.setFontSize(10);
    doc.text(`Income: ${currency} ${income.toFixed(2)}`, 14, 56);
    doc.text(`Expenses: ${currency} ${expenses.toFixed(2)}`, 14, 63);
    doc.text(`Savings: ${currency} ${savings.toFixed(2)}`, 14, 70);
    doc.text(`Budget: ${budget > 0 ? `${currency} ${budget.toFixed(2)}` : "Not set"}`, 14, 77);

    let y = 91;
    doc.setFontSize(12);
    doc.text("Transactions", 14, y);
    y += 9;
    doc.setFontSize(9);
    doc.text("Date", 14, y);
    doc.text("Description", 42, y);
    doc.text("Category", 112, y);
    doc.text("Type", 150, y);
    doc.text("Amount", 174, y, { align: "right" });
    y += 3;
    doc.line(14, y, 196, y);
    y += 7;

    monthTransactions.forEach(item => {
        if (y > 275) {
            doc.addPage();
            y = 18;
        }
        const description = doc.splitTextToSize(String(item.description || ""), 64)[0];
        doc.text(String(item.date || ""), 14, y);
        doc.text(description, 42, y);
        doc.text(String(item.category || ""), 112, y);
        doc.text(String(item.type || ""), 150, y);
        doc.text(`${Number(item.amount || 0).toFixed(2)}`, 194, y, { align: "right" });
        y += 8;
    });

    if (monthTransactions.length === 0) {
        doc.text("No transactions recorded for this month.", 14, y);
    }

    doc.save(`pennywise-report-${selectedMonth}.pdf`);
}

if (pdfReportBtn) {
    pdfReportBtn.addEventListener("click", downloadMonthlyPDFReport);
}


// ==========================================
// FINAL FEATURE INITIALIZATION
// ==========================================
initializePennywiseSettings();
renderCalendar();
