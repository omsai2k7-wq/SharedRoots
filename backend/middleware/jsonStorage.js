
/*
=========================================================
PROJECT: Community Resource Management Portal
FILE: backend/middleware/jsonStorage.js

PURPOSE:
This file manages JSON file storage.

It provides functions to:
1. Read information from JSON files.
2. Write information into JSON files.
3. Update information safely.

All application data is stored inside backend/data.
No database is used.
=========================================================
*/

const fs = require("fs").promises;
const path = require("path");

// Location of the folder containing JSON data files.
const DATA_FOLDER = path.join(__dirname, "..", "data");

// Only these JSON files are allowed to be accessed.
const ALLOWED_FILES = [
    "users.json",
    "resources.json",
    "requests.json",
    "problems.json"
];

// Store ongoing file operations to avoid overlapping writes.
const fileQueues = new Map();


// Check whether the requested file is allowed.
function getFilePath(fileName) {

    if (!ALLOWED_FILES.includes(fileName)) {
        throw new Error("Access to this data file is not allowed.");
    }

    return path.join(DATA_FOLDER, fileName);
}


// Read JSON information directly from a file.
async function readFileDirectly(fileName) {

    const filePath = getFilePath(fileName);

    try {
        const content = await fs.readFile(filePath, "utf8");
        const data = JSON.parse(content);

        if (!Array.isArray(data)) {
            throw new Error(fileName + " must contain a JSON array.");
        }

        return data;

    } catch (error) {

        if (error.code === "ENOENT") {
            return [];
        }

        throw error;
    }
}


// Write information directly into a JSON file.
async function writeFileDirectly(fileName, data) {

    const filePath = getFilePath(fileName);

    if (!Array.isArray(data)) {
        throw new Error("Only JSON arrays can be saved.");
    }

    // Create a temporary file before replacing the original.
    const temporaryPath = filePath + ".tmp";

    await fs.writeFile(
        temporaryPath,
        JSON.stringify(data, null, 2),
        "utf8"
    );

    // Rename the temporary file after writing succeeds.
    await fs.rename(temporaryPath, filePath);
}


// Run file operations one after another.
function runWithFileLock(fileName, operation) {

    const previousOperation =
        fileQueues.get(fileName) || Promise.resolve();

    const currentOperation = previousOperation
        .catch(() => {})
        .then(operation);

    fileQueues.set(fileName, currentOperation);

    return currentOperation.finally(() => {

        if (fileQueues.get(fileName) === currentOperation) {
            fileQueues.delete(fileName);
        }
    });
}


// Public function to read a JSON file.
function readData(fileName) {

    return runWithFileLock(fileName, () => {
        return readFileDirectly(fileName);
    });
}


// Public function to write a JSON file.
function writeData(fileName, data) {

    return runWithFileLock(fileName, () => {
        return writeFileDirectly(fileName, data);
    });
}


// Public function to safely update a JSON file.
function updateData(fileName, updateFunction) {

    return runWithFileLock(fileName, async () => {

        const existingData = await readFileDirectly(fileName);

        const updatedData = await updateFunction(existingData);

        await writeFileDirectly(fileName, updatedData);

        return updatedData;
    });
}


// Make these functions available to other backend files.
module.exports = {
    readData,
    writeData,
    updateData
};
