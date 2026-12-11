import { toCanvas, toPng } from 'html-to-image';
import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import { ChatMessage, ExportSettings } from '../types/chat';
import { loadWeChatNotifyBuffer } from './sound';

export interface ExportArtifact {
  kind: 'image' | 'gif' | 'video';
  url: string;
  filename: string;
  sizeBytes: number;
  mimeType: string;
}

export interface ProgressReporter {
  (progress: number, label: string): void;
}

export function waitFrames(count = 2): Promise<void> {
  return new Promise((resolve) => {
    let left = count;
    const tick = () => {
      left -= 1;
      if (left <= 0) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForImagesLoaded(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const done = () => {
          img.removeEventListener('load', done);
          img.removeEventListener('error', done);
          resolve();
        };
        img.addEventListener('load', done);
        img.addEventListener('error', done);
        setTimeout(done, 2500);
      });
    })
  );
}

/**
 * html-to-image clones the DOM into an SVG foreignObject, which resets `scrollTop` to 0!
 * This helper translates the inner message column upward by the exact scroll offset
 * (either preserving current viewport scroll or forcing bottom-pinned scroll for pop-in frames)
 * while clipping via `overflow: hidden` so captured PNG/GIF/Video frames show the latest messages!
 */
async function withCapturedScrollOffset<T>(
  element: HTMLElement,
  forceScrollBottom: boolean,
  fn: () => Promise<T>
): Promise<T> {
  await waitForImagesLoaded(element);
  await waitFrames(2);

  const scrollBox = element.querySelector<HTMLElement>('[data-chat-scroll-box="true"]');
  const scrollInner = element.querySelector<HTMLElement>('[data-chat-scroll-inner="true"]');

  if (!scrollBox || !scrollInner) {
    return fn();
  }

  const savedScrollTop = scrollBox.scrollTop;
  const savedOverflow = scrollBox.style.overflow;
  const savedMarginTop = scrollInner.style.marginTop;

  const maxScroll = Math.max(0, scrollBox.scrollHeight - scrollBox.clientHeight);
  const targetOffset = forceScrollBottom ? maxScroll : Math.min(savedScrollTop, maxScroll);

  scrollBox.scrollTop = 0;
  scrollBox.style.overflow = 'hidden';
  if (targetOffset > 0) {
    scrollInner.style.marginTop = `-${targetOffset}px`;
  }

  try {
    await waitFrames(2);
    return await fn();
  } finally {
    scrollInner.style.marginTop = savedMarginTop;
    scrollBox.style.overflow = savedOverflow;
    scrollBox.scrollTop = forceScrollBottom ? maxScroll : savedScrollTop;
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(',');
  const mime = meta.match(/data:([^;]+)/)?.[1] || 'image/png';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function timestampSlug(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

export async function exportPngFromElement(
  element: HTMLElement,
  pixelRatio: number,
  prefix: string,
  preserveScroll = true
): Promise<ExportArtifact> {
  const capture = async () => {
    await waitFrames(2);
    return toPng(element, {
      pixelRatio,
      cacheBust: true,
    });
  };
  const dataUrl = preserveScroll
    ? await withCapturedScrollOffset(element, false, capture)
    : await (async () => {
        await waitForImagesLoaded(element);
        await waitFrames(2);
        return capture();
      })();
  const blob = dataUrlToBlob(dataUrl);
  const url = URL.createObjectURL(blob);
  return {
    kind: 'image',
    url,
    filename: `${prefix}_${timestampSlug()}.png`,
    sizeBytes: blob.size,
    mimeType: 'image/png',
  };
}

function pickSupportedVideoMime(): { mimeType: string; ext: string } {
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}

/**
 * Helper to draw a scrolled frame from a full-height capture canvas,
 * keeping top bar (status + header) and bottom bar (input) pinned cleanly!
 */
function drawScrolledFrame(
  ctx: CanvasRenderingContext2D,
  fullCanvas: HTMLCanvasElement,
  outW: number,
  outH: number,
  topPinnedPx: number,
  bottomPinnedPx: number,
  scrollY: number
) {
  ctx.clearRect(0, 0, outW, outH);
  const midH = Math.max(1, outH - topPinnedPx - bottomPinnedPx);
  const fullMidH = Math.max(1, fullCanvas.height - topPinnedPx - bottomPinnedPx);
  const maxScroll = Math.max(0, fullMidH - midH);
  const clampedScroll = Math.max(0, Math.min(maxScroll, scrollY));

  // 1. Middle scrollable strip
  ctx.drawImage(
    fullCanvas,
    0,
    topPinnedPx + clampedScroll,
    fullCanvas.width,
    Math.min(midH, fullMidH),
    0,
    topPinnedPx,
    outW,
    Math.min(midH, fullMidH)
  );

  // 2. Top pinned bar
  if (topPinnedPx > 0) {
    ctx.drawImage(
      fullCanvas,
      0,
      0,
      fullCanvas.width,
      topPinnedPx,
      0,
      0,
      outW,
      topPinnedPx
    );
  }

  // 3. Bottom pinned bar
  if (bottomPinnedPx > 0) {
    ctx.drawImage(
      fullCanvas,
      0,
      fullCanvas.height - bottomPinnedPx,
      fullCanvas.width,
      bottomPinnedPx,
      0,
      outH - bottomPinnedPx,
      outW,
      bottomPinnedPx
    );
  }
}

export async function exportGif(
  element: HTMLElement,
  messages: ChatMessage[],
  settings: ExportSettings,
  setVisibleCount: (n: number | null) => void,
  setFullLengthMode: (v: boolean) => void,
  onProgress: ProgressReporter
): Promise<ExportArtifact> {
  const gif = GIFEncoder();
  const baseW = Math.round(element.offsetWidth) || 390;
  const baseH = Math.round(element.offsetHeight) || 844;
  // Cap GIF max dimension cleanly so macOS 860px windows encode rapidly
  const gifScale = baseW > 600 ? 640 / baseW : 1;
  const outW = Math.round(baseW * gifScale);
  const outH = Math.round(baseH * gifScale);
  const isWideDesktop = baseW > 500;
  const workCanvas = document.createElement('canvas');
  workCanvas.width = outW;
  workCanvas.height = outH;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;

  if (settings.animationMode === 'pop') {
    const total = Math.max(1, messages.length);
    for (let i = 1; i <= total; i++) {
      onProgress(Math.round(((i - 1) / total) * 85), `正在渲染第 ${i}/${total} 条消息帧...`);
      setVisibleCount(i);
      await waitFrames(2);
      const frameCanvas = await withCapturedScrollOffset(element, true, () =>
        toCanvas(element, {
          pixelRatio: gifScale,
          cacheBust: true,
          width: baseW,
          height: baseH,
        })
      );
      ctx.clearRect(0, 0, outW, outH);
      ctx.drawImage(frameCanvas, 0, 0, outW, outH);
      const { data } = ctx.getImageData(0, 0, outW, outH);
      const palette = quantize(data, 256);
      const index = applyPalette(data, palette);
      const delay = i === total ? Math.round(settings.popIntervalMs * 1.8) : settings.popIntervalMs;
      gif.writeFrame(index, outW, outH, { palette, delay });
    }
    setVisibleCount(null);
  } else {
    // Scroll mode GIF
    onProgress(15, '正在渲染整段对话长图...');
    setFullLengthMode(true);
    await waitFrames(4);
    const fullCanvas = await toCanvas(element, {
      pixelRatio: gifScale,
      cacheBust: true,
    });
    setFullLengthMode(false);
    await waitFrames(2);

    const topPinned = isWideDesktop
      ? Math.round(52 * gifScale)
      : Math.min(100, Math.round(fullCanvas.height * 0.12));
    const bottomPinned = isWideDesktop
      ? Math.round(144 * gifScale)
      : Math.min(82, Math.round(fullCanvas.height * 0.1));
    const maxScroll = Math.max(0, fullCanvas.height - outH);
    const durationSec = Math.max(1.5, maxScroll / Math.max(60, settings.scrollSpeedPxPerSec * gifScale));
    const totalFrames = Math.max(10, Math.min(140, Math.round(durationSec * settings.gifFps)));
    const delayMs = Math.round(1000 / settings.gifFps);

    for (let f = 0; f < totalFrames; f++) {
      onProgress(
        20 + Math.round((f / totalFrames) * 75),
        `正在编码滚动 GIF 帧 (${f + 1}/${totalFrames})...`
      );
      const t = totalFrames <= 1 ? 1 : f / (totalFrames - 1);
      const scrollY = maxScroll * t;
      drawScrolledFrame(ctx, fullCanvas, outW, outH, topPinned, bottomPinned, scrollY);
      const { data } = ctx.getImageData(0, 0, outW, outH);
      const palette = quantize(data, 256);
      const index = applyPalette(data, palette);
      const delay = f === totalFrames - 1 ? 1200 : f === 0 ? 500 : delayMs;
      gif.writeFrame(index, outW, outH, { palette, delay });
    }
  }

  onProgress(98, '正在封装 GIF 文件...');
  gif.finish();
  const bytes = gif.bytes();
  const blob = new Blob([bytes], { type: 'image/gif' });
  const url = URL.createObjectURL(blob);
  return {
    kind: 'gif',
    url,
    filename: `wechat_chat_${timestampSlug()}.gif`,
    sizeBytes: blob.size,
    mimeType: 'image/gif',
  };
}

export async function exportVideo(
  element: HTMLElement,
  messages: ChatMessage[],
  settings: ExportSettings,
  setVisibleCount: (n: number | null) => void,
  setFullLengthMode: (v: boolean) => void,
  onProgress: ProgressReporter
): Promise<ExportArtifact> {
  const baseW = Math.round(element.offsetWidth) || 390;
  const baseH = Math.round(element.offsetHeight) || 844;
  const isWideDesktop = baseW > 500;
  const scale = isWideDesktop ? 1.5 : 2;
  const outW = Math.round(baseW * scale);
  const outH = Math.round(baseH * scale);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  const { mimeType, ext } = pickSupportedVideoMime();

  // Optional audio track with real WeChat notification WAV!
  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let notifyBuffer: AudioBuffer | null = null;
  const stream = canvas.captureStream(30);

  if (settings.playSound && settings.animationMode === 'pop') {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      audioDest = audioCtx.createMediaStreamDestination();
      notifyBuffer = await loadWeChatNotifyBuffer(audioCtx);
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0.00001;
      const osc = audioCtx.createOscillator();
      osc.connect(silentGain);
      silentGain.connect(audioDest);
      osc.start();
      audioDest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch {
      audioCtx = null;
      audioDest = null;
    }
  }

  const triggerNotifyAudio = () => {
    if (!audioCtx || !audioDest) return;
    try {
      if (notifyBuffer) {
        const src = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        gain.gain.value = 0.7;
        src.buffer = notifyBuffer;
        src.connect(gain);
        gain.connect(audioDest);
        src.start();
      }
    } catch {
      // ignore
    }
  };

  if (settings.animationMode === 'pop') {
    const total = Math.max(1, messages.length);
    const capturedFrames: HTMLCanvasElement[] = [];

    for (let i = 1; i <= total; i++) {
      onProgress(Math.round(((i - 1) / total) * 55), `正在高清渲染第 ${i}/${total} 条消息...`);
      setVisibleCount(i);
      await waitFrames(2);
      const frame = await withCapturedScrollOffset(element, true, () =>
        toCanvas(element, {
          pixelRatio: scale,
          cacheBust: true,
          width: baseW,
          height: baseH,
        })
      );
      capturedFrames.push(frame);
    }
    setVisibleCount(null);

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start(100);

    for (let i = 0; i < capturedFrames.length; i++) {
      onProgress(
        55 + Math.round(((i + 1) / capturedFrames.length) * 42),
        `正在录制第 ${i + 1}/${capturedFrames.length} 条弹出动画...`
      );
      const frame = capturedFrames[i];
      const msg = messages[i];
      if (msg && msg.type !== 'system') {
        triggerNotifyAudio();
      }
      ctx.clearRect(0, 0, outW, outH);
      ctx.drawImage(frame, 0, 0, outW, outH);
      const holdMs = i === capturedFrames.length - 1 ? Math.max(1400, settings.popIntervalMs) : settings.popIntervalMs;
      await sleep(holdMs);
    }

    recorder.stop();
    await stopped;
    if (audioCtx) {
      audioCtx.close().catch(() => {});
    }

    const blob = new Blob(chunks, { type: mimeType });
    return {
      kind: 'video',
      url: URL.createObjectURL(blob),
      filename: `wechat_chat_pop_${timestampSlug()}.${ext}`,
      sizeBytes: blob.size,
      mimeType,
    };
  }

  // Smooth Scroll Video Mode
  onProgress(15, '正在渲染高清整段长图...');
  setFullLengthMode(true);
  await waitFrames(4);
  const fullCanvas = await toCanvas(element, {
    pixelRatio: scale,
    cacheBust: true,
  });
  setFullLengthMode(false);
  await waitFrames(2);

  const topPinned = isWideDesktop
    ? Math.round(52 * scale)
    : Math.min(96 * scale, Math.round(fullCanvas.height * 0.14));
  const bottomPinned = isWideDesktop
    ? Math.round(144 * scale)
    : Math.min(78 * scale, Math.round(fullCanvas.height * 0.1));
  const maxScroll = Math.max(0, fullCanvas.height - outH);
  const scrollDurationMs = Math.max(
    2200,
    (maxScroll / (Math.max(60, settings.scrollSpeedPxPerSec) * scale)) * 1000
  );

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 5_000_000,
  });
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  drawScrolledFrame(ctx, fullCanvas, outW, outH, topPinned, bottomPinned, 0);
  recorder.start(100);
  await sleep(500);

  const startTime = performance.now();
  await new Promise<void>((resolve) => {
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / scrollDurationMs);
      onProgress(25 + Math.round(progress * 70), `正在录制高清滚动视频 (${Math.round(progress * 100)}%)...`);
      drawScrolledFrame(ctx, fullCanvas, outW, outH, topPinned, bottomPinned, maxScroll * progress);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(step);
  });

  await sleep(900);
  recorder.stop();
  await stopped;
  if (audioCtx) {
    audioCtx.close().catch(() => {});
  }

  const blob = new Blob(chunks, { type: mimeType });
  return {
    kind: 'video',
    url: URL.createObjectURL(blob),
    filename: `wechat_chat_scroll_${timestampSlug()}.${ext}`,
    sizeBytes: blob.size,
    mimeType,
  };
}
