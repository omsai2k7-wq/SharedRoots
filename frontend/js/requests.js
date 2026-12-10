
// ============================================
// COMMUNITY RESOURCE PORTAL
// REQUESTS MANAGEMENT JAVASCRIPT
// ============================================

// Stores the currently logged-in member's ID.
let currentUserId = null;


// ============================================
// 1. DISPLAY SUCCESS AND ERROR MESSAGES
// ============================================

function showRequestMessage(message, type = "success") {
    const messageBox = document.getElementById("requestMessage");

    messageBox.textContent = message;

    // Add a class based on whether the message is successful or an error.
    messageBox.className = "auth-message " + type;
}


// ============================================
// 2. CHECK WHETHER THE MEMBER IS LOGGED IN
// ============================================

async function checkLogin() {
    try {
        const response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        const data = await response.json();

        // Save the logged-in member's ID.
        currentUserId = data.user.id;

        return true;

    } catch (error) {
        showRequestMessage(
            "Unable to connect to the server. Please try again.",
            "error"
        );

        return false;
    }
}


// ============================================
// 3. CREATE A REQUEST CARD
// ============================================

function createRequestCard(request, requestType) {

    // Create the main card.
    const card = document.createElement("div");
    card.className = "card request-card";

    // Resource name.
    const heading = document.createElement("h3");
    heading.textContent = request.resourceName || "Resource";
    card.appendChild(heading);

    // Request status.
    const status = document.createElement("p");
    status.textContent = "Status: " + request.status;
    card.appendChild(status);

    // Request date.
    const date = document.createElement("p");

    if (request.createdAt) {
        date.textContent =
            "Requested on: " +
            new Date(request.createdAt).toLocaleDateString();
    } else {
        date.textContent = "Request date unavailable";
    }

    card.appendChild(date);

    // Create an action button area.
    const actions = document.createElement("div");
    actions.className = "request-actions";


    // ========================================
    // 4. OWNER ACTIONS: APPROVE OR REJECT
    // ========================================

    if (
        requestType === "received" &&
        request.status === "Pending"
    ) {

        const approveButton = document.createElement("button");
        approveButton.textContent = "Approve";

        approveButton.addEventListener("click", function () {
            updateRequestStatus(request.id, "Approved");
        });

        actions.appendChild(approveButton);


        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject";
        rejectButton.className = "reject-button";

        rejectButton.addEventListener("click", function () {
            updateRequestStatus(request.id, "Rejected");
        });

        actions.appendChild(rejectButton);
    }


    // ========================================
    // 5. BORROWER ACTION: MARK AS RETURNED
    // ========================================

    if (
        requestType === "sent" &&
        request.status === "Approved"
    ) {

        const returnedButton = document.createElement("button");

        returnedButton.textContent = "Mark as Returned";

        returnedButton.addEventListener("click", function () {
            updateRequestStatus(request.id, "Returned");
        });

        actions.appendChild(returnedButton);
    }


    card.appendChild(actions);

    return card;
}


// ============================================
// 6. LOAD REQUESTS FROM THE BACKEND
// ============================================

async function loadRequests() {

    const sentList = document.getElementById("sentRequestsList");
    const receivedList = document.getElementById("receivedRequestsList");

    try {

        const response = await fetch("/api/requests", {
            method: "GET",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load requests.");
        }

        // Clear previous content.
        sentList.replaceChildren();
        receivedList.replaceChildren();

        // Separate sent and received requests.
        const sentRequests = data.requests.filter(
            request => request.borrowerId === currentUserId
        );

        const receivedRequests = data.requests.filter(
            request => request.ownerId === currentUserId
        );


        // ====================================
        // DISPLAY SENT REQUESTS
        // ====================================

        if (sentRequests.length === 0) {

            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "You have not sent any requests yet.";

            sentList.appendChild(emptyMessage);

        } else {

            sentRequests.forEach(request => {
                sentList.appendChild(
                    createRequestCard(request, "sent")
                );
            });
        }


        // ====================================
        // DISPLAY RECEIVED REQUESTS
        // ====================================

        if (receivedRequests.length === 0) {

            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "You have not received any requests yet.";

            receivedList.appendChild(emptyMessage);

        } else {

            receivedRequests.forEach(request => {
                receivedList.appendChild(
                    createRequestCard(request, "received")
                );
            });
        }

    } catch (error) {

        showRequestMessage(error.message, "error");

        sentList.textContent = "Could not load sent requests.";
        receivedList.textContent = "Could not load received requests.";
    }
}


// ============================================
// 7. UPDATE REQUEST STATUS
// ============================================

async function updateRequestStatus(requestId, newStatus) {

    try {

        const response = await fetch(
            "/api/requests/" + encodeURIComponent(requestId) + "/status",
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "same-origin",

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update request.");
        }

        showRequestMessage(
            "Request status updated to " + newStatus + ".",
            "success"
        );

        // Refresh both lists after updating the request.
        await loadRequests();

    } catch (error) {

        showRequestMessage(error.message, "error");
    }
}


// ============================================
// 8. START THE REQUESTS PAGE
// ============================================

async function initializeRequestsPage() {

    const loggedIn = await checkLogin();

    // Do not load requests if the member is not logged in.
    if (!loggedIn) {
        return;
    }

    await loadRequests();
}


// Run the page initialization.
initializeRequestsPage();
