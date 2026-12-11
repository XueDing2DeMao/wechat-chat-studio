let sharedAudioCtx: AudioContext | null = null;
let cachedNotifyBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export async function loadWeChatNotifyBuffer(ctx?: AudioContext): Promise<AudioBuffer | null> {
  if (cachedNotifyBuffer && !ctx) return cachedNotifyBuffer;
  try {
    const audioCtx = ctx || getAudioContext();
    const res = await fetch('/wechat-assets/audio/wechat_notify.wav');
    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
    if (!ctx) cachedNotifyBuffer = decoded;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Plays the real official WeChat notification sound extracted from local WeChat.app,
 * with a clean Web Audio chime fallback if audio buffer isn't available.
 */
export async function playWeChatNotifySound(
  targetCtx?: AudioContext,
  destination?: AudioNode
): Promise<void> {
  try {
    const ctx = targetCtx || getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const buf = await loadWeChatNotifyBuffer(targetCtx);
    const out = destination || ctx.destination;
    if (buf) {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.65;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(out);
      src.start();
      return;
    }

    // Fallback subtle dual-tone chime
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.2);
  } catch {
    // Audio playback may be blocked prior to user gesture
  }
}
