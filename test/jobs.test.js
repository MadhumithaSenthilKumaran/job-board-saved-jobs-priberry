
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadJobs, searchJobs, findJob } from "../lib/jobs.js";

test("loads the jobs file", async () => {
  const jobs = await loadJobs();
  assert.ok(Array.isArray(jobs));
  assert.ok(jobs.length > 0);
});

test("search matches title, company and place, ignoring case", async () => {
  const jobs = [
    { id: "1", title: "Data Analyst", company: "Brightlane", location: "Remote" },
    { id: "2", title: "Frontend Developer", company: "Kite Learning", location: "Pune" },
  ];

  assert.equal(searchJobs(jobs, "data").length, 1);
  assert.equal(searchJobs(jobs, "KITE").length, 1);
  assert.equal(searchJobs(jobs, "remote").length, 1);
  assert.equal(searchJobs(jobs, "").length, 2);
});

test("findJob returns null for an unknown id", async () => {
  const jobs = [
    { id: "j1", title: "Data Analyst" },
    { id: "j2", title: "Frontend Developer" },
  ];

  assert.equal(findJob(jobs, "j1").id, "j1");
  assert.equal(findJob(jobs, "unknown"), null);
});
