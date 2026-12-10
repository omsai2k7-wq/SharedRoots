
/*
    add-resource.js

    Handles resource submission:
    1. Checks whether the user is logged in.
    2. Validates the resource form.
    3. Sends resource details to the backend.
    4. Displays success or error messages.
*/

document.addEventListener("DOMContentLoaded", async function () {

    // Get the form and its HTML elements.
    const addResourceForm = document.getElementById("addResourceForm");
    const submitButton = document.getElementById("addResourceButton");
    const messageBox = document.getElementById("resourceFormMessage");

    const nameInput = document.getElementById("name");
    const descriptionInput = document.getElementById("description");
    const categoryInput = document.getElementById("category");
    const locationInput = document.getElementById("location");
    const availabilityInput = document.getElementById("availability");
    const contactInput = document.getElementById("contact");


    // Display messages to the user.
    function showMessage(message, type = "error") {

        messageBox.textContent = message;
        messageBox.className = "auth-message " + type;
    }


    // Check whether the user is logged in.
    async function checkLogin() {

        const response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "same-origin"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {

            window.location.replace("login.html");
            return false;
        }

        return true;
    }


    // Check login before allowing resource submission.
    try {

        const loggedIn = await checkLogin();

        if (!loggedIn) {
            return;
        }

    } catch (error) {

        console.error("Login verification error:", error);

        showMessage(
            "Unable to connect to the server. Please try again."
        );

        return;
    }


    // Handle resource form submission.
    addResourceForm.addEventListener("submit", async function (event) {

        // Prevent the browser from reloading the page.
        event.preventDefault();

        // Read and clean the entered information.
        const resourceData = {
            name: nameInput.value.trim(),
            description: descriptionInput.value.trim(),
            category: categoryInput.value,
            location: locationInput.value.trim(),
            availability: availabilityInput.value,
            contact: contactInput.value.trim()
        };


        // Basic frontend validation.
        if (
            !resourceData.name ||
            !resourceData.description ||
            !resourceData.category ||
            !resourceData.location ||
            !resourceData.availability ||
            !resourceData.contact
        ) {

            showMessage("Please complete all the required fields.");
            return;
        }


        // Check resource name length.
        if (
            resourceData.name.length < 2 ||
            resourceData.name.length > 100
        ) {

            showMessage("Resource name must contain 2 to 100 characters.");
            return;
        }


        // Check description length.
        if (
            resourceData.description.length < 5 ||
            resourceData.description.length > 1000
        ) {

            showMessage("Description must contain 5 to 1000 characters.");
            return;
        }


        // Prevent repeated submissions.
        submitButton.disabled = true;
        submitButton.textContent = "Adding Resource...";


        try {

            // Send resource information to the backend.
            const response = await fetch("/api/resources", {

                method: "POST",

                // Tell the backend that we are sending JSON.
                headers: {
                    "Content-Type": "application/json"
                },

                // Include the user's login session.
                credentials: "same-origin",

                // Convert JavaScript data into JSON text.
                body: JSON.stringify(resourceData)
            });


            // Read the backend response.
            const result = await response.json();


            // Handle unsuccessful submission.
            if (!response.ok || !result.success) {

                if (response.status === 401) {
                    window.location.replace("login.html");
                    return;
                }

                showMessage(
                    result.message || "Unable to add the resource."
                );

                return;
            }


            // Show successful submission message.
            showMessage(
                "Resource added successfully! Redirecting to resources...",
                "success"
            );


            // Clear the form.
            addResourceForm.reset();


            // Redirect to the resources page after a short delay.
            setTimeout(function () {

                window.location.href = "resources.html";

            }, 1500);


        } catch (error) {

            // Handle network or server errors.
            console.error("Add resource error:", error);

            showMessage(
                "Could not connect to the server. Please try again."
            );

        } finally {

            // Restore the submit button.
            submitButton.disabled = false;
            submitButton.textContent = "Add Resource";
        }

    });

});
