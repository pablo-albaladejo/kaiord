/** A file to put in a ZIP: its path inside the ZIP and its bytes. */
export type ZipEntry = { name: string; bytes: Uint8Array };

/** Packs files into one ZIP. The ZIP writer is loaded on demand. */
export const zipFiles = async (
  files: ReadonlyArray<ZipEntry>
): Promise<Uint8Array> => {
  const { zipSync } = await import("fflate");
  return zipSync(
    Object.fromEntries(files.map((file) => [file.name, file.bytes]))
  );
};
