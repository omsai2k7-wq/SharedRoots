
/*
=========================================================
PROJECT: Community Resource Management Portal
FILE: frontend/js/auth.js

PURPOSE:
This file connects the login and registration forms
to the Express backend using the Fetch API.

FUNCTIONALITIES:
1. User registration
2. Password confirmation
3. User login
4. Displaying error and success messages
5. Redirecting users to the dashboard
6. User logout
=========================================================
*/


// -------------------------------------------------------
// 1. HELPER FUNCTION TO DISPLAY MESSAGES
// -------------------------------------------------------

function showAuthMessage(message, type = "error") {

    // Find the message element on the current page.
    const messageElement = document.getElementById("authMessage");

    // Check whether the element exists.
    if (!messageElement) {
        return;
    }

    // Display the message safely as text.
    messageElement.textContent = message;

    // Apply a class based on the message type.
    messageElement.className = "auth-message " + type;
}


// -------------------------------------------------------
// 2. HELPER FUNCTION TO DISABLE BUTTONS
// -------------------------------------------------------

function setButtonLoading(button, isLoading, loadingText, normalText) {

    // Do nothing if the button does not exist.
    if (!button) {
        return;
    }

    // Prevent repeated form submissions.
    button.disabled = isLoading;

    // Change button text while processing.
    button.textContent = isLoading ? loadingText : normalText;
}


// -------------------------------------------------------
// 3. REGISTRATION FORM FUNCTIONALITY
// -------------------------------------------------------

// Find the registration form.
const registerForm = document.getElementById("registerForm");

// Run this code only if the registration form exists.
if (registerForm) {

    // Listen for form submission.
    registerForm.addEventListener("submit", async function (event) {

        // Prevent the browser from refreshing the page.
        event.preventDefault();

        // Collect registration information.
        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const phone = document.getElementById("phone").value.trim();

        const address = document.getElementById("address").value.trim();

        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        // Find the registration button.
        const registerButton =
            document.getElementById("registerButton");


        // Check whether the passwords match.
        if (password !== confirmPassword) {

            showAuthMessage("Passwords do not match.");

            return;
        }


        // Check password length before contacting the backend.
        if (password.length < 8 || password.length > 72) {

            showAuthMessage(
                "Password must contain between 8 and 72 characters."
            );

            return;
        }


        // Display a loading message.
        showAuthMessage("Creating your account...", "info");

        // Disable the button during registration.
        setButtonLoading(
            registerButton,
            true,
            "Creating Account...",
            "Create Account"
        );


        try {

            // Send registration details to the backend.
            const response = await fetch("/api/auth/register", {

                // POST sends new information to the server.
                method: "POST",

                // Tell the backend that we are sending JSON.
                headers: {
                    "Content-Type": "application/json"
                },

                // Include the browser session cookie.
                credentials: "same-origin",

                // Convert JavaScript information into JSON.
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    address,
                    password
                })
            });


            // Convert the server response into JavaScript data.
            const result = await response.json();


            // Check whether registration was successful.
            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Registration failed."
                );
            }


            // Display success message.
            showAuthMessage(
                "Registration successful! Opening your dashboard...",
                "success"
            );


            // Redirect the newly registered user.
            window.location.href = "dashboard.html";


        } catch (error) {

            // Display the error received from the backend.
            showAuthMessage(error.message);

        } finally {

            // Re-enable the registration button.
            setButtonLoading(
                registerButton,
                false,
                "Creating Account...",
                "Create Account"
            );
        }

    });
}


// -------------------------------------------------------
// 4. LOGIN FORM FUNCTIONALITY
// -------------------------------------------------------

// Find the login form.
const loginForm = document.getElementById("loginForm");

// Run this code only if the login form exists.
if (loginForm) {

    // Listen for login form submission.
    loginForm.addEventListener("submit", async function (event) {

        // Prevent the browser from refreshing the page.
        event.preventDefault();

        // Collect login information.
        const email = document.getElementById("email").value.trim();

        const password = document.getElementById("password").value;

        // Find the login button.
        const loginButton =
            document.getElementById("loginButton");


        // Check that both fields contain information.
        if (!email || !password) {

            showAuthMessage("Please enter your email and password.");

            return;
        }


        // Display login progress.
        showAuthMessage("Logging in...", "info");

        // Disable the login button while processing.
        setButtonLoading(
            loginButton,
            true,
            "Logging In...",
            "Login"
        );


        try {

            // Send login information to the backend.
            const response = await fetch("/api/auth/login", {

                // POST sends login details to the server.
                method: "POST",

                // Specify JSON request format.
                headers: {
                    "Content-Type": "application/json"
                },

                // Include the browser session cookie.
                credentials: "same-origin",

                // Convert login information into JSON.
                body: JSON.stringify({
                    email,
                    password
                })
            });


            // Read the backend response.
            const result = await response.json();


            // Check whether login was successful.
            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Login failed."
                );
            }


            // Display successful login message.
            showAuthMessage(
                "Login successful! Opening your dashboard...",
                "success"
            );


            // Open the dashboard.
            window.location.href = "dashboard.html";


        } catch (error) {

            // Display login error.
            showAuthMessage(error.message);

        } finally {

            // Re-enable the login button.
            setButtonLoading(
                loginButton,
                false,
                "Logging In...",
                "Login"
            );
        }

    });
}


// -------------------------------------------------------
// 5. LOGOUT FUNCTIONALITY
// -------------------------------------------------------

// Find the logout button if it exists.
const logoutButton = document.getElementById("logoutButton");

// Add logout functionality only when the button exists.
if (logoutButton) {

    logoutButton.addEventListener("click", async function () {

        // Prevent repeated logout requests.
        logoutButton.disabled = true;

        try {

            // Ask the backend to destroy the session.
            const response = await fetch("/api/auth/logout", {

                method: "POST",

                credentials: "same-origin"
            });


            const result = await response.json();


            // Check whether logout was successful.
            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Logout failed."
                );
            }


            // Return to the login page.
            window.location.href = "login.html";


        } catch (error) {

            // Show an error if logout fails.
            alert(error.message);

            logoutButton.disabled = false;
        }

    });
}
