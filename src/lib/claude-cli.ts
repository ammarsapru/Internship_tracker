import { spawn } from "node:child_process";

/**
 * Runs the locally-installed Claude Code CLI in non-interactive print mode.
 * This reuses the CLI's already-authenticated session (OAuth login) instead
 * of calling the Anthropic API directly with a key.
 */
export function runClaude(prompt: string, timeoutMs = 180_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "claude",
      [
        "-p",
        prompt,
        "--output-format",
        "text",
        "--allowed-tools",
        "",
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Claude CLI timed out"));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk) => (stderr += chunk.toString()));

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 && !stdout.trim()) {
        reject(new Error(stderr || `Claude CLI exited with code ${code}`));
        return;
      }
      resolve(stdout.trim());
    });
  });
}
