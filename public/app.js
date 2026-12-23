
const jobList = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const message = document.getElementById("message");

let availableJobs = [];
let savedJobs = [];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

function createJobCard(job, saved = false) {
  const li = document.createElement("li");

  const title = document.createElement("div");
  title.className = "job-title";
  title.textContent = job.title;

  const details = document.createElement("div");
  details.className = "job-details";
  details.textContent =
    `${job.company} | ${job.location} | Rs. ${job.stipend.toLocaleString("en-IN")}/month`;

  const button = document.createElement("button");

  if (saved) {
    button.className = "remove-btn";
    button.textContent = "Remove";

    button.addEventListener("click", () => {
      removeJob(job.id);
    });
  } else {
    button.className = "save-btn";

    const isSaved = savedJobs.some(
      (savedJob) => savedJob.id === job.id
    );

    button.textContent = isSaved ? "Saved" : "Save";
    button.disabled = isSaved;

    button.addEventListener("click", () => {
      saveJob(job.id);
    });
  }

  li.append(title, details, button);

  return li;
}

function renderJobs() {
  jobList.replaceChildren();

  const query = search.value.trim().toLowerCase();

  const filteredJobs = availableJobs.filter((job) =>
    [job.title, job.company, job.location].some(
      (value) => value.toLowerCase().includes(query)
    )
  );

  for (const job of filteredJobs) {
    jobList.append(createJobCard(job));
  }

  if (filteredJobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No jobs found.";
    jobList.append(li);
  }
}

function renderSavedJobs() {
  savedList.replaceChildren();

  if (savedJobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "You haven't saved any jobs yet.";
    savedList.append(li);
    return;
  }

  for (const job of savedJobs) {
    savedList.append(createJobCard(job, true));
  }
}

async function loadData() {
  try {
    const [jobs, saved] = await Promise.all([
      apiRequest("/api/jobs"),
      apiRequest("/api/saved")
    ]);

    availableJobs = jobs;
    savedJobs = saved;

    renderJobs();
    renderSavedJobs();

  } catch (error) {
    message.textContent = error.message;
  }
}

async function saveJob(jobId) {
  try {
    await apiRequest("/api/saved", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ jobId })
    });

    message.textContent = "Job saved successfully.";

    await loadData();

  } catch (error) {
    message.textContent = error.message;
  }
}

async function removeJob(jobId) {
  try {
    await apiRequest(
      `/api/saved/${encodeURIComponent(jobId)}`,
      { method: "DELETE" }
    );

    message.textContent = "Job removed successfully.";

    await loadData();

  } catch (error) {
    message.textContent = error.message;
  }
}

search.addEventListener("input", renderJobs);

// Load jobs and saved jobs when the page opens.
loadData();