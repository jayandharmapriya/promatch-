let allProjects = [];

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}

function escapeHTML(text) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(text).replace(/[&<>"']/g, char => entities[char]);
}

function renderProjects() {
    const projectList = document.getElementById("projectList");
    if (!projectList) return;

    const searchText = document.getElementById("searchProjects").value.toLowerCase();
    const selected = document.getElementById("categoryFilter").value;

    const filtered = allProjects.filter(p =>
        (p.title + " " + p.description + " " + p.skills).toLowerCase().includes(searchText) &&
        (selected === "" || p.category === selected)
    );

    if (filtered.length === 0) {
        projectList.innerHTML = "<p>No matching projects found.</p>";
        return;
    }

    projectList.innerHTML = filtered.map(p => `
        <div class="project-card">
            <h3>${escapeHTML(p.title)}</h3>
            <p>Category: ${escapeHTML(p.category)}</p>
            <p>${escapeHTML(p.description)}</p>
            <p>Skills: ${escapeHTML(p.skills)}</p>
            <div class="project-meta">
                <strong>$${Number(p.budget).toLocaleString()}</strong>
                <button class="btn" onclick="showToast('Proposal demo. Backend required to submit.')">Submit Proposal</button>
            </div>
        </div>
    `).join("");
}

async function loadProjects() {
    if (!document.getElementById("projectList")) return;

    try {
        const response = await fetch("get_projects.php", { cache: "no-store" });
        allProjects = await response.json();
        renderProjects();
    } catch (error) {
        document.getElementById("projectList").innerHTML = "<p>Could not load projects.</p>";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    loadProjects();

    const search = document.getElementById("searchProjects");
    const filter = document.getElementById("categoryFilter");
    if (search) search.addEventListener("input", renderProjects);
    if (filter) filter.addEventListener("change", renderProjects);

    const form = document.getElementById("projectForm");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const formData = new FormData(form);

        try {
            const response = await fetch("save_project.php", { method: "POST", body: formData });
            const result = (await response.text()).trim();

            if (!response.ok || result !== "OK") {
                showToast("Save failed!");
                console.log(result);
                return;
            }

            const item = document.createElement("p");
            item.textContent = formData.get("title") + " — Open";
            document.getElementById("clientProjects").prepend(item);

            const count = document.getElementById("clientProjectCount");
            count.textContent = Number(count.textContent) + 1;

            form.reset();
            showToast("Project saved to database!");
        } catch (error) {
            showToast("Cannot reach the server!");
        }
    });
});