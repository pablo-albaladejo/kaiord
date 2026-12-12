import type { ConvertedFile } from "../../application/bring/convert-only";

/**
 * Packs the converted files into one ZIP and hands it to the browser as a
 * download. The ZIP writer is loaded on demand; the object URL is revoked
 * as soon as the download starts, so nothing is left behind.
 */
export const downloadArchive = async (
  files: ReadonlyArray<ConvertedFile>,
  filename: string
): Promise<void> => {
  const { zipSync } = await import("fflate");
  const archive = zipSync(
    Object.fromEntries(files.map((file) => [file.name, file.bytes]))
  );
  const blob = new Blob([archive as BlobPart], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
