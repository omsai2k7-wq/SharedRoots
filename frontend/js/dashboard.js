
// ============================================
// COMMUNITY RESOURCE PORTAL
// DASHBOARD JAVASCRIPT
// ============================================


// Store the logged-in member's information.
let currentUser = null;


// ============================================
// 1. DISPLAY DASHBOARD MESSAGES
// ============================================

function showDashboardMessage(message) {
    const messageBox = document.getElementById("dashboardMessage");

    if (messageBox) {
        messageBox.textContent = message;
    }
}


// ============================================
// 2. CHECK LOGIN
// ============================================

async function checkDashboardLogin() {

    try {
        const response = await fetch("/api/auth/me", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        const data = await response.json();

        currentUser = data.user;

        // Display the logged-in member's name.
        document.getElementById("welcomeMessage").textContent =
            "Welcome, " + currentUser.name + "!";

        return true;

    } catch (error) {
        showDashboardMessage("Unable to connect to the server.");
        return false;
    }
}


// ============================================
// 3. LOAD DASHBOARD STATISTICS
// ============================================

async function loadDashboardStatistics() {

    try {

        // Load resources, requests and problems together.
        const [resourceResponse, requestResponse, problemResponse] =
            await Promise.all([
                fetch("/api/resources", { credentials: "same-origin" }),
                fetch("/api/requests", { credentials: "same-origin" }),
                fetch("/api/problems", { credentials: "same-origin" })
            ]);

        const resourceData = await resourceResponse.json();
        const requestData = await requestResponse.json();
        const problemData = await problemResponse.json();

        if (
            !resourceResponse.ok ||
            !requestResponse.ok ||
            !problemResponse.ok
        ) {
            throw new Error("Unable to load dashboard statistics.");
        }

        const resources = resourceData.resources || [];
        const requests = requestData.requests || [];
        const problems = problemData.problems || [];

        // Count available resources.
        const availableResources = resources.filter(
            resource => resource.availability === "Available"
        );

        // Count requests sent or received by this member.
        const myRequests = requests.filter(
            request =>
                request.borrowerId === currentUser.id ||
                request.ownerId === currentUser.id
        );

        // Count pending requests.
        const pendingRequests = myRequests.filter(
            request => request.status === "Pending"
        );

        // Count reported problems.
        const myProblems = problems.filter(
            problem => problem.reporterId === currentUser.id
        );

        // Display the statistics.
        document.getElementById("totalResources").textContent =
            availableResources.length;

        document.getElementById("totalRequests").textContent =
            myRequests.length;

        document.getElementById("pendingRequests").textContent =
            pendingRequests.length;

        document.getElementById("totalProblems").textContent =
            myProblems.length;

        // Display recent activities.
        displayRecentActivities(myRequests, myProblems);

    } catch (error) {

        showDashboardMessage(
            "Dashboard statistics could not be loaded. " + error.message
        );
    }
}


// ============================================
// 4. DISPLAY RECENT ACTIVITIES
// ============================================

function displayRecentActivities(requests, problems) {

    const activityContainer =
        document.getElementById("recentActivities");

    activityContainer.replaceChildren();

    // Combine requests and problem reports.
    const activities = [
        ...requests.map(request => ({
            text: "Resource request: " + request.resourceName,
            date: request.createdAt
        })),

        ...problems.map(problem => ({
            text: "Problem reported: " + problem.title,
            date: problem.createdAt
        }))
    ];

    // Sort activities from newest to oldest.
    activities.sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    // Show only the five most recent activities.
    const recentActivities = activities.slice(0, 5);

    if (recentActivities.length === 0) {
        activityContainer.textContent = "No recent activities yet.";
        return;
    }

    recentActivities.forEach(activity => {

        const item = document.createElement("p");

        item.textContent =
            activity.text + " - " +
            new Date(activity.date).toLocaleDateString();

        activityContainer.appendChild(item);
    });
}


// ============================================
// 5. LOGOUT
// ============================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", async function () {

        try {

            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            window.location.href = "login.html";

        } catch (error) {

            showDashboardMessage("Unable to log out. Please try again.");
        }
    });
}


// ============================================
// 6. START DASHBOARD
// ============================================

async function initializeDashboard() {

    const loggedIn = await checkDashboardLogin();

    if (!loggedIn) {
        return;
    }

    await loadDashboardStatistics();
}

initializeDashboard();
