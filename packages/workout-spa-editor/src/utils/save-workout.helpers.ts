/**
 * Save Workout Helpers
 *
 * Pure helpers for the KRD save pipeline (filename sanitization, browser
 * download trigger) used by `save-workout.ts`.
 */

/** Trigger browser download of file. */
export const triggerDownload = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: "application/vnd.kaiord+json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Sanitize filename for safe file system usage. Accented letters fold to
 * their base letter (NFD, then the combining marks are dropped), so
 * "auditoría" becomes "auditoria" rather than "auditor_a". A name that
 * leaves nothing to keep becomes `unnamed`.
 */
export const sanitizeFilename = (name: string, unnamed = "workout"): string => {
  return (
    name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9_-]/gi, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "")
      .toLowerCase()
      .slice(0, 50) || unnamed
  );
};
