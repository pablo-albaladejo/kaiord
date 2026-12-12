/** Hands bytes to the browser as a file download. */
export const downloadBytes = (
  bytes: Uint8Array,
  filename: string,
  mimeType: string
): void => {
  const blob = new Blob([bytes as BlobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
