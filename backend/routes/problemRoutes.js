
// ============================================
// COMMUNITY RESOURCE PORTAL
// PROBLEM REPORT ROUTES
// ============================================

const express = require("express");
const crypto = require("crypto");

const router = express.Router();

// Import JSON storage functions.
const {
    readData,
    updateData
} = require("../middleware/jsonStorage");

// Import login protection middleware.
const {
    requireLogin
} = require("../middleware/auth");


// ============================================
// 1. GET ALL PROBLEM REPORTS
// ============================================

router.get("/", requireLogin, async (req, res) => {

    try {

        const problems = await readData("problems.json");

        // Return reports without exposing unrelated private information.
        const safeProblems = problems.map(problem => ({
            id: problem.id,
            title: problem.title,
            description: problem.description,
            category: problem.category,
            location: problem.location,
            status: problem.status,
            reporterId: problem.reporterId,
            createdAt: problem.createdAt
        }));

        res.status(200).json({
            success: true,
            count: safeProblems.length,
            problems: safeProblems
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to retrieve problem reports."
        });
    }
});


// ============================================
// 2. CREATE A NEW PROBLEM REPORT
// ============================================

router.post("/", requireLogin, async (req, res) => {

    try {

        const {
            title,
            description,
            category,
            location
        } = req.body;

        // Check required fields.
        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            typeof location !== "string" ||
            !title.trim() ||
            !description.trim() ||
            !category.trim() ||
            !location.trim()
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        // Validate field lengths.
        if (
            title.trim().length > 100 ||
            description.trim().length > 2000 ||
            location.trim().length > 200
        ) {

            return res.status(400).json({
                success: false,
                message: "One or more fields exceed the allowed length."
            });
        }

        // Only allow the listed categories.
        const allowedCategories = [
            "Water Supply",
            "Electricity",
            "Roads",
            "Sanitation",
            "Public Property",
            "Safety",
            "Other"
        ];

        if (!allowedCategories.includes(category)) {

            return res.status(400).json({
                success: false,
                message: "Please select a valid problem category."
            });
        }

        // Create the report.
        const newProblem = {
            id: crypto.randomUUID(),
            title: title.trim(),
            description: description.trim(),
            category: category,
            location: location.trim(),

            // Every new report starts as Pending.
            status: "Pending",

            // Store the ID of the member who reported it.
            reporterId: req.session.userId,

            createdAt: new Date().toISOString()
        };

        // Save the report in problems.json.
        await updateData("problems.json", problems => {
            problems.push(newProblem);
            return problems;
        });

        res.status(201).json({
            success: true,
            message: "Problem reported successfully.",
            problem: newProblem
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to save the problem report."
        });
    }
});


// ============================================
// 3. UPDATE YOUR OWN REPORT STATUS
// ============================================

router.patch("/:id/status", requireLogin, async (req, res) => {

    try {

        const { status } = req.body;

        // Members can close or reopen their own reports.
        const allowedStatuses = ["Resolved", "Pending"];

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Invalid report status."
            });
        }

        let updatedProblem = null;
        let permissionDenied = false;

        await updateData("problems.json", problems => {

            const problem = problems.find(
                item => item.id === req.params.id
            );

            if (!problem) {
                return problems;
            }

            // Only the original reporter can update their report.
            if (problem.reporterId !== req.session.userId) {
                permissionDenied = true;
                return problems;
            }

            problem.status = status;
            problem.updatedAt = new Date().toISOString();

            updatedProblem = {
                id: problem.id,
                title: problem.title,
                status: problem.status,
                updatedAt: problem.updatedAt
            };

            return problems;
        });

        if (!updatedProblem) {

            return res.status(permissionDenied ? 403 : 404).json({
                success: false,
                message: permissionDenied
                    ? "You cannot update another member's report."
                    : "Problem report not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Problem report updated successfully.",
            problem: updatedProblem
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to update the problem report."
        });
    }
});


module.exports = router;
