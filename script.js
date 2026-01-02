const companyInput = document.getElementById("companyInput");
const descInput = document.getElementById("descInput");
const saveBtn = document.getElementById("saveBtn");
const exportBtn = document.getElementById("exportBtn");
const list = document.getElementById("companyList");
const jsonArea = document.getElementById("jsonArea");

// Load stored companies on popup open
chrome.storage.local.get(["filledCompanies"], (result) => {
    render(result.filledCompanies || []);
});

// Save button click
saveBtn.addEventListener("click", () => {
    const company = companyInput.value.trim();
    const description = descInput.value.trim();

    if (!company) {
        alert("Company name required");
        return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const url = new URL(tabs[0].url).origin + new URL(tabs[0].url).pathname;

        chrome.storage.local.get(["filledCompanies"], (result) => {
            const filled = result.filledCompanies || [];

            // Check duplicate by URL
            const exists = filled.some(entry => entry.url === url);

            if (exists) {
                alert("Already stored for this URL");
                return;
            }

            const newEntry = {
                company: company,
                description: description,
                url: url,
                date: new Date().toISOString().split("T")[0]
            };

            filled.push(newEntry);

            chrome.storage.local.set({ filledCompanies: filled }, () => {
                companyInput.value = "";
                descInput.value = "";
                render(filled);
            });
        });
    });
});

// Export JSON button click
exportBtn.addEventListener("click", () => {
    chrome.storage.local.get(["filledCompanies"], (result) => {
        const filled = result.filledCompanies || [];
        jsonArea.value = JSON.stringify(filled, null, 2);
    });
});

// Render list
function render(companies) {
    list.innerHTML = "";

    companies.forEach((item) => {
        const li = document.createElement("li");

        li.innerHTML = `
      <strong>${item.company}</strong><br/>
      ${item.description ? item.description + "<br/>" : ""}
      <a href="${item.url}" target="_blank">View Page</a><br/>
      <span class="date">${item.date}</span>
    `;

        list.appendChild(li);
    });
}
