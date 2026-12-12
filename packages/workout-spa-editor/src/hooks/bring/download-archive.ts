import type { ZipEntry } from "../../utils/zip-files";
import { zipFiles } from "../../utils/zip-files";

/**
 * Packs the files into one ZIP and hands it to the browser as a download.
 * The object URL is revoked as soon as the download starts, so nothing is
 * left behind.
 */
export const downloadArchive = async (
  files: ReadonlyArray<ZipEntry>,
  filename: string
): Promise<void> => {
  const archive = await zipFiles(files);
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
