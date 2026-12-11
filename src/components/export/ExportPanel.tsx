import React from 'react';
import {
  Camera,
  Download,
  Film,
  FolderDown,
  FolderUp,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ExportSettings } from '../../types/chat';

interface Props {
  settings: ExportSettings;
  isExporting: boolean;
  progress: number;
  progressLabel: string;
  onChangeSettings: (patch: Partial<ExportSettings>) => void;
  onExportCurrentPng: () => void;
  onExportLongPng: () => void;
  onExportGif: () => void;
  onExportVideo: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetDemo: () => void;
}

export const ExportPanel: React.FC<Props> = ({
  settings,
  isExporting,
  progress,
  progressLabel,
  onChangeSettings,
  onExportCurrentPng,
  onExportLongPng,
  onExportGif,
  onExportVideo,
  onExportJson,
  onImportJson,
  onResetDemo,
}) => {
  return (
    <div className="space-y-4 text-xs">
      {/* Progress Banner */}
      {isExporting && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900 font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
            <span className="truncate">{progressLabel || '正在导出...'}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-emerald-200 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${Math.max(5, progress)}%` }}
            />
          </div>
        </div>
      )}

      {/* Static Screenshots */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-emerald-600" />
            高清图片导出
          </span>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            {([2, 3] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => onChangeSettings({ pixelRatio: ratio })}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition ${
                  settings.pixelRatio === ratio
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {ratio}x
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={onExportCurrentPng}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white font-medium transition"
          >
            <Download className="w-3.5 h-3.5" />
            导出当前屏截图 (PNG)
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={onExportLongPng}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white font-medium transition"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            导出整段对话长截图 (PNG)
          </button>
        </div>
      </div>

      {/* Video & GIF Animation Export */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
          <Film className="w-4 h-4 text-emerald-600" />
          动态视频 / GIF 导出
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => onChangeSettings({ animationMode: 'pop' })}
            className={`py-1.5 rounded-lg text-xs font-medium transition ${
              settings.animationMode === 'pop'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            逐条弹出模式
          </button>
          <button
            type="button"
            onClick={() => onChangeSettings({ animationMode: 'scroll' })}
            className={`py-1.5 rounded-lg text-xs font-medium transition ${
              settings.animationMode === 'scroll'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            平滑滚动模式
          </button>
        </div>

        {settings.animationMode === 'pop' ? (
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>每条消息弹出间隔</span>
                <span className="font-semibold text-slate-800">
                  {(settings.popIntervalMs / 1000).toFixed(1)} 秒
                </span>
              </div>
              <input
                type="range"
                min={400}
                max={2500}
                step={100}
                value={settings.popIntervalMs}
                onChange={(e) => onChangeSettings({ popIntervalMs: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>

            <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.playSound}
                onChange={(e) => onChangeSettings({ playSound: e.target.checked })}
                className="accent-emerald-600"
              />
              <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
              视频嵌入微信消息提示音
            </label>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>滚动速度</span>
                <span className="font-semibold text-slate-800">
                  {settings.scrollSpeedPxPerSec} px/s
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={360}
                step={20}
                value={settings.scrollSpeedPxPerSec}
                onChange={(e) => onChangeSettings({ scrollSpeedPxPerSec: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>GIF 帧率</span>
                <span className="font-semibold text-slate-800">{settings.gifFps} FPS</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {([8, 12, 15] as const).map((fps) => (
                  <button
                    key={fps}
                    type="button"
                    onClick={() => onChangeSettings({ gifFps: fps })}
                    className={`py-1 rounded-lg border text-[11px] ${
                      settings.gifFps === fps
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {fps} FPS
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 pt-1">
          <button
            type="button"
            disabled={isExporting}
            onClick={onExportVideo}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-45 text-white font-medium shadow-sm transition"
          >
            <Film className="w-3.5 h-3.5" />
            生成高清视频 (MP4 / WebM)
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={onExportGif}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-45 text-slate-800 font-medium transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            生成动态 GIF
          </button>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
        <div className="font-semibold text-slate-800">数据备份与恢复</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
          >
            <FolderDown className="w-3.5 h-3.5" />
            导出 JSON
          </button>
          <label className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer transition">
            <FolderUp className="w-3.5 h-3.5" />
            导入恢复
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJson(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="w-full flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
        >
          <RotateCcw className="w-3 h-3" />
          恢复默认演示对话
        </button>
      </div>

      <p className="text-[11px] text-slate-400 leading-relaxed px-1">
        免责声明：本工具仅用于短视频段子、影视道具、UI 原型展示等合法合规创作场景，请勿用于欺诈或违法用途。
      </p>
    </div>
  );
};
