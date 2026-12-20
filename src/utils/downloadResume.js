const PDF_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

function isPdfBuffer(buffer) {
  if (!buffer || buffer.byteLength < PDF_HEADER.length) return false;
  const header = new Uint8Array(buffer, 0, PDF_HEADER.length);
  return PDF_HEADER.every((byte, index) => header[index] === byte);
}

/**
 * Downloads the resume via fetch + Blob URL so proxy/iframe cookie checks
 * cannot silently save an HTML interstitial as a corrupted .pdf file.
 */
export async function handleResumeDownload(event, url, filename = "resume.pdf") {
  if (
    event &&
    (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
  ) {
    return;
  }

  if (event) {
    event.preventDefault();
  }

  try {
    const response = await fetch(url, {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    if (!isPdfBuffer(buffer)) {
      throw new Error("Response was not a valid PDF document");
    }

    const blob = new Blob([buffer], { type: "application/pdf" });
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  } catch (error) {
    console.error("Failed to download resume PDF:", error);
  }
}
