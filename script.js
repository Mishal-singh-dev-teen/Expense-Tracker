
// =====================================
// 1. Expense Form Elements
// =====================================

const expenseForm = document.getElementById("expense-form");
const expenseTitle = document.getElementById("expense-title");
const expenseAmount = document.getElementById("expense-amount");
const expenseCategory = document.getElementById("expense-category");
const expenseDate = document.getElementById("expense-date");

const expenseList = document.getElementById("expense-list");
const emptyState = document.getElementById("empty-state");

const formHeading = document.getElementById("form-heading");
const addExpenseBtn = document.getElementById("add-expense-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");


// =====================================
// 2. Statistics Elements
// =====================================

const budgetDisplay = document.getElementById("budget-display");
const totalSpending = document.getElementById("total-spending");
const remainingBudget = document.getElementById("remaining-budget");
const transactionCount = document.getElementById("transaction-count");


// =====================================
// 3. Budget Elements
// =====================================

const budgetInput = document.getElementById("budget-input");
const setBudgetBtn = document.getElementById("set-budget-btn");
const budgetProgress = document.getElementById("budget-progress");
const budgetMessage = document.getElementById("budget-message");


// =====================================
// 4. Search, Filter & Sorting
// =====================================

const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");


// =====================================
// 5. Application State
// =====================================

let expenses = JSON.parse(localStorage.getItem("list")) || [];
let monthlyBudget = JSON.parse(localStorage.getItem("budget")) || 0;
let totalExpD = 0;
let budgetLeft = monthlyBudget - totalExpD;
let editingExpenseId = null;
let activeCategory = "all";
let searchQuery = "";
let sortOrder = "newest";
const today = new Date();
const currencyFormat = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: 'INR'
});
const formatCurrency = (amt) => {
    return currencyFormat.format(amt);
};


// =====================================
// 6. Sorting
// =====================================

const sortExpenses = (list = expenses) => {
    let listToSort = [...list];

    if (sortOrder === "newest") {
        listToSort.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    else if (sortOrder === "oldest") {
        listToSort.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    else if (sortOrder === "highest") {
        listToSort.sort((a, b) => b.amount - a.amount);
    }
    else if (sortOrder === "lowest") {
        listToSort.sort((a, b) => a.amount - b.amount);
    }

    return listToSort;
};


// =====================================
// 7. Filtering
// =====================================

const filterExpenses = (list = expenses) => {
    let filteredList = [...list];

    if (activeCategory !== "all") {
        filteredList = filteredList.filter(expense =>
            expense.category === activeCategory
        );
    }

    if (searchQuery.trim() !== "") {
        filteredList = filteredList.filter(expense =>
            expense.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            new Date(expense.date).toDateString().toLowerCase().includes(searchQuery.toLowerCase()) ||
            String(expense.amount).includes(searchQuery)
        );
    }

    return filteredList;
};


// =====================================
// 8. Delete Expense
// =====================================

const deleteExpense = (id) => {
    let I = expenses.findIndex(exp => exp.expenseId === id);

    if (I > -1) {
        expenses.splice(I, 1);
    }

    localStorage.setItem("list", JSON.stringify(expenses));
    renderExpense();
    updatestats();
};

const editExpense = (id) => {
    editingExpenseId = id;

    expenseForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
    document.querySelector('#main-panel').classList.add('highlight');

    let expense = expenses.find(exp => exp.expenseId === id);

    if (!expense) return;

    expenseTitle.value = expense.title;
    expenseAmount.value = expense.amount;
    expenseCategory.value = expense.category;
    expenseDate.value = expense.date;

    formHeading.textContent = "Edit Expense";
    addExpenseBtn.textContent = "Update Expense";
    cancelEditBtn.classList.remove("hidden");


};


const updatestats = () => {

    budgetDisplay.textContent = formatCurrency(monthlyBudget);

    let expenseDone = [];
    totalExpD = 0

    expenses.forEach((exp) => {
        expenseDone.push(exp.amount);
    });

    let total = 0;

    expenseDone.forEach((a) => {
        total += a;
    });

    totalExpD = total;

    budgetLeft = monthlyBudget - totalExpD;

    totalSpending.textContent = formatCurrency(totalExpD);
    remainingBudget.textContent = formatCurrency(budgetLeft);
    transactionCount.textContent = expenses.length;

    if (monthlyBudget > 0) {
        let progress = (totalExpD / monthlyBudget) * 100;
        budgetProgress.style.width = `${Math.min(progress, 100)}%`;

        if (progress < 85) {
            budgetMessage.textContent = 'You are within your budget.';
        }
        else if (progress < 100) {
            budgetMessage.textContent = 'You are approaching your budget limit.';
        }
        else {
            budgetMessage.textContent = 'You have exhausted your budget.';
        }

    } else {
        budgetProgress.style.width = "0%";
        budgetMessage.textContent = 'Set your budget.';
    }

};


// =====================================
// 9. Rendering Expenses
// =====================================

const renderExpense = () => {
    expenseList.innerHTML = "";

    let sortedExpenses = sortExpenses(expenses);
    let filteredExpenses = filterExpenses(sortedExpenses);

    emptyState.hidden = filteredExpenses.length !== 0;

    filteredExpenses.forEach((expense, index) => {
        let expenseHtml = `
            <td>${String(index + 1).padStart(2, "0")}</td>
            <td class="expense-title"></td>
            <td><span class="category-badge">${expense.category}</span></td>
            <td>${formatCurrency(expense.amount)}</td>
            <td>${expense.date}</td>
            <td>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;

        let Tr = document.createElement("tr");
        Tr.innerHTML = expenseHtml;
        Tr.querySelector(".expense-title").textContent = expense.title;

        expenseList.append(Tr);

        Tr.id = `expense-${expense.expenseId}`;
        // =====================================
        // 9.1 Delete Button Event
        // =====================================

        const dltBtn = Tr.querySelector(".delete-btn");

        dltBtn.addEventListener("click", () => {
            deleteExpense(expense.expenseId);
        });

        const editBtn = Tr.querySelector(".edit-btn");

        editBtn.addEventListener("click", () => {
            editExpense(expense.expenseId);
        });


    });



};


// =====================================
// 10. Adding an Expense
// =====================================

const addExpense = (expense) => {
    let currentDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    let selectedDate = expense.date;

    if (selectedDate > currentDate) {
        alert("Future expenses are not allowed.");
        return;
    }

    if (editingExpenseId === null) {


        if (
            expense.title !== "" &&
            expense.amount > 0 &&
            expense.date !== "" &&
            selectedDate <= currentDate
        ) {
            expenses.push(expense);

            localStorage.setItem("list", JSON.stringify(expenses));

            renderExpense();
            updatestats();
            document.getElementById(`expense-${expense.expenseId}`)?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
            expenseForm.reset();
        }

    }



    else {

        if (
            expense.title !== "" &&
            expense.amount > 0 &&
            expense.date !== "" &&
            selectedDate <= currentDate
        ) {
            let index = expenses.findIndex(
                exp => exp.expenseId === editingExpenseId
            );

            if (index === -1) return;

            expenses[index] = {
                ...expense,
                expenseId: editingExpenseId
            };

            localStorage.setItem("list", JSON.stringify(expenses));



            renderExpense();
            updatestats();

            document.getElementById(`expense-${editingExpenseId}`)?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            editingExpenseId = null;
            expenseForm.reset();

            formHeading.textContent = "Add Expense";
            addExpenseBtn.textContent = "Add Expense";
            cancelEditBtn.classList.add("hidden");

            document.querySelector('#main-panel').classList.remove('highlight');
        }
    }
};


// =====================================
// 11. Form Submission
// =====================================

expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let expense = {
        expenseId: Date.now(),
        amount: Number(expenseAmount.value),
        title: expenseTitle.value.trim(),
        category: expenseCategory.value,
        date: expenseDate.value
    };

    if (editingExpenseId !== null) {
        let avaliableBudget = budgetLeft;
        let oldExpense = expenses.find((exp) => exp.expenseId === editingExpenseId);

        if (expense.amount !== oldExpense.amount) {
            let dif = expense.amount - oldExpense.amount;
            if (dif > avaliableBudget) {
                alert('The Expense is invalid , As it is out of Budget');
                return;
            }
            else {
                addExpense(expense);
            }
        }
        else {
            addExpense(expense);
        }
    }

    else if (budgetLeft < Number(expenseAmount.value)) {
        alert('The Expense is invalid , As it is out of Budget');
        return;
    }


    else {
        addExpense(expense);
    }

});


cancelEditBtn.addEventListener('click', () => {
    expenseForm.reset();
    document.getElementById(`expense-${editingExpenseId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
    editingExpenseId = null;
    formHeading.textContent = "Add Expense";
    addExpenseBtn.textContent = "Add Expense";
    cancelEditBtn.classList.add("hidden");
    document.querySelector('#main-panel').classList.remove('highlight');
});

// =====================================
// 11.1 Search, Filter & Sort Event Listeners
// =====================================

// Category Filter
categoryFilter.addEventListener("change", () => {
    activeCategory = categoryFilter.value;
    renderExpense();
});

// Search Filter
searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim();
    renderExpense();
});

// Sorting
sortSelect.addEventListener("change", () => {
    sortOrder = sortSelect.value;
    renderExpense();
});

setBudgetBtn.addEventListener('click', () => {
    if (budgetInput.value !== '' && Number(budgetInput.value) > 0 && totalExpD <= Number(budgetInput.value)) {
        monthlyBudget = Number(budgetInput.value);
        localStorage.setItem("budget", JSON.stringify(monthlyBudget));
        updatestats();
        budgetInput.value = '';
    }
    else {
        alert('Enter a positive budget that is at least your total expenses.')
    }
});

expenseDate.addEventListener("click", () => {
    expenseDate.showPicker();
});

document.querySelector('.panel').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        setBudgetBtn.click();
        budgetInput.value = '';
    }
});


// =====================================
// 12. Initial Rendering
// =====================================

renderExpense();
updatestats();

// Day / night theme
const themeModeButton = document.getElementById("theme-toggle");
function setThemeMode(mode) {
    document.documentElement.dataset.theme = mode;
    themeModeButton.textContent = mode === "night" ? "\u2600" : "\u263e";
    themeModeButton.setAttribute("aria-label", mode === "night" ? "Switch to day mode" : "Switch to night mode");
    themeModeButton.title = themeModeButton.getAttribute("aria-label");
    
    localStorage.setItem("themeMode", mode);
}
setThemeMode(localStorage.getItem("themeMode") === "night" ? "night" : "day");
themeModeButton.addEventListener("click", () => setThemeMode(document.documentElement.dataset.theme === "night" ? "day" : "night"));