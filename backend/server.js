
// =========================================================
// PROJECT: Community Resource Management Portal
// FILE: backend/server.js
//
// PURPOSE:
// 1. Starts the Express server.
// 2. Configures JSON request handling.
// 3. Configures user sessions.
// 4. Serves frontend files.
// 5. Connects all backend route modules.
// 6. Initializes JSON data files.
// =========================================================


// ---------------------------------------------------------
// 1. IMPORT REQUIRED PACKAGES
// ---------------------------------------------------------

const express = require("express");
const path = require("path");
const fs = require("fs");
const session = require("express-session");


// ---------------------------------------------------------
// 2. IMPORT ROUTE FILES
// ---------------------------------------------------------

// Handles registration, login and logout.
const authRoutes = require("./routes/authRoutes");

// Handles adding, viewing and managing resources.
const resourceRoutes = require("./routes/resourceRoutes");

// Handles requesting and managing resources.
const requestRoutes = require("./routes/requestRoutes");

// Handles creating and managing problem reports.
const problemRoutes = require("./routes/problemRoutes");


// ---------------------------------------------------------
// 3. CREATE EXPRESS APPLICATION
// ---------------------------------------------------------

const app = express();

const PORT = process.env.PORT || 3000;


// ---------------------------------------------------------
// 4. DEFINE PROJECT FOLDER PATHS
// ---------------------------------------------------------

const BACKEND_FOLDER = __dirname;

const FRONTEND_FOLDER = path.join(
    BACKEND_FOLDER,
    "..",
    "frontend"
);

const DATA_FOLDER = path.join(
    BACKEND_FOLDER,
    "data"
);


// ---------------------------------------------------------
// 5. INITIALIZE JSON DATA FILES
// ---------------------------------------------------------

const REQUIRED_DATA_FILES = [
    "users.json",
    "resources.json",
    "requests.json",
    "problems.json"
];

// Create the data folder if it does not exist.
if (!fs.existsSync(DATA_FOLDER)) {
    fs.mkdirSync(DATA_FOLDER, { recursive: true });
}

// Create missing JSON files with empty arrays.
REQUIRED_DATA_FILES.forEach((fileName) => {

    const filePath = path.join(DATA_FOLDER, fileName);

    if (!fs.existsSync(filePath)) {

        fs.writeFileSync(
            filePath,
            "[]",
            "utf8"
        );

        console.log("Created data file:", fileName);
    }
});


// ---------------------------------------------------------
// 6. CONFIGURE REQUEST BODY PARSING
// ---------------------------------------------------------

// Allows the server to receive JSON data from the frontend.
app.use(express.json({
    limit: "20kb"
}));

// Allows the server to receive form-encoded data.
app.use(express.urlencoded({
    extended: false,
    limit: "20kb"
}));


// ---------------------------------------------------------
// 7. CONFIGURE USER SESSION
// ---------------------------------------------------------

const SESSION_SECRET =
    process.env.SESSION_SECRET ||
    "community-portal-development-secret-change-before-deployment";

app.use(session({

    secret: SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 2 * 60 * 60 * 1000
    }
}));


// ---------------------------------------------------------
// 8. SERVE FRONTEND STATIC FILES
// ---------------------------------------------------------

app.use(express.static(FRONTEND_FOLDER));


// ---------------------------------------------------------
// 9. CONNECT AUTHENTICATION ROUTES
// ---------------------------------------------------------

// Registration: POST /api/auth/register
// Login:        POST /api/auth/login
// Logout:       POST /api/auth/logout
// Current user: GET  /api/auth/me

app.use("/api/auth", authRoutes);


// ---------------------------------------------------------
// 10. CONNECT RESOURCE ROUTES
// ---------------------------------------------------------

// GET  /api/resources
// GET  /api/resources/:id
// POST /api/resources

app.use("/api/resources", resourceRoutes);


// ---------------------------------------------------------
// 11. CONNECT RESOURCE REQUEST ROUTES
// ---------------------------------------------------------

// GET   /api/requests
// POST  /api/requests
// PATCH /api/requests/:id/status

app.use("/api/requests", requestRoutes);


// ---------------------------------------------------------
// 12. CONNECT PROBLEM REPORT ROUTES
// ---------------------------------------------------------

// GET   /api/problems
// POST  /api/problems
// PATCH /api/problems/:id/status

app.use("/api/problems", problemRoutes);


// ---------------------------------------------------------
// 13. HOME PAGE ROUTE
// ---------------------------------------------------------

app.get("/", (req, res) => {

    res.sendFile(
        path.join(FRONTEND_FOLDER, "index.html")
    );
});


// ---------------------------------------------------------
// 14. BACKEND HEALTH CHECK
// ---------------------------------------------------------

app.get("/api/health", (req, res) => {

    res.status(200).json({

        success: true,

        message: "Community Resource Portal backend is running."

    });
});


// ---------------------------------------------------------
// 15. HANDLE UNKNOWN API ROUTES
// ---------------------------------------------------------

app.use("/api", (req, res) => {

    res.status(404).json({

        success: false,

        message: "API endpoint not found."

    });
});


// ---------------------------------------------------------
// 16. GLOBAL ERROR HANDLER
// ---------------------------------------------------------

app.use((error, req, res, next) => {

    console.error("Server error:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({

        success: false,

        message: "An internal server error occurred."

    });
});


// ---------------------------------------------------------
// 17. START THE SERVER
// ---------------------------------------------------------

app.listen(PORT, () => {

    console.log("------------------------------------------");

    console.log("Community Resource Portal is running!");

    console.log("Server URL: http://localhost:" + PORT);

    console.log(
        "API Health: http://localhost:" + PORT + "/api/health"
    );

    console.log("------------------------------------------");

});
