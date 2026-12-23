import { readFile, writeFile } from "node:fs/promises";

export async function loadSavedIds(path) {
  try {
    const raw = await readFile(path, "utf8");
    const ids = JSON.parse(raw);

    if (!Array.isArray(ids) ||
        !ids.every((id) => typeof id === "string")) {
      throw new Error("Invalid saved jobs file");
    }

    return ids;
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

export async function addSavedId(path, jobId) {
  const ids = await loadSavedIds(path);

  if (!ids.includes(jobId)) {
    ids.push(jobId);
    await writeFile(path, JSON.stringify(ids, null, 2));
  }

  return ids;
}

export async function removeSavedId(path, jobId) {
  const ids = await loadSavedIds(path);
  const updatedIds = ids.filter((id) => id !== jobId);

  if (updatedIds.length === ids.length) {
    return false;
  }

  await writeFile(path, JSON.stringify(updatedIds, null, 2));
  return true;
}