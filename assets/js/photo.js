"use strict";

const DPI = 300;
const presets = {
  passport: { mm: [35, 45], head: [32, 36], source: "https://www.boca.gov.tw/cp-16-4123-c2932-1.html" },
  nationalId: { mm: [35, 45], head: [32, 36], source: "https://www.ris.gov.tw/documents/html/5/3/187.html" },
  health: { mm: [35, 45], source: "https://www.nhi.gov.tw/ch/cp-5014-bd5f2-2683-1.html" },
  permit: { mm: [35, 45], source: "https://www.nia.gov.cn/n741440/n741587/n1316094/n1355872/c1356367/content.html" },
  half: { mm: [42, 47] },
  license: { mm: [28, 35], source: "https://tpcmv.thb.gov.tw/cp.aspx?n=9424" },
  visa: {
    mm: [50.8, 50.8],
    headPercent: [50, 69],
    eyesFromBottom: [56, 69],
    crownAnchor: 13,
    source: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html"
  }
};

function photoPixels(preset) {
  return preset.mm.map(mm => Math.round(mm / 25.4 * DPI));
}

function coverScale(image, cropAspect, quarterTurn) {
  const sideways = quarterTurn % 180 !== 0;
  const width = sideways ? image.naturalHeight : image.naturalWidth;
  const height = sideways ? image.naturalWidth : image.naturalHeight;
  return Math.max(cropAspect / width, 1 / height);
}

function zoomForCenteredCrop(image, editing, [width, height]) {
  const aspect = width / height;
  const angle = (editing.turn + editing.tilt) * Math.PI / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const rotatedWidth = aspect * cos + sin;
  const rotatedHeight = aspect * sin + cos;
  const scale = Math.max(rotatedWidth / image.naturalWidth, rotatedHeight / image.naturalHeight);
  return scale / coverScale(image, aspect, editing.turn);
}

// Editing coordinates are fractions of the crop height, independent of viewport size.
function drawPortrait(ctx, image, editing, crop, centerX, centerY) {
  const scale = coverScale(image, crop.width / crop.height, editing.turn) * editing.zoom * crop.height;
  ctx.save();
  ctx.translate(centerX + editing.x * crop.height, centerY + editing.y * crop.height);
  ctx.rotate((editing.turn + editing.tilt) * Math.PI / 180);
  ctx.scale(editing.flip ? -scale : scale, scale);
  if (editing.brightness !== 100) ctx.filter = `brightness(${editing.brightness}%)`;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  ctx.restore();
}

function cropDiagnostics(image, editing, [width, height]) {
  const aspect = width / height;
  const scale = coverScale(image, aspect, editing.turn) * editing.zoom;
  const angle = (editing.turn + editing.tilt) * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const maxX = image.naturalWidth * scale / 2;
  const maxY = image.naturalHeight * scale / 2;
  const uncovered = [-aspect / 2, aspect / 2].some(x => [-.5, .5].some(y => {
    const dx = x - editing.x;
    const dy = y - editing.y;
    return Math.abs(cos * dx + sin * dy) > maxX + 1e-6 ||
      Math.abs(cos * dy - sin * dx) > maxY + 1e-6;
  }));
  return { uncovered, upscaled: scale * height > 1.001 };
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function makePhoto(image, editing, pixels) {
  const [width, height] = pixels;
  const photo = makeCanvas(width, height);
  const ctx = photo.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  if (image) drawPortrait(ctx, image, editing, photo, width / 2, height / 2);
  else drawPlaceholder(ctx, width, height);
  return photo;
}

function drawPlaceholder(ctx, width, height) {
  ctx.fillStyle = "#e6edf4";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#acbbcd";
  ctx.beginPath();
  ctx.ellipse(width * .5, height * .36, width * .15, height * .15, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(width * .2, height * .82);
  ctx.bezierCurveTo(width * .2, height * .48, width * .8, height * .48, width * .8, height * .82);
  ctx.fill();
}

function sheetLayout(photo, orientation, margins) {
  const margin = margins === "safe" ? 56 : 28;
  const gap = margins === "safe" ? 30 : 20;
  function fit(width, height) {
    const cols = Math.floor((width - margin * 2 + gap) / (photo.width + gap));
    const rows = Math.floor((height - margin * 2 + gap) / (photo.height + gap));
    return { width, height, cols, rows, count: cols * rows, gap };
  }
  const landscape = fit(1800, 1200);
  const portrait = fit(1200, 1800);
  if (orientation === "landscape") return landscape;
  if (orientation === "portrait") return portrait;
  return landscape.count >= portrait.count ? landscape : portrait;
}

function makeSheet(photo, layout, marks, thumbnail = false) {
  const { width, height, cols, rows, gap } = layout;
  const scale = thumbnail ? .45 : 1;
  const sheet = makeCanvas(Math.round(width * scale), Math.round(height * scale));
  const ctx = sheet.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  const left = Math.round((width - cols * (photo.width + gap) + gap) / 2);
  const top = Math.round((height - rows * (photo.height + gap) + gap) / 2);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = left + col * (photo.width + gap);
      const y = top + row * (photo.height + gap);
      ctx.drawImage(photo, x, y);
      if (marks === "none") continue;
      ctx.strokeStyle = "#8796a9";
      ctx.strokeRect(x - .5, y - .5, photo.width + 1, photo.height + 1);
      if (marks !== "marks") continue;
      const length = Math.min(12, gap / 2 - 2);
      ctx.beginPath();
      for (const dx of [-1, 1]) {
        for (const dy of [-1, 1]) {
          const cornerX = x + (dx === 1 ? photo.width : 0);
          const cornerY = y + (dy === 1 ? photo.height : 0);
          ctx.moveTo(cornerX, cornerY);
          ctx.lineTo(cornerX + dx * length, cornerY);
          ctx.moveTo(cornerX, cornerY);
          ctx.lineTo(cornerX, cornerY + dy * length);
        }
      }
      ctx.stroke();
    }
  }
  return sheet;
}

async function exportJpeg(canvas) {
  let quality = .96;
  let blob;
  do {
    blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob || blob.type !== "image/jpeg") throw new Error("JPEG encoder unavailable");
    quality -= .09;
  } while (blob.size > 4_999_960 && quality > .4);
  if (blob.size > 4_999_960) throw new Error("JPEG exceeds file limit");

  // Set JFIF density in dots per inch. Canvas may default to a different density.
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const jfif = [0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 1, 1, 44, 1, 44, 0, 0];
  const hasJfif = bytes[2] === 0xff && bytes[3] === 0xe0 &&
    jfif.slice(4, 9).every((byte, index) => bytes[index + 6] === byte);
  if (!hasJfif) {
    return new Blob([bytes.subarray(0, 2), new Uint8Array(jfif), bytes.subarray(2)], { type: "image/jpeg" });
  }
  const header = new DataView(bytes.buffer);
  header.setUint8(13, 1);
  header.setUint16(14, DPI);
  header.setUint16(16, DPI);
  return new Blob([bytes], { type: "image/jpeg" });
}
