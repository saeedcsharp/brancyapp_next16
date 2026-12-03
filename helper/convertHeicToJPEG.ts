export const convertHeicToJpeg = async (file: File): Promise<File> => {
  if (!file) throw new Error("No file provided");

  // Import `heic2any` dynamically (only on client)
  const heic2any = (await import("heic2any")).default;

  const isHeic = await checkHeicFile(file);
  if (!isHeic) return file; // Return the original file if not HEIC

  try {
    const convertedBlob = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.8,
    });
    const jpegBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
    const jpegName = /\.(heic|heif)$/i.test(file.name)
      ? file.name.replace(/\.(heic|heif)$/i, ".jpg")
      : `${file.name.replace(/\.[^/.]+$/, "") || "image"}.jpg`;

    return new File([jpegBlob], jpegName, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error("Conversion failed:", error);
    throw new Error("HEIC conversion error");
  }
};

/**
 * Checks if a file is a HEIC/HEIF file by analyzing its magic number.
 */
const checkHeicFile = async (file: File): Promise<boolean> => {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const uint8Array = new Uint8Array(buffer);
  const header = new TextDecoder().decode(uint8Array);
  return /ftyp(heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1)/i.test(header);
};
