import { expect, test } from "@playwright/test";

test.describe("copy button", () => {
  test("copies textarea content to clipboard and shows feedback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const section = page.getByRole("heading", { name: "Get started" }).locator("..");
    const promptCycler = section.locator("prompt-cycler");
    const copyBtn = promptCycler.getByRole("button", { name: "Copy" });
    await expect(copyBtn).toBeVisible();

    // Wait for the initial auto-type to finish before copying
    const textarea = promptCycler.locator("textarea");
    await expect(textarea).toHaveValue(/project\.$/, { timeout: 10_000 });

    await copyBtn.click();

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    const textareaValue = await textarea.inputValue();
    expect(clipboardText).toBe(textareaValue);

    // Button shows "Copied" state via aria-hidden toggling
    const copiedBtn = section.getByRole("button", { name: "Copied" });
    const copySpan = copiedBtn.locator("span").nth(0);
    const copiedSpan = copiedBtn.locator("span").nth(1);
    await expect(copySpan).toHaveAttribute("aria-hidden", "true");
    await expect(copiedSpan).toHaveAttribute("aria-hidden", "false");
  });

  test("changes the label back to Copy after the feedback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const copyClipboard = page.locator("copy-clipboard").first();

    await copyClipboard.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(copyClipboard.getByRole("button", { name: "Copied" })).toBeVisible();
    await expect(copyClipboard.getByRole("status")).toHaveText("Copied");

    await expect(copyClipboard.getByRole("button", { name: "Copy", exact: true })).toBeVisible();
    await expect(copyClipboard.getByRole("status")).toBeEmpty();
  });

  test("changes the label back to Copy when the prompt changes", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const promptCycler = page.locator("prompt-cycler");

    await promptCycler.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(promptCycler.getByRole("button", { name: "Copied" })).toBeVisible();

    await promptCycler.getByRole("button", { name: "Next prompt" }).click();
    await expect(promptCycler.getByRole("button", { name: "Copy", exact: true })).toBeVisible({
      timeout: 1_000,
    });
  });

  test("copies the whole prompt while it is being typed", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const promptCycler = page.locator("prompt-cycler");

    await promptCycler.getByRole("button", { name: "Previous prompt" }).click();
    await promptCycler.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(promptCycler.getByRole("button", { name: "Copied" })).toBeVisible();

    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/responsive\.$/);
  });

  test("shows Copy failed when the clipboard rejects the write", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException("Write permission denied.", "NotAllowedError"));
    });
    await page.goto("/");

    const copyClipboard = page.locator("copy-clipboard").first();

    await copyClipboard.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(copyClipboard.getByRole("button", { name: "Copy failed" })).toBeVisible();
    await expect(copyClipboard.getByRole("status")).toHaveText("Copy failed");
  });
});
