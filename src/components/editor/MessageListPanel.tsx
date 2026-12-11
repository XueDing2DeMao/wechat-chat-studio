import React, { useState } from 'react';
import { ArrowDown, ArrowUp, CheckSquare, GripVertical, Square, Trash2 } from 'lucide-react';
import { ChatMessage, ChatUser } from '../../types/chat';

interface Props {
  messages: ChatMessage[];
  users: ChatUser[];
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
  onMoveMessage: (id: string, dir: -1 | 1) => void;
  onReorderMessage: (fromId: string, toId: string, position: 'before' | 'after') => void;
  onDeleteMessages: (ids: string[]) => void;
  onClearAll: () => void;
}

function summarizeMessage(m: ChatMessage): string {
  switch (m.type) {
    case 'text':
      return m.content || '(空文本)';
    case 'image':
      return '[图片]';
    case 'voice':
      return `[语音 ${m.voiceDuration || 5}"] ${m.voiceTranscript || ''}`;
    case 'redPacket':
      return `[红包] ${m.redPacketWish || ''}`;
    case 'transfer':
      return `[转账] ¥${m.transferAmount || '0.00'}`;
    case 'system':
      return `[系统] ${m.content}`;
    case 'call':
      return `[${m.callType === 'video' ? '视频通话' : '语音通话'}]`;
    case 'file':
      return `[文件] ${m.fileName || ''}`;
    case 'location':
      return `[位置] ${m.locationTitle || ''}`;
    case 'card':
      return `[名片] ${m.cardName || ''}`;
    case 'link': {
      const label =
        m.shareKind === 'music' || m.shareKind === 'musicVideo'
          ? '音乐'
          : m.shareKind === 'miniprogram'
            ? '小程序'
            : m.shareKind === 'video'
              ? '视频链接'
              : '链接';
      return `[${label}] ${m.linkTitle || ''}`;
    }
    default:
      return m.content;
  }
}

export const MessageListPanel: React.FC<Props> = ({
  messages,
  users,
  selectedMessageId,
  onSelectMessage,
  onMoveMessage,
  onReorderMessage,
  onDeleteMessages,
  onClearAll,
}) => {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; pos: 'before' | 'after' } | null>(null);
  const userMap = new Map(users.map((u) => [u.id, u]));

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    if (checkedIds.length === messages.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(messages.map((m) => m.id));
    }
  };

  return (
    <div className="space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
        >
          {checkedIds.length === messages.length && messages.length > 0 ? (
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Square className="w-3.5 h-3.5" />
          )}
          全选 ({messages.length})
        </button>

        <div className="flex items-center gap-1.5">
          {checkedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onDeleteMessages(checkedIds);
                setCheckedIds([]);
              }}
              className="px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium"
            >
              删除选中 ({checkedIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClearAll();
              setCheckedIds([]);
            }}
            className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
          >
            清空全部
          </button>
        </div>
      </div>

      <div className="space-y-1.5 max-h-[540px] overflow-y-auto thin-scrollbar pr-0.5">
        {messages.map((m, idx) => {
          const sender = userMap.get(m.senderId);
          const isChecked = checkedIds.includes(m.id);
          const isSelected = selectedMessageId === m.id;
          const isDropBefore = dropTarget?.id === m.id && dropTarget.pos === 'before';
          const isDropAfter = dropTarget?.id === m.id && dropTarget.pos === 'after';
          return (
            <div
              key={m.id}
              draggable
              onDragStart={(e) => {
                setDraggingId(m.id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', m.id);
              }}
              onDragOver={(e) => {
                if (!draggingId || draggingId === m.id) return;
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                setDropTarget((prev) =>
                  prev?.id === m.id && prev.pos === pos ? prev : { id: m.id, pos }
                );
              }}
              onDrop={(e) => {
                e.preventDefault();
                const fromId = draggingId || e.dataTransfer.getData('text/plain');
                if (fromId && fromId !== m.id) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                  onReorderMessage(fromId, m.id, pos);
                }
                setDraggingId(null);
                setDropTarget(null);
              }}
              onDragEnd={() => {
                setDraggingId(null);
                setDropTarget(null);
              }}
              onClick={() => onSelectMessage(m.id)}
              className={`relative flex items-center gap-2 p-2 rounded-lg border cursor-grab active:cursor-grabbing transition ${
                draggingId === m.id ? 'opacity-40' : ''
              } ${
                isSelected
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              } ${isDropBefore ? 'border-t-2 border-t-emerald-500' : ''} ${
                isDropAfter ? 'border-b-2 border-b-emerald-500' : ''
              }`}
            >
              <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCheck(m.id);
                }}
                className="text-slate-400 hover:text-emerald-600 shrink-0"
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
              </button>

              {m.type !== 'system' && sender && (
                <img
                  src={sender.avatar}
                  alt={sender.name}
                  className="w-6 h-6 rounded object-cover shrink-0"
                />
              )}

              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-slate-400 truncate">
                  #{idx + 1} · {m.type === 'system' ? '系统消息' : sender?.name || '未知'}
                </div>
                <div className="text-xs text-slate-800 truncate">{summarizeMessage(m)}</div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => onMoveMessage(m.id, -1)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveMessage(m.id, 1)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteMessages([m.id])}
                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
