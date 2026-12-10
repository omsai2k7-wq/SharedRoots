
const form = document.getElementById("problemForm");
const message = document.getElementById("problemMessage");
const submitButton = document.getElementById("submitProblemButton");

// Check login before allowing report submission.
async function checkLogin() {
    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        return true;
    } catch (error) {
        message.textContent = "Server connection failed.";
        return false;
    }
}

// Submit a new problem report.
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const problem = {
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value.trim(),
        category: document.getElementById("category").value,
        location: document.getElementById("location").value.trim()
    };

    try {
        const response = await fetch("/api/problems", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(problem)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to submit report.");
        }

        message.textContent = "Problem reported successfully!";
        message.className = "auth-message success";

        form.reset();

    } catch (error) {
        message.textContent = error.message;
        message.className = "auth-message error";

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Problem Report";
    }
});

checkLogin();
