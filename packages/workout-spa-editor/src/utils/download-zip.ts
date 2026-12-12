import { downloadBytes } from "./download-bytes";
import type { ZipEntry } from "./zip-files";
import { zipFiles } from "./zip-files";

/** Packs the files into one ZIP and hands it to the browser as a download. */
export const downloadZip = async (
  files: ReadonlyArray<ZipEntry>,
  filename: string
): Promise<void> => {
  downloadBytes(await zipFiles(files), filename, "application/zip");
};
