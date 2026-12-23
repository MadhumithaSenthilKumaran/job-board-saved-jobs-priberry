# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Your task

See the work sample brief on insiderOne: add saved jobs (save, list, remove),
with tests, and add a short section to this README about what you built.


## Saved Jobs Feature

### What I built

Added a saved jobs feature that allows users to:
- Save jobs from the available jobs list.
- View all saved jobs in a separate section.
- Remove jobs from their saved list.
- Retain saved jobs after refreshing the page.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/saved | List saved jobs |
| POST | /api/saved | Save a job |
| DELETE | /api/saved/:jobId | Remove a saved job |

### Storage Decision

I used a JSON file to store saved job IDs instead of introducing a database.

Only job IDs are stored, and job details are retrieved from the existing jobs.json file. This avoids duplicating job data and keeps the implementation simple.

Duplicate saves are prevented, and invalid job IDs return appropriate HTTP errors.

### How to Run

Requirements: Node.js 20 or newer.

Start the application:

    npm start

Open:

    http://localhost:3000

### Run Tests

    npm test

The tests use Node.js's built-in test runner and do not require additional packages.

### Tools Used

AI assistance was used to help implement and review parts of the backend, frontend and automated tests. The implementation was checked and adapted to the starter project's existing structure.

### What I Would Do Next

- Add user accounts so each student has an independent saved jobs list.
- Add an option to filter saved jobs.
- Add better error handling and accessibility improvements.
