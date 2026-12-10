
/*
    requestRoutes.js

    Handles resource requests between community members.

    Features:
    1. Request a resource.
    2. View sent requests.
    3. View received requests.
    4. Approve or reject requests.
    5. Mark approved resources as returned.
*/

const express = require("express");
const crypto = require("crypto");

const {
    readData,
    updateData
} = require("../middleware/jsonStorage");

const { requireLogin } = require("../middleware/auth");

const router = express.Router();

const REQUEST_FILE = "requests.json";
const RESOURCE_FILE = "resources.json";


// GET /api/requests
// Shows requests sent and received by the logged-in member.
router.get("/", requireLogin, async (req, res, next) => {

    try {

        const requests = await readData(REQUEST_FILE);

        const userRequests = requests.filter(request => {

            return (
                request.borrowerId === req.session.userId ||
                request.ownerId === req.session.userId
            );

        });

        return res.status(200).json({
            success: true,
            count: userRequests.length,
            requests: userRequests
        });

    } catch (error) {
        next(error);
    }

});


// POST /api/requests
// Allows a member to request another member's resource.
router.post("/", requireLogin, async (req, res, next) => {

    try {

        const resourceId = String(req.body.resourceId || "").trim();

        if (!resourceId) {

            return res.status(400).json({
                success: false,
                message: "Resource ID is required."
            });

        }

        // Find the selected resource.
        const resources = await readData(RESOURCE_FILE);

        const resource = resources.find(
            item => item.id === resourceId
        );

        if (!resource) {

            return res.status(404).json({
                success: false,
                message: "Resource not found."
            });

        }

        // A member cannot request their own resource.
        if (resource.ownerId === req.session.userId) {

            return res.status(403).json({
                success: false,
                message: "You cannot request your own resource."
            });

        }

        // Do not allow requests for unavailable resources.
        if (resource.availability === "Unavailable") {

            return res.status(400).json({
                success: false,
                message: "This resource is currently unavailable."
            });

        }

        const requests = await readData(REQUEST_FILE);

        // Prevent duplicate active requests.
        const existingRequest = requests.find(request => {

            return (
                request.resourceId === resourceId &&
                request.borrowerId === req.session.userId &&
                ["Pending", "Approved"].includes(request.status)
            );

        });

        if (existingRequest) {

            return res.status(409).json({
                success: false,
                message: "You already have an active request for this resource."
            });

        }

        // Create a new request.
        const newRequest = {

            id: crypto.randomUUID(),

            resourceId: resource.id,
            resourceName: resource.name,

            borrowerId: req.session.userId,
            ownerId: resource.ownerId,

            status: "Pending",

            requestedAt: new Date().toISOString(),

            updatedAt: new Date().toISOString()

        };

        // Save the request in requests.json.
        await updateData(REQUEST_FILE, allRequests => {

            allRequests.push(newRequest);

            return allRequests;

        });

        return res.status(201).json({

            success: true,

            message: "Resource request submitted successfully.",

            request: newRequest

        });

    } catch (error) {
        next(error);
    }

});


// PATCH /api/requests/:id/status
// Allows the owner to approve/reject.
// Allows the borrower to mark an approved resource as returned.
router.patch("/:id/status", requireLogin, async (req, res, next) => {

    try {

        const requestId = req.params.id;

        const newStatus = String(req.body.status || "").trim();

        const allowedStatuses = [
            "Approved",
            "Rejected",
            "Returned"
        ];

        if (!allowedStatuses.includes(newStatus)) {

            return res.status(400).json({
                success: false,
                message: "Invalid request status."
            });

        }

        const requests = await readData(REQUEST_FILE);

        const existingRequest = requests.find(
            request => request.id === requestId
        );

        if (!existingRequest) {

            return res.status(404).json({
                success: false,
                message: "Request not found."
            });

        }

        const userId = req.session.userId;

        // Only the resource owner can approve or reject.
        if (["Approved", "Rejected"].includes(newStatus)) {

            if (existingRequest.ownerId !== userId) {

                return res.status(403).json({
                    success: false,
                    message: "Only the resource owner can approve or reject this request."
                });

            }

            if (existingRequest.status !== "Pending") {

                return res.status(400).json({
                    success: false,
                    message: "Only pending requests can be approved or rejected."
                });

            }

        }

        // Only the borrower can mark an approved request as returned.
        if (newStatus === "Returned") {

            if (existingRequest.borrowerId !== userId) {

                return res.status(403).json({
                    success: false,
                    message: "Only the borrower can mark this resource as returned."
                });

            }

            if (existingRequest.status !== "Approved") {

                return res.status(400).json({
                    success: false,
                    message: "Only approved requests can be marked as returned."
                });

            }

        }

        // Update the request status in JSON storage.
        await updateData(REQUEST_FILE, allRequests => {

            const request = allRequests.find(
                item => item.id === requestId
            );

            if (!request) {
                return allRequests;
            }

            request.status = newStatus;
            request.updatedAt = new Date().toISOString();

            return allRequests;

        });

        return res.status(200).json({

            success: true,

            message: "Request status updated successfully.",

            request: {
                id: existingRequest.id,
                resourceId: existingRequest.resourceId,
                resourceName: existingRequest.resourceName,
                status: newStatus,
                updatedAt: new Date().toISOString()
            }

        });

    } catch (error) {
        next(error);
    }

});


module.exports = router;

