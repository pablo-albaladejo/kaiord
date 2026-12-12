/**
 * The Loss notice a Send to a Platform shows when the Platform cannot carry
 * everything the workout holds. The e2e factory's workout (`makeWorkout`)
 * holds data that Garmin Connect and TrainingPeaks cannot carry (for Garmin,
 * its creation date and a single-value watt target), so every send in these
 * specs waits for the athlete to confirm it.
 */
import { expect, type Locator, type Page } from "@playwright/test";

/** The Send's Loss notice, scoped so its "Send anyway" is not another one. */
export const sendLossNotice = (page: Page): Locator =>
  page.getByRole("dialog").filter({ hasText: /This send to .* drops data/ });

/** Confirms the open Send's Loss notice, and waits for it to close. */
export const confirmSendLossNotice = async (page: Page): Promise<void> => {
  const notice = sendLossNotice(page);
  await notice.getByRole("button", { name: "Send anyway" }).click();
  await expect(notice).toHaveCount(0);
};

/** Clicks a send button and confirms the Loss notice it opens. */
export const sendThroughLossNotice = async (
  page: Page,
  button: Locator
): Promise<void> => {
  await button.click();
  await confirmSendLossNotice(page);
};
