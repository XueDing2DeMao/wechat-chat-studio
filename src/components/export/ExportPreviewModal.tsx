import React from 'react';
import { Download, X } from 'lucide-react';
import { ExportArtifact } from '../../utils/exporter';

interface Props {
  artifact: ExportArtifact | null;
  onClose: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const ExportPreviewModal: React.FC<Props> = ({ artifact, onClose }) => {
  if (!artifact) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = artifact.url;
    a.download = artifact.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">导出完成 · 预览与下载</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {artifact.filename} · {formatBytes(artifact.sizeBytes)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 bg-slate-100 flex-1 overflow-y-auto flex items-center justify-center">
          {artifact.kind === 'video' ? (
            <video
              src={artifact.url}
              controls
              autoPlay
              loop
              className="max-h-[60vh] rounded-xl shadow-lg bg-black"
            />
          ) : (
            <img
              src={artifact.url}
              alt="导出预览"
              className="max-h-[60vh] max-w-full rounded-xl shadow-lg object-contain"
            />
          )}
        </div>

        <div className="p-3.5 border-t border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            关闭
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            保存到本地
          </button>
        </div>
      </div>
    </div>
  );
};
