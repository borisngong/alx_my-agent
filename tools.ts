import { tool } from "ai";
import { simpleGit } from "simple-git";
import { z } from "zod";

const excludeFiles = ["dist", "bun.lock"];

const fileChange = z.object({
  rootDir: z.string().min(1).describe("The root directory"),
});

type FileChange = z.infer<typeof fileChange>;

async function getFileChangesInDirectory({ rootDir }: FileChange) {
  const git = simpleGit(rootDir);
  const summary = await git.diffSummary();
  const diffs: { file: string; diff: string }[] = [];

  for (const file of summary.files) {
    if (excludeFiles.includes(file.file)) continue;
    const diff = await git.diff(["--", file.file]);
    diffs.push({ file: file.file, diff });
  }

  return diffs;
}

export const getFileChangesInDirectoryTool = tool({
  description: "Gets the code changes made in given directory",
  inputSchema: fileChange,
  execute: getFileChangesInDirectory,
});

// Commit message generation tool
const commitMessageInput = z.object({
  changes: z.string().min(1).describe("The code changes to summarize"),
});

type CommitMessageInput = z.infer<typeof commitMessageInput>;

async function generateCommitMessage({ changes }: CommitMessageInput) {
  // This is a stub. Replace with LLM or custom logic as needed.
  return `Commit: ${changes.substring(0, 100)}...`;
}

export const generateCommitMessageTool = tool({
  description: "Generates a commit message from code changes",
  inputSchema: commitMessageInput,
  execute: generateCommitMessage,
});

// Markdown file generation tool
const markdownInput = z.object({
  review: z.string().min(1).describe("The code review text"),
  filePath: z.string().min(1).describe("Path to the markdown file"),
});

type MarkdownInput = z.infer<typeof markdownInput>;

import fs from "fs";

/**
 * Calculates the number of calendar days between two given dates, ignoring the time component.
 * The result is always a non-negative integer, representing the number of calendar days (not full 24-hour periods).
 * For example, from 2025-01-01 23:59 to 2025-01-02 00:01 returns 1.
 * Returns null if any input date is invalid.
 * @param date1 The first date (Date object or string).
 * @param date2 The second date (Date object or string).
 * @returns The absolute number of calendar days between the two dates, or null if inputs are invalid.
 */
export function getDaysBetweenDates(date1: Date | string, date2: Date | string): number | null {
  const parseDate = (dateInput: Date | string): Date | null => {
    let date: Date;
    if (typeof dateInput === 'string') {
      date = new Date(dateInput);
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else {
      return null; // Invalid type
    }
    // Check if the parsed date is valid
    return isNaN(date.getTime()) ? null : date;
  };

  const d1 = parseDate(date1);
  const d2 = parseDate(date2);

  if (d1 === null || d2 === null) {
    return null; // Invalid date input
  }

  // Normalize dates to the start of the day to ignore time component
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);

  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Writes a review to a markdown file, prepending the current date and time as a timestamp.
 * @param review The review text to write.
 * @param filePath The path to the markdown file.
 * @returns A message indicating the file written.
 */
async function writeReviewToMarkdown({ review, filePath }: MarkdownInput) {
  const now = new Date();
  const timestamp = now.toLocaleString();
  const contentWithTimestamp = `## Review Date: ${timestamp}\n\n${review}`;
  fs.writeFileSync(filePath, contentWithTimestamp);
  return `Review written to ${filePath}`;
}

export const writeReviewToMarkdownTool = tool({
  description: "Writes the code review to a markdown file",
  inputSchema: markdownInput,
  execute: writeReviewToMarkdown,
});
