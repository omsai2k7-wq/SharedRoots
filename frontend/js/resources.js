
// ============================================
// COMMUNITY RESOURCE PORTAL
// RESOURCES PAGE JAVASCRIPT
// ============================================

const resourcesList = document.getElementById("resourcesList");
const resourceMessage = document.getElementById("resourceMessage");

let currentUserId = null;


// ============================================
// 1. DISPLAY MESSAGES
// ============================================

function showResourceMessage(message, type = "success") {
    resourceMessage.textContent = message;
    resourceMessage.className = "auth-message " + type;
}


// ============================================
// 2. CHECK LOGIN
// ============================================

async function checkResourceLogin() {
    try {
        const response = await fetch("/api/auth/me", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        const data = await response.json();
        currentUserId = data.user.id;

        return true;

    } catch (error) {
        showResourceMessage("Unable to connect to the server.", "error");
        return false;
    }
}


// ============================================
// 3. CREATE A RESOURCE CARD
// ============================================

function createResourceCard(resource) {

    const card = document.createElement("div");
    card.className = "card resource-card";

    const heading = document.createElement("h3");
    heading.textContent = resource.name;
    card.appendChild(heading);

    const description = document.createElement("p");
    description.textContent = resource.description;
    card.appendChild(description);

    const category = document.createElement("p");
    category.textContent = "Category: " + resource.category;
    card.appendChild(category);

    const location = document.createElement("p");
    location.textContent = "Location: " + resource.location;
    card.appendChild(location);

    const availability = document.createElement("p");
    availability.textContent = "Availability: " + resource.availability;
    card.appendChild(availability);

    const contact = document.createElement("p");
    contact.textContent = "Contact: " + resource.contact;
    card.appendChild(contact);


    // ========================================
    // 4. REQUEST RESOURCE BUTTON
    // ========================================

    // Do not allow members to request their own resources.
    // Do not allow requests for unavailable resources.

    if (
        resource.ownerId !== currentUserId &&
        resource.availability !== "Unavailable"
    ) {

        const requestButton = document.createElement("button");

        requestButton.textContent = "Request Resource";

        requestButton.addEventListener("click", function () {
            sendResourceRequest(resource.id, requestButton);
        });

        card.appendChild(requestButton);
    }

    return card;
}


// ============================================
// 5. LOAD RESOURCES
// ============================================

async function loadResources() {

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    const search = searchInput.value.trim();
    const category = categoryFilter.value;

    const params = new URLSearchParams();

    if (search) {
        params.append("search", search);
    }

    if (category) {
        params.append("category", category);
    }

    try {

        resourcesList.textContent = "Loading resources...";

        const response = await fetch(
            "/api/resources?" + params.toString(),
            {
                credentials: "same-origin"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load resources.");
        }

        resourcesList.replaceChildren();

        if (data.resources.length === 0) {
            resourcesList.textContent = "No resources found.";
            return;
        }

        data.resources.forEach(resource => {
            resourcesList.appendChild(createResourceCard(resource));
        });

    } catch (error) {
        resourcesList.textContent = "Unable to display resources.";
        showResourceMessage(error.message, "error");
    }
}


// ============================================
// 6. SEND A RESOURCE REQUEST
// ============================================

async function sendResourceRequest(resourceId, button) {

    // Prevent repeated clicks while the request is processing.
    button.disabled = true;
    button.textContent = "Sending...";

    try {

        const response = await fetch("/api/requests", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify({
                resourceId: resourceId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to send request.");
        }

        showResourceMessage(
            "Your resource request has been sent successfully!",
            "success"
        );

        button.textContent = "Request Sent";

    } catch (error) {

        showResourceMessage(error.message, "error");

        button.disabled = false;
        button.textContent = "Request Resource";
    }
}


// ============================================
// 7. SEARCH AND FILTER EVENTS
// ============================================

document.getElementById("searchButton").addEventListener("click", loadResources);

document.getElementById("categoryFilter").addEventListener("change", loadResources);

document.getElementById("searchInput").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        loadResources();
    }
});

document.getElementById("clearSearchButton").addEventListener("click", function () {
    document.getElementById("searchInput").value = "";
    document.getElementById("categoryFilter").value = "";
    loadResources();
});


// ============================================
// 8. START THE PAGE
// ============================================

async function initializeResourcesPage() {

    const loggedIn = await checkResourceLogin();

    if (!loggedIn) {
        return;
    }

    await loadResources();
}

initializeResourcesPage();
