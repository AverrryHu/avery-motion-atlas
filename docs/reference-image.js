"use strict";

// Export an actual source image, or a frame of the source video, for visual-input models.
async function saveReferenceImage(entry, playbackTime) {
  const sources = [];
  if (["gif", "image"].includes(entry.mediaType) && entry.media) sources.push(entry.media);
  if (entry.image && entry.imageRole !== "context") sources.push(entry.image);
  sources.push(...entry.referenceFrames || []);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  let picture;
  let video;
  try {
    for (const path of new Set(sources)) {
      try {
        const response = await fetch(path, {signal: controller.signal, credentials: "omit"});
        if (!response.ok) continue;
        const blob = await response.blob();
        if (blob.type === "image/gif" && typeof ImageDecoder !== "undefined" && await ImageDecoder.isTypeSupported(blob.type)) {
          const decoder = new ImageDecoder({data: await blob.arrayBuffer(), type: blob.type});
          try {
            await decoder.tracks.ready;
            await decoder.completed;
            const index = Math.floor((decoder.tracks.selectedTrack.frameCount - 1) / 2);
            const {image} = await decoder.decode({frameIndex: index});
            try { picture = await createImageBitmap(image); }
            finally { image.close(); }
          } finally { decoder.close(); }
        } else {
          picture = await createImageBitmap(blob);
        }
        break;
      } catch (error) {
        if (controller.signal.aborted) throw error;
      }
    }

    if (!picture && entry.media && entry.mediaType === "video") {
      video = document.createElement("video");
      video.crossOrigin = "anonymous";
      video.preload = "auto";
      video.muted = true;
      video.playsInline = true;
      const loaded = new Promise((resolve, reject) => {
        controller.signal.addEventListener("abort", reject, {once: true});
        video.addEventListener("error", reject, {once: true});
        video.addEventListener("loadeddata", () => {
          const time = Number.isFinite(video.duration) ? Math.min(playbackTime || video.duration * .45, video.duration * .98) : 0;
          if (!time) { resolve(); return; }
          video.addEventListener("seeked", resolve, {once: true});
          video.currentTime = time;
        }, {once: true});
      });
      video.src = entry.media;
      await loaded;
      picture = await createImageBitmap(video);
    }
    if (!picture) throw new Error("Source image unavailable");

    const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("Image export failed");
    const href = URL.createObjectURL(png);
    const link = document.createElement("a");
    link.href = href;
    link.download = entry.id + "-reference.png";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  } finally {
    clearTimeout(timer);
    picture?.close();
    if (video) { video.removeAttribute("src"); video.load(); }
  }
}
