import React, { useMemo, useState } from 'react';
import { FileCode2, PlusCircle, Replace, Sparkles } from 'lucide-react';
import { ChatMessage, ChatUser } from '../../types/chat';
import { parseBulkScript, SAMPLE_BULK_SCRIPT } from '../../utils/bulkImport';

interface Props {
  users: ChatUser[];
  selfUserId: string;
  onImport: (messages: ChatMessage[], mode: 'append' | 'replace') => void;
}

export const BulkImportPanel: React.FC<Props> = ({ users, selfUserId, onImport }) => {
  const [script, setScript] = useState(SAMPLE_BULK_SCRIPT);

  const parsed = useMemo(
    () => parseBulkScript(script, users, selfUserId),
    [script, users, selfUserId]
  );

  return (
    <div className="space-y-3 text-xs">
      <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 space-y-1">
        <div className="font-semibold flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          推文模式 · 文本一键生成对话
        </div>
        <p className="text-[11px] leading-relaxed text-emerald-800/90">
          每行一条消息，支持 <code className="bg-white/80 px-1 rounded">我：</code>
          <code className="bg-white/80 px-1 rounded ml-1">对方：</code>
          <code className="bg-white/80 px-1 rounded ml-1">角色名：</code>
          <code className="bg-white/80 px-1 rounded ml-1">时间：</code>
          <code className="bg-white/80 px-1 rounded ml-1">系统：</code>，也支持{' '}
          <code className="bg-white/80 px-1 rounded">[语音] 8 | 转文字</code>、
          <code className="bg-white/80 px-1 rounded">[红包] 祝福语</code>、
          <code className="bg-white/80 px-1 rounded">[转账] 88 | 备注 | 已收款</code>、
          <code className="bg-white/80 px-1 rounded">[撤回]</code>、
          <code className="bg-white/80 px-1 rounded">[通话] 视频 03:20</code>。
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-slate-600 flex items-center gap-1">
            <FileCode2 className="w-3.5 h-3.5" />
            对话脚本
          </span>
          <button
            type="button"
            onClick={() => setScript(SAMPLE_BULK_SCRIPT)}
            className="text-[11px] text-emerald-700 hover:underline"
          >
            填入示例脚本
          </button>
        </div>
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={11}
          placeholder="粘贴你的聊天台词..."
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span>
          已识别 <strong className="text-emerald-700">{parsed.messages.length}</strong> 条消息
        </span>
        {parsed.warnings.length > 0 && (
          <span className="text-amber-600">{parsed.warnings.length} 条提示</span>
        )}
      </div>

      {parsed.warnings.length > 0 && (
        <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] space-y-0.5 max-h-[72px] overflow-y-auto">
          {parsed.warnings.map((w, i) => (
            <div key={i}>{w}</div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={parsed.messages.length === 0}
          onClick={() => onImport(parsed.messages, 'append')}
          className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-medium transition"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          追加到末尾
        </button>
        <button
          type="button"
          disabled={parsed.messages.length === 0}
          onClick={() => onImport(parsed.messages, 'replace')}
          className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-medium transition"
        >
          <Replace className="w-3.5 h-3.5" />
          覆盖当前对话
        </button>
      </div>
    </div>
  );
};
