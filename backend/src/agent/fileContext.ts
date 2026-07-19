import { promises as fs } from "fs";
import path from "path";
import os from "os";

/**
 * Scans the user's common working folders and returns their real contents
 * as a formatted string, so the planner LLM can pick an actual filename
 * (with correct extension) instead of hallucinating one from the prompt
 * text alone. This is what fixes cases like "open resume abinav" failing
 * because the model guessed a path/extension that doesn't exist on disk.
 */

const MAX_ENTRIES_PER_FOLDER = 40;

interface FolderListing {
  label: string;
  path: string;
  entries: string[] | null; // null if the folder couldn't be read
}

async function listFolder(
  label: string,
  folderPath: string
): Promise<FolderListing> {
  try {
    const entries = await fs.readdir(folderPath, { withFileTypes: true });

    // Sort by most recently modified first, so the most likely files
    // (recent downloads, recent saves) appear first if the list is long.
    const withStats = await Promise.all(
      entries.map(async entry => {
        const fullPath = path.join(folderPath, entry.name);
        try {
          const stat = await fs.stat(fullPath);
          return {
            name: entry.name,
            mtime: stat.mtimeMs,
            isDir: entry.isDirectory(),
          };
        } catch {
          return { name: entry.name, mtime: 0, isDir: entry.isDirectory() };
        }
      })
    );

    withStats.sort((a, b) => b.mtime - a.mtime);

    const formatted = withStats
      .slice(0, MAX_ENTRIES_PER_FOLDER)
      .map(e => (e.isDir ? `${e.name}/` : e.name));

    return { label, path: folderPath, entries: formatted };
  } catch (error) {
    return { label, path: folderPath, entries: null };
  }
}

export async function buildFileContext(): Promise<string> {
  const home = os.homedir();

  const targets = [
    { label: "Downloads", path: path.join(home, "Downloads") },
    { label: "Desktop", path: path.join(home, "Desktop") },
    { label: "Documents", path: path.join(home, "Documents") },
  ];

  const listings = await Promise.all(
    targets.map(t => listFolder(t.label, t.path))
  );

  const sections = listings.map(listing => {
    if (listing.entries === null) {
      return `${listing.label} Folder (${listing.path}):\n(could not be read)`;
    }
    if (listing.entries.length === 0) {
      return `${listing.label} Folder (${listing.path}):\n(empty)`;
    }
    const fileLines = listing.entries.map(name => `- ${name}`).join("\n");
    return `${listing.label} Folder (${listing.path}):\n${fileLines}`;
  });

  return sections.join("\n\n");
}
