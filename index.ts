import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompts";
import {
  getFileChangesInDirectoryTool,
  generateCommitMessageTool,
  writeReviewToMarkdownTool,
} from "./tools";

const codeReviewAgent = async (prompt: string) => {
  const result = streamText({
    model: google("models/gemini-2.5-flash"),
    prompt,
    system: SYSTEM_PROMPT,
    tools: {
      getFileChangesInDirectoryTool,
      generateCommitMessageTool,
      writeReviewToMarkdownTool,
    },
    stopWhen: stepCountIs(10),
  });

  // Example change: Add a log statement
  console.log("This is a new log for code review demo.");

  let reviewText = "";
  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
    reviewText += chunk;
  }

  // Generate commit message from review
  if (typeof generateCommitMessageTool.execute === "function") {
    const commitMsgResult = await generateCommitMessageTool.execute(
      { changes: reviewText },
      { toolCallId: "", messages: [] }
    );
    console.log("\nSuggested Commit Message:", commitMsgResult);
  }

  // Write review to markdown file
  const markdownPath = "code-review.md";
  if (typeof writeReviewToMarkdownTool.execute === "function") {
    const markdownResult = await writeReviewToMarkdownTool.execute(
      { review: reviewText, filePath: markdownPath },
      { toolCallId: "", messages: [] }
    );
    console.log("\nMarkdown file result:", markdownResult);
  }
};

await codeReviewAgent(
  "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file"
);
