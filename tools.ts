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

async function writeReviewToMarkdown({ review, filePath }: MarkdownInput) {
  fs.writeFileSync(filePath, review);
  return `Review written to ${filePath}`;
}

export const writeReviewToMarkdownTool = tool({
  description: "Writes the code review to a markdown file",
  inputSchema: markdownInput,
  execute: writeReviewToMarkdown,
});
