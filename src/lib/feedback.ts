// Runs a database action and reports the outcome, so a failed save is never silent.
// Returns true on success; on failure it logs the error and shows the failure message.
export async function withFeedback(
  action: () => Promise<unknown>,
  notify: (message: string) => void,
  messages: { success?: string; failure: string },
): Promise<boolean> {
  try {
    await action();
    if (messages.success) notify(messages.success);
    return true;
  } catch (error) {
    console.error(error);
    notify(messages.failure);
    return false;
  }
}
