
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { loadJobs, searchJobs } from "./lib/jobs.js";
import {
  loadSavedIds,
  addSavedId,
  removeSavedId
} from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 10000) {
      throw new Error("Request body too large");
    }
  }

  return JSON.parse(body);
}

export function createApp({
  savedPath = new URL("./saved.json", import.meta.url)
} = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // Get all jobs and search jobs.
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();

        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // Get saved jobs.
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const ids = await loadSavedIds(savedPath);

        const savedJobs = jobs.filter((job) =>
          ids.includes(job.id)
        );

        return sendJson(res, 200, savedJobs);
      }

      // Save a job.
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;

        try {
          body = await readJson(req);
        } catch {
          return sendJson(res, 400, {
            error: "Invalid JSON request body"
          });
        }

        if (
          !body ||
          typeof body.jobId !== "string" ||
          !body.jobId.trim()
        ) {
          return sendJson(res, 400, {
            error: "jobId is required"
          });
        }

        const jobs = await loadJobs();
        const job = jobs.find((item) => item.id === body.jobId);

        if (!job) {
          return sendJson(res, 404, {
            error: `Job not found: ${body.jobId}`
          });
        }

        await addSavedId(savedPath, job.id);

        return sendJson(res, 200, {
          message: "Job saved successfully",
          job
        });
      }

      // Delete a saved job.
      if (
        req.method === "DELETE" &&
        url.pathname.startsWith("/api/saved/")
      ) {
        const jobId = decodeURIComponent(
          url.pathname.slice("/api/saved/".length)
        );

        if (!jobId || jobId.includes("/")) {
          return sendJson(res, 400, {
            error: "Invalid job ID"
          });
        }

        const removed = await removeSavedId(savedPath, jobId);

        if (!removed) {
          return sendJson(res, 404, {
            error: "Saved job not found"
          });
        }

        return sendJson(res, 200, {
          message: "Job removed successfully"
        });
      }

      // Serve frontend files.
      if (
        req.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/app.js")
      ) {
        const file =
          url.pathname === "/" ? "index.html" : "app.js";

        const type =
          file.endsWith(".html")
            ? "text/html"
            : "text/javascript";

        const content = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });

        return res.end(content);
      }

      return sendJson(res, 404, {
        error: "Not found"
      });

    } catch (error) {
      console.error(error);

      return sendJson(res, 500, {
        error: "Something went wrong"
      });
    }
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}