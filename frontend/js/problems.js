
const problemsList = document.getElementById("problemsList");
const searchInput = document.getElementById("problemSearch");

let allProblems = [];

async function loadProblems() {
    try {
        const response = await fetch("/api/problems", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            if (response.status === 401) {
                window.location.href = "login.html";
                return;
            }
            throw new Error("Unable to load problems.");
        }

        const data = await response.json();
        allProblems = data.problems || [];
        displayProblems(allProblems);

    } catch (error) {
        problemsList.textContent = error.message;
    }
}

function displayProblems(problems) {
    problemsList.replaceChildren();

    if (problems.length === 0) {
        problemsList.textContent = "No problem reports found.";
        return;
    }

    problems.forEach(problem => {
        const card = document.createElement("div");
        card.className = "card";

        const title = document.createElement("h3");
        title.textContent = problem.title;

        const description = document.createElement("p");
        description.textContent = problem.description;

        const category = document.createElement("p");
        category.textContent = "Category: " + problem.category;

        const location = document.createElement("p");
        location.textContent = "Location: " + problem.location;

        const status = document.createElement("p");
        status.textContent = "Status: " + problem.status;

        card.append(title, description, category, location, status);
        problemsList.appendChild(card);
    });
}

searchInput.addEventListener("input", function () {
    const term = searchInput.value.toLowerCase();

    const filtered = allProblems.filter(problem =>
        problem.title.toLowerCase().includes(term) ||
        problem.category.toLowerCase().includes(term) ||
        problem.location.toLowerCase().includes(term)
    );

    displayProblems(filtered);
});

loadProblems();
