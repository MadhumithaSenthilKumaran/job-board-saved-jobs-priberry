
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

test("saved jobs API works correctly", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-"));
  const savedPath = join(directory, "saved.json");

  const server = createApp({ savedPath });

  await new Promise((resolve) => server.listen(0, resolve));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directory, { recursive: true, force: true });
  });

  // 1. Initially saved jobs should be empty.
  let response = await fetch(`${baseUrl}/api/saved`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);

  // 2. Save a valid job.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "j1" })
  });

  assert.equal(response.status, 200);

  // 3. Save the same job again.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "j1" })
  });

  assert.equal(response.status, 200);

  // 4. Verify duplicates are prevented.
  response = await fetch(`${baseUrl}/api/saved`);

  let jobs = await response.json();

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j1");

  // 5. Unknown job should return 404.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "unknown" })
  });

  assert.equal(response.status, 404);

  // 6. Missing job ID should return 400.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({})
  });

  assert.equal(response.status, 400);

  // 7. Malformed JSON should return 400.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid"
  });

  assert.equal(response.status, 400);

  // 8. JSON null should return 400.
  response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "null"
  });

  assert.equal(response.status, 400);

  // 9. Verify JSON persistence.
  const storedIds = JSON.parse(
    await readFile(savedPath, "utf8")
  );

  assert.deepEqual(storedIds, ["j1"]);

  // 10. Remove saved job.
  response = await fetch(`${baseUrl}/api/saved/j1`, {
    method: "DELETE"
  });

  assert.equal(response.status, 200);

  // 11. Verify the list is empty.
  response = await fetch(`${baseUrl}/api/saved`);

  jobs = await response.json();

  assert.deepEqual(jobs, []);

  // 12. Removing an already removed job returns 404.
  response = await fetch(`${baseUrl}/api/saved/j1`, {
    method: "DELETE"
  });

  assert.equal(response.status, 404);
});
