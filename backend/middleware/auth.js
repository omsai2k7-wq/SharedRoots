
/*
=========================================================
PROJECT: Community Resource Management Portal
FILE: backend/middleware/auth.js

PURPOSE:
This file contains authentication middleware.

It checks whether a user has logged in before allowing
them to access protected API routes.

IMPORTANT:
This project uses Express sessions for login management.
=========================================================
*/

// Middleware function to check whether the user is logged in.
function requireLogin(req, res, next) {

    /*
    req.session contains session information maintained
    by the Express session middleware in server.js.

    userId is stored in the session after successful login.
    */

    // Check whether a valid login session exists.
    if (!req.session || !req.session.userId) {

        // Send HTTP 401 when the user is not logged in.
        return res.status(401).json({
            success: false,
            message: "Please log in to access this resource."
        });
    }

    // The user is logged in.
    // Allow the request to continue to the next function.
    next();
}


// Export the middleware so other files can use it.
module.exports = {
    requireLogin
};
