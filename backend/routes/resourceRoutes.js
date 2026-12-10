
const express = require("express");
const crypto = require("crypto");

const { readData, updateData } = require("../middleware/jsonStorage");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

// Name of the JSON file used to store resources.
const RESOURCE_FILE = "resources.json";

// Allowed resource categories.
// You can add more categories later.
const ALLOWED_CATEGORIES = [
    "Books",
    "Electronics",
    "Furniture",
    "Clothing",
    "Food",
    "Medical",
    "Sports",
    "Other"
];

// GET /api/resources
// Returns the resources shared by community members.
router.get("/", requireLogin, async (req, res, next) => {
    try {
        const resources = await readData(RESOURCE_FILE);

        // Get optional search and category filters.
        const search = String(req.query.search || "").trim().toLowerCase();
        const category = String(req.query.category || "").trim().toLowerCase();

        // Filter resources based on the search and category.
        const filteredResources = resources.filter(resource => {

            const matchesSearch =
                !search ||
                resource.name.toLowerCase().includes(search) ||
                resource.description.toLowerCase().includes(search);

            const matchesCategory =
                !category ||
                resource.category.toLowerCase() === category;

            return matchesSearch && matchesCategory;
        });

        return res.status(200).json({
            success: true,
            count: filteredResources.length,
            resources: filteredResources
        });

    } catch (error) {
        next(error);
    }
});


// GET /api/resources/:id
// Returns details of one resource.
router.get("/:id", requireLogin, async (req, res, next) => {
    try {
        const resources = await readData(RESOURCE_FILE);

        const resource = resources.find(
            item => item.id === req.params.id
        );

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found."
            });
        }

        return res.status(200).json({
            success: true,
            resource
        });

    } catch (error) {
        next(error);
    }
});


// POST /api/resources
// Allows a logged-in member to add a resource.
router.post("/", requireLogin, async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            location,
            availability,
            contact
        } = req.body;

        // Check required fields.
        if (
            !name ||
            !description ||
            !category ||
            !location ||
            !availability ||
            !contact
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        // Convert inputs to trimmed strings.
        const cleanName = String(name).trim();
        const cleanDescription = String(description).trim();
        const cleanCategory = String(category).trim();
        const cleanLocation = String(location).trim();
        const cleanAvailability = String(availability).trim();
        const cleanContact = String(contact).trim();

        // Validate field lengths.
        if (
            cleanName.length < 2 ||
            cleanName.length > 100 ||
            cleanDescription.length < 5 ||
            cleanDescription.length > 1000 ||
            cleanLocation.length > 200 ||
            cleanContact.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Please check the length of your input fields."
            });
        }

        // Check whether the selected category is allowed.
        const validCategory = ALLOWED_CATEGORIES.some(
            item => item.toLowerCase() === cleanCategory.toLowerCase()
        );

        if (!validCategory) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid resource category."
            });
        }

        // Only allow supported availability values.
        const validAvailability = [
            "Available",
            "Limited",
            "Unavailable"
        ];

        if (!validAvailability.includes(cleanAvailability)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid availability status."
            });
        }

        // Create the new resource record.
        const newResource = {
            id: crypto.randomUUID(),
            name: cleanName,
            description: cleanDescription,
            category: ALLOWED_CATEGORIES.find(
                item => item.toLowerCase() === cleanCategory.toLowerCase()
            ),
            location: cleanLocation,
            availability: cleanAvailability,
            contact: cleanContact,
            ownerId: req.session.userId,
            createdAt: new Date().toISOString()
        };

        // Add the resource to the JSON file.
        await updateData(RESOURCE_FILE, resources => {
            resources.push(newResource);
            return resources;
        });

        return res.status(201).json({
            success: true,
            message: "Resource added successfully.",
            resource: newResource
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
