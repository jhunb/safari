const STORAGE_KEYS = {
  dispatches: "safari-security-dispatches",
  dtrLogs: "safari-security-dtr-logs",
  clientRequests: "safari-security-client-requests"
};

const defaultData = {
  guards: [
    { name: "Juan Dela Cruz", license: "SG-10482", post: "North Gate", status: "On Duty", shift: "06:00 - 14:00" },
    { name: "Maria Santos", license: "SG-11739", post: "Lobby Command", status: "On Duty", shift: "08:00 - 16:00" },
    { name: "Leo Ramos", license: "SG-10211", post: "Warehouse 2", status: "Reliever", shift: "Flexible" },
    { name: "Carlo Reyes", license: "SG-10977", post: "South Tower", status: "Off Duty", shift: "14:00 - 22:00" },
    { name: "Aira Mendoza", license: "SG-12014", post: "Retail Annex", status: "On Duty", shift: "10:00 - 18:00" }
  ],
  dispatches: [
    { site: "North Gate", issue: "Guard absence coverage", priority: "High", unit: "Reliever Alpha", time: "07:10", status: "Dispatched" },
    { site: "South Tower", issue: "Visitor screening surge", priority: "Medium", unit: "Mobile Team Bravo", time: "10:25", status: "In Progress" },
    { site: "Warehouse 2", issue: "Perimeter alarm check", priority: "Low", unit: "Supervisor Unit 1", time: "13:45", status: "Queued" }
  ],
  dtrLogs: [
    { guard: "Juan Dela Cruz", site: "North Gate", action: "Time In", verifiedBy: "Supervisor Ramos", time: "05:56" },
    { guard: "Maria Santos", site: "Lobby Command", action: "Time In", verifiedBy: "Chief Luna", time: "07:58" },
    { guard: "Aira Mendoza", site: "Retail Annex", action: "Time In", verifiedBy: "Supervisor Velasco", time: "09:52" }
  ],
  clientRequests: [
    { client: "Safari Retail Group", type: "Additional Guard", details: "Need 1 extra guard for weekend mall activity.", status: "Reviewing" },
    { client: "Harbor Logistics", type: "Incident Report", details: "Awaiting report pack for March 22 loading bay alert.", status: "Prepared" },
    { client: "Grand Summit Offices", type: "Shift Adjustment", details: "Requesting earlier evening detail by 30 minutes.", status: "Approved" }
  ]
};

function readStore(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getTimeStamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderIfPresent(id, callback) {
  const node = document.getElementById(id);
  if (node) {
    callback(node);
  }
}

function renderKPIs(dispatches, dtrLogs, requests) {
  renderIfPresent("kpiGrid", (node) => {
    const items = [
      { label: "Active Guards", value: defaultData.guards.filter((guard) => guard.status === "On Duty").length },
      { label: "Open Dispatches", value: dispatches.length },
      { label: "DTR Entries Today", value: dtrLogs.length },
      { label: "Client Requests", value: requests.length }
    ];

    node.innerHTML = items.map((item) => `
      <article class="kpi-card">
        <strong>${item.value}</strong>
        <span>${item.label}</span>
      </article>
    `).join("");
  });
}

function renderOverview(requests) {
  renderIfPresent("coverageList", (node) => {
    const coverageItems = [
      "North Gate requires evening reliever confirmation.",
      "Warehouse 2 certification renewal due in 4 days.",
      "Lobby Command reports full staffing and normal foot traffic."
    ];

    node.innerHTML = coverageItems.map((item) => `
      <article class="stack-item">
        <strong>${item}</strong>
      </article>
    `).join("");
  });

  renderIfPresent("clientFeed", (node) => {
    node.innerHTML = requests.slice(0, 3).map((request) => `
      <article class="stack-item">
        <strong>${request.client}</strong>
        <span>${request.type}</span>
        <small>Status: ${request.status}</small>
      </article>
    `).join("");
  });
}

function renderGuardTable(filterValue = "all") {
  renderIfPresent("guardTableBody", (node) => {
    const guards = defaultData.guards.filter((guard) => filterValue === "all" || guard.status === filterValue);
    node.innerHTML = guards.map((guard) => `
      <tr>
        <td>${guard.name}</td>
        <td>${guard.license}</td>
        <td>${guard.post}</td>
        <td>${guard.status}</td>
        <td>${guard.shift}</td>
      </tr>
    `).join("");
  });
}

function renderDispatches(dispatches) {
  renderIfPresent("dispatchBoard", (node) => {
    node.innerHTML = dispatches.map((dispatch) => `
      <article class="stack-item">
        <strong>${dispatch.site}</strong>
        <span>${dispatch.issue}</span>
        <small>${dispatch.unit}  -  ${dispatch.time}  -  ${dispatch.status}</small>
        <span class="tag ${dispatch.priority.toLowerCase()}">${dispatch.priority} Priority</span>
      </article>
    `).join("");
  });
}

function renderDtrLogs(dtrLogs) {
  renderIfPresent("dtrList", (node) => {
    node.innerHTML = dtrLogs.map((log) => `
      <article class="stack-item">
        <strong>${log.guard}</strong>
        <span>${log.action} at ${log.site}</span>
        <small>${log.time}  -  Verified by ${log.verifiedBy}</small>
      </article>
    `).join("");
  });
}

function renderClientRequests(requests) {
  renderIfPresent("clientPortalCards", (node) => {
    node.innerHTML = requests.map((request) => `
      <article class="stack-item">
        <strong>${request.client}</strong>
        <span>${request.type}</span>
        <p>${request.details}</p>
        <small>Status: ${request.status}</small>
      </article>
    `).join("");
  });
}

function setupTabs() {
  const links = document.querySelectorAll(".nav-link");
  const panels = document.querySelectorAll(".tab-panel");

  links.forEach((link) => {
    link.addEventListener("click", () => {
      links.forEach((item) => item.classList.remove("active"));
      panels.forEach((panel) => panel.classList.remove("active"));
      link.classList.add("active");
      document.getElementById(link.dataset.tab)?.classList.add("active");
    });
  });
}

function setupGuards() {
  const filter = document.getElementById("guardFilter");
  if (!filter) {
    return;
  }

  renderGuardTable(filter.value);
  filter.addEventListener("change", (event) => {
    renderGuardTable(event.target.value);
  });
}

function setupDispatchForm(dispatches, rerender) {
  const form = document.getElementById("dispatchForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const newDispatch = {
      site: formData.get("site"),
      issue: formData.get("issue"),
      priority: formData.get("priority"),
      unit: formData.get("unit"),
      time: getTimeStamp(),
      status: "Queued"
    };

    dispatches.unshift(newDispatch);
    writeStore(STORAGE_KEYS.dispatches, dispatches);
    rerender();
    form.reset();
  });
}

function setupDtrForm(dtrLogs, rerender) {
  const form = document.getElementById("dtrForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const newEntry = {
      guard: formData.get("guard"),
      site: formData.get("site"),
      action: formData.get("action"),
      verifiedBy: formData.get("verifiedBy"),
      time: getTimeStamp()
    };

    dtrLogs.unshift(newEntry);
    writeStore(STORAGE_KEYS.dtrLogs, dtrLogs);
    rerender();
    form.reset();
  });
}

function setupClientRequestForm(requests, rerender) {
  const form = document.getElementById("clientRequestForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const newRequest = {
      client: formData.get("client"),
      type: formData.get("type"),
      details: formData.get("details"),
      status: "New"
    };

    requests.unshift(newRequest);
    writeStore(STORAGE_KEYS.clientRequests, requests);
    rerender();
    form.reset();
  });
}

function initDashboard() {
  const dispatches = readStore(STORAGE_KEYS.dispatches, defaultData.dispatches);
  const dtrLogs = readStore(STORAGE_KEYS.dtrLogs, defaultData.dtrLogs);
  const requests = readStore(STORAGE_KEYS.clientRequests, defaultData.clientRequests);

  const rerender = () => {
    renderKPIs(dispatches, dtrLogs, requests);
    renderOverview(requests);
    renderDispatches(dispatches);
    renderDtrLogs(dtrLogs);
    renderClientRequests(requests);
  };

  rerender();
  setupTabs();
  setupGuards();
  setupDispatchForm(dispatches, rerender);
  setupDtrForm(dtrLogs, rerender);
  setupClientRequestForm(requests, rerender);
}

document.addEventListener("DOMContentLoaded", initDashboard);



