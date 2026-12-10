
const reportsList = document.getElementById("myReportsList");

async function loadMyReports() {
    try {
        const [userResponse, reportsResponse] = await Promise.all([
            fetch("/api/auth/me", { credentials: "same-origin" }),
            fetch("/api/problems", { credentials: "same-origin" })
        ]);

        if (!userResponse.ok || !reportsResponse.ok) {
            window.location.href = "login.html";
            return;
        }

        const userData = await userResponse.json();
        const reportsData = await reportsResponse.json();

        const myReports = (reportsData.problems || []).filter(
            report => report.reporterId === userData.user.id
        );

        reportsList.replaceChildren();

        if (myReports.length === 0) {
            reportsList.textContent = "You have not submitted any reports.";
            return;
        }

        myReports.forEach(report => {
            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = report.title;

            const description = document.createElement("p");
            description.textContent = report.description;

            const status = document.createElement("p");
            status.textContent = "Status: " + report.status;

            card.append(title, description, status);

            if (report.status !== "Resolved") {
                const button = document.createElement("button");
                button.textContent = "Mark Resolved";

                button.addEventListener("click", async () => {
                    await updateReport(report.id);
                });

                card.appendChild(button);
            }

            reportsList.appendChild(card);
        });

    } catch (error) {
        reportsList.textContent = "Unable to load your reports.";
    }
}

async function updateReport(id) {
    try {
        const response = await fetch(
            "/api/problems/" + encodeURIComponent(id) + "/status",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({ status: "Resolved" })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Update failed.");
        }

        alert("Report marked as resolved.");
        loadMyReports();

    } catch (error) {
        alert(error.message);
    }
}

loadMyReports();
