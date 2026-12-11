import React, { useEffect, useRef, useState } from 'react';
import {
  FileCode2,
  ListChecks,
  MessageSquarePlus,
  Monitor,
  Moon,
  Palette,
  Pause,
  Play,
  Smartphone,
  Sun,
  User,
  Users,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AppearanceSettings,
  ChatMessage,
  ChatMode,
  ChatProjectData,
  ChatUser,
  CustomAvatarItem,
  ExportSettings,
} from './types/chat';
import {
  DEFAULT_EXPORT_SETTINGS,
  DEFAULT_PROJECT,
  loadProjectFromStorage,
  saveProjectToStorage,
} from './data/defaults';
import { WeChatPhonePreview } from './components/phone/WeChatPhonePreview';
import { MacWeChatPreview } from './components/macos/MacWeChatPreview';
import { MessageComposer } from './components/editor/MessageComposer';
import { UsersManager } from './components/editor/UsersManager';
import { AppearancePanel } from './components/editor/AppearancePanel';
import { BulkImportPanel } from './components/editor/BulkImportPanel';
import { MessageListPanel } from './components/editor/MessageListPanel';
import { ExportPanel } from './components/export/ExportPanel';
import { ExportPreviewModal } from './components/export/ExportPreviewModal';
import {
  ExportArtifact,
  exportGif,
  exportPngFromElement,
  exportVideo,
  waitFrames,
} from './utils/exporter';
import { playWeChatNotifySound } from './utils/sound';

type LeftTab = 'composer' | 'users' | 'appearance' | 'bulk' | 'list';

export function App() {
  const [project, setProject] = useState<ChatProjectData>(() => loadProjectFromStorage());
  const [activeTab, setActiveTab] = useState<LeftTab>('composer');
  const [activeSenderId, setActiveSenderId] = useState<string>(() => {
    const initial = loadProjectFromStorage();
    return initial.selfUserId;
  });
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(() => {
    const initial = loadProjectFromStorage();
    return initial.appearance.platform === 'macos' ? 0.72 : 0.88;
  });

  // Live playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number | null>(null);
  const [liveSound, setLiveSound] = useState(true);

  // Export state
  const [exportSettings, setExportSettings] = useState<ExportSettings>(DEFAULT_EXPORT_SETTINGS);
  const [isExporting, setIsExporting] = useState(false);
  const [fullLengthMode, setFullLengthMode] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportLabel, setExportLabel] = useState('');
  const [exportArtifact, setExportArtifact] = useState<ExportArtifact | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const captureRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const playbackTimerRef = useRef<number | null>(null);

  // Persist to localStorage automatically
  useEffect(() => {
    saveProjectToStorage(project);
  }, [project]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const resolvedSinglePeerId =
    project.singlePeerId &&
    project.singlePeerId !== project.selfUserId &&
    project.users.some((u) => u.id === project.singlePeerId)
      ? project.singlePeerId
      : project.users.find((u) => u.id !== project.selfUserId)?.id || project.selfUserId;

  const resolvedGroupMemberIds = (() => {
    const validIds = new Set(project.users.map((u) => u.id));
    const base = (project.groupMemberIds || project.users.map((u) => u.id)).filter((id) =>
      validIds.has(id)
    );
    return Array.from(new Set([project.selfUserId, ...base]));
  })();

  // Always keep displayed group member count 1:1 synced with actual group members
  const syncedAppearance: AppearanceSettings = {
    ...project.appearance,
    groupMemberCount: resolvedGroupMemberIds.length,
  };
  // Speakers available in the current conversation (2 in single mode, actual members in group mode)
  const activeChatUsers: ChatUser[] = (() => {
    if (project.appearance.chatMode === 'single') {
      const self = project.users.find((u) => u.id === project.selfUserId);
      const peer = project.users.find((u) => u.id === resolvedSinglePeerId);
      return [self, peer].filter(
        (u, idx, arr): u is ChatUser => Boolean(u) && arr.findIndex((x) => x?.id === u?.id) === idx
      );
    }
    const memberSet = new Set(resolvedGroupMemberIds);
    return project.users.filter((u) => memberSet.has(u.id));
  })();

  // Tab shortcut to quickly cycle speaker when on composer tab
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || activeTab !== 'composer' || selectedMessageId) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
      e.preventDefault();
      setActiveSenderId((curr) => {
        const list = activeChatUsers.length > 0 ? activeChatUsers : project.users;
        const idx = list.findIndex((u) => u.id === curr);
        const next = list[(idx + 1) % list.length];
        return next ? next.id : curr;
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, selectedMessageId, activeChatUsers, project.users]);

  // Live playback timer
  useEffect(() => {
    if (!isPlaying) {
      if (playbackTimerRef.current) {
        clearTimeout(playbackTimerRef.current);
        playbackTimerRef.current = null;
      }
      return;
    }

    const total = project.messages.length;
    if (total === 0) {
      setIsPlaying(false);
      setVisibleCount(null);
      return;
    }

    const current = visibleCount ?? 0;
    if (current >= total) {
      playbackTimerRef.current = window.setTimeout(() => {
        setIsPlaying(false);
        setVisibleCount(null);
      }, 1200);
      return;
    }

    const delay = current === 0 ? 150 : exportSettings.popIntervalMs;
    playbackTimerRef.current = window.setTimeout(() => {
      const nextCount = current + 1;
      setVisibleCount(nextCount);
      const nextMsg = project.messages[nextCount - 1];
      if (liveSound && nextMsg && nextMsg.type !== 'system') {
        playWeChatNotifySound();
      }
    }, delay);

    return () => {
      if (playbackTimerRef.current) clearTimeout(playbackTimerRef.current);
    };
  }, [isPlaying, visibleCount, project.messages, exportSettings.popIntervalMs, liveSound]);

  const selectedMessage =
    project.messages.find((m) => m.id === selectedMessageId) || null;

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    if (patch.chatMode && patch.chatMode !== project.appearance.chatMode) {
      handleSwitchChatMode(patch.chatMode);
      return;
    }
    setProject((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
    if (patch.platform === 'macos') {
      setZoom(0.72);
    } else if (patch.platform === 'ios') {
      setZoom(0.88);
    }
  };

  const handleSwitchChatMode = (mode: ChatMode) => {
    setProject((prev) => {
      const peer =
        prev.users.find((u) => u.id === prev.singlePeerId && u.id !== prev.selfUserId) ||
        prev.users.find((u) => u.id !== prev.selfUserId) ||
        prev.users[0];
      const validIds = new Set(prev.users.map((u) => u.id));
      const groupIds = Array.from(
        new Set([
          prev.selfUserId,
          ...(prev.groupMemberIds || prev.users.map((u) => u.id)).filter((id) => validIds.has(id)),
        ])
      );
      if (mode === 'single') {
        return {
          ...prev,
          singlePeerId: peer?.id,
          appearance: {
            ...prev.appearance,
            chatMode: 'single',
            chatTitle: peer?.name || prev.appearance.chatTitle,
            showOtherNickname: false,
          },
        };
      }
      const otherNames = prev.users
        .filter((u) => u.id !== prev.selfUserId && groupIds.includes(u.id))
        .map((u) => u.name);
      const isSingleNameTitle = prev.users.some((u) => u.name === prev.appearance.chatTitle);
      return {
        ...prev,
        groupMemberIds: groupIds,
        appearance: {
          ...prev.appearance,
          chatMode: 'group',
          chatTitle: isSingleNameTitle
            ? otherNames.slice(0, 3).join('、') || '微信群聊'
            : prev.appearance.chatTitle || '微信群聊',
          groupMemberCount: groupIds.length,
          showOtherNickname: true,
        },
      };
    });
    showToast(mode === 'single' ? '已切换为单人聊天模式' : '已切换为群聊模式');
  };

  const handleSelectSinglePeer = (peerId: string) => {
    setProject((prev) => {
      const peer = prev.users.find((u) => u.id === peerId);
      if (!peer || peerId === prev.selfUserId) return prev;
      // In single chat, cleanly align non-self messages to the chosen 1-on-1 peer
      const updatedMsgs = prev.messages.map((m) =>
        m.type !== 'system' && m.senderId !== prev.selfUserId ? { ...m, senderId: peerId } : m
      );
      return {
        ...prev,
        singlePeerId: peerId,
        messages: updatedMsgs,
        appearance: {
          ...prev.appearance,
          chatMode: 'single',
          chatTitle: peer.name,
          showOtherNickname: false,
        },
      };
    });
    if (activeSenderId !== project.selfUserId) {
      setActiveSenderId(peerId);
    }
    showToast('已切换单聊对象');
  };

  const handleCreateGroup = ({
    name,
    memberIds,
    clearMessages,
    addInviteNotice,
  }: {
    name: string;
    memberIds: string[];
    clearMessages: boolean;
    addInviteNotice: boolean;
  }) => {
    setProject((prev) => {
      const uniqueIds = Array.from(new Set([prev.selfUserId, ...memberIds]));
      const invitedNames = prev.users
        .filter((u) => u.id !== prev.selfUserId && uniqueIds.includes(u.id))
        .map((u) => `"${u.name}"`);
      const nextMessages: ChatMessage[] = clearMessages ? [] : [...prev.messages];
      if (addInviteNotice && invitedNames.length > 0) {
        nextMessages.push({
          id: `m-invite-${Date.now().toString(36)}`,
          type: 'system',
          senderId: prev.selfUserId,
          systemSubType: 'plain',
          content: `你邀请${invitedNames.join('、')}加入了群聊`,
        });
      }
      return {
        ...prev,
        groupMemberIds: uniqueIds,
        messages: nextMessages,
        appearance: {
          ...prev.appearance,
          chatMode: 'group',
          chatTitle: name,
          groupMemberCount: uniqueIds.length,
          showOtherNickname: true,
        },
      };
    });
    setSelectedMessageId(null);
    showToast(`已创建群聊「${name}」`);
  };

  const handleAddGroupMember = (userId: string) => {
    setProject((prev) => {
      const nextIds = Array.from(
        new Set([...(prev.groupMemberIds || [prev.selfUserId]), prev.selfUserId, userId])
      );
      return {
        ...prev,
        groupMemberIds: nextIds,
        appearance: {
          ...prev.appearance,
          groupMemberCount: nextIds.length,
        },
      };
    });
  };

  const handleRemoveGroupMember = (userId: string) => {
    setProject((prev) => {
      if (userId === prev.selfUserId) return prev;
      const current = prev.groupMemberIds || prev.users.map((u) => u.id);
      const nextIds = current.filter((id) => id !== userId);
      if (nextIds.length < 2) return prev;
      return {
        ...prev,
        groupMemberIds: nextIds,
        appearance: {
          ...prev.appearance,
          groupMemberCount: nextIds.length,
        },
      };
    });
  };

  const handleAddMessage = (
    payload: Omit<ChatMessage, 'id'>,
    insertMode: 'end' | 'above' | 'below' = 'end'
  ) => {
    const newMsg: ChatMessage = {
      ...payload,
      id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setProject((prev) => {
      const next = [...prev.messages];
      if (selectedMessageId && (insertMode === 'above' || insertMode === 'below')) {
        const idx = next.findIndex((m) => m.id === selectedMessageId);
        if (idx !== -1) {
          next.splice(insertMode === 'above' ? idx : idx + 1, 0, newMsg);
          return { ...prev, messages: next };
        }
      }
      next.push(newMsg);
      return { ...prev, messages: next };
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({
            top: scrollContainerRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }
      });
    });
  };

  const handleUpdateMessage = (id: string, patch: Partial<ChatMessage>) => {
    setProject((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    showToast('已更新消息');
  };

  const handleSwapSide = (id: string) => {
    setProject((prev) => {
      const other =
        prev.users.find((u) => u.id === prev.singlePeerId && u.id !== prev.selfUserId) ||
        prev.users.find((u) => u.id !== prev.selfUserId) ||
        prev.users[0];
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === id
            ? { ...m, senderId: m.senderId === prev.selfUserId ? other.id : prev.selfUserId }
            : m
        ),
      };
    });
  };

  const handleMoveMessage = (id: string, dir: -1 | 1) => {
    setProject((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === id);
      const targetIdx = idx + dir;
      if (idx === -1 || targetIdx < 0 || targetIdx >= prev.messages.length) return prev;
      const copy = [...prev.messages];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return { ...prev, messages: copy };
    });
  };

  const handleReorderMessage = (
    fromId: string,
    toId: string,
    position: 'before' | 'after'
  ) => {
    if (fromId === toId) return;
    setProject((prev) => {
      const fromIdx = prev.messages.findIndex((m) => m.id === fromId);
      const toIdx = prev.messages.findIndex((m) => m.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const copy = [...prev.messages];
      const [moved] = copy.splice(fromIdx, 1);
      const newToIdx = copy.findIndex((m) => m.id === toId);
      const insertIdx = position === 'before' ? newToIdx : newToIdx + 1;
      copy.splice(insertIdx, 0, moved);
      return { ...prev, messages: copy };
    });
  };

  const handleDuplicateMessage = (id: string) => {
    setProject((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === id);
      if (idx === -1) return prev;
      const clone: ChatMessage = {
        ...prev.messages[idx],
        id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const copy = [...prev.messages];
      copy.splice(idx + 1, 0, clone);
      return { ...prev, messages: copy };
    });
  };

  const handleDeleteMessages = (ids: string[]) => {
    const set = new Set(ids);
    setProject((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => !set.has(m.id)),
    }));
    if (selectedMessageId && set.has(selectedMessageId)) {
      setSelectedMessageId(null);
    }
  };

  const handleAddUser = (user: ChatUser, joinGroup = false) => {
    setProject((prev) => {
      const currentGroup = prev.groupMemberIds || prev.users.map((u) => u.id);
      const shouldJoin = joinGroup || prev.appearance.chatMode === 'group';
      const nextGroup = shouldJoin
        ? Array.from(new Set([...currentGroup, prev.selfUserId, user.id]))
        : currentGroup;
      return {
        ...prev,
        users: [...prev.users, user],
        groupMemberIds: nextGroup,
        appearance: shouldJoin
          ? {
              ...prev.appearance,
              groupMemberCount: nextGroup.length,
            }
          : prev.appearance,
      };
    });
    showToast(joinGroup ? `已新建「${user.name}」并加入群聊` : `已添加角色「${user.name}」`);
  };

  const handleUpdateUser = (id: string, patch: Partial<ChatUser>) => {
    setProject((prev) => {
      const updatedUsers = prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u));
      const wasMainOther =
        prev.appearance.chatMode === 'single' &&
        id !== prev.selfUserId &&
        prev.users.find((u) => u.id === id)?.name === prev.appearance.chatTitle;
      return {
        ...prev,
        users: updatedUsers,
        appearance:
          wasMainOther && patch.name
            ? { ...prev.appearance, chatTitle: patch.name }
            : prev.appearance,
      };
    });
  };

  const handleDeleteUser = (id: string) => {
    setProject((prev) => {
      if (prev.users.length <= 2) return prev;
      const remaining = prev.users.filter((u) => u.id !== id);
      const nextSelf = prev.selfUserId === id ? remaining[0].id : prev.selfUserId;
      const nextPeer =
        prev.singlePeerId === id
          ? remaining.find((u) => u.id !== nextSelf)?.id || nextSelf
          : prev.singlePeerId;
      const nextGroup = (prev.groupMemberIds || remaining.map((u) => u.id)).filter(
        (gid) => gid !== id && remaining.some((u) => u.id === gid)
      );
      const syncedGroupIds = Array.from(new Set([nextSelf, ...nextGroup]));
      return {
        ...prev,
        users: remaining,
        selfUserId: nextSelf,
        singlePeerId: nextPeer,
        groupMemberIds: syncedGroupIds,
        appearance: {
          ...prev.appearance,
          groupMemberCount: syncedGroupIds.length,
        },
      };
    });
  };

  const handleImportCustomAvatars = (items: CustomAvatarItem[]) => {
    setProject((prev) => ({
      ...prev,
      customAvatars: [...items, ...(prev.customAvatars || [])],
    }));
    showToast(`已导入 ${items.length} 个头像到自定义头像库`);
  };

  const handleDeleteCustomAvatar = (id: string) => {
    setProject((prev) => ({
      ...prev,
      customAvatars: (prev.customAvatars || []).filter((a) => a.id !== id),
    }));
  };

  const handleApplyAvatarsToAllUsers = (urls: string[]) => {
    if (urls.length === 0) return;
    setProject((prev) => ({
      ...prev,
      users: prev.users.map((u, idx) => ({
        ...u,
        avatar: urls[idx % urls.length],
      })),
    }));
    showToast('已使用自定义头像库替换所有角色头像');
  };

  const handleBulkImport = (msgs: ChatMessage[], mode: 'append' | 'replace') => {
    setProject((prev) => ({
      ...prev,
      messages: mode === 'replace' ? msgs : [...prev.messages, ...msgs],
    }));
    showToast(`已${mode === 'replace' ? '覆盖导入' : '追加'} ${msgs.length} 条对话`);
    setActiveTab('composer');
  };

  const runExport = async (fn: () => Promise<ExportArtifact>) => {
    if (!captureRef.current || isExporting) return;
    setIsPlaying(false);
    setSelectedMessageId(null);
    setIsExporting(true);
    setExportProgress(5);
    setExportLabel('准备导出...');
    try {
      const artifact = await fn();
      setExportArtifact(artifact);
    } catch (err) {
      console.error(err);
      showToast('导出失败，请重试（如使用外部图片链接请改用本地上传）');
    } finally {
      setVisibleCount(null);
      setFullLengthMode(false);
      setIsExporting(false);
      setExportProgress(0);
      setExportLabel('');
    }
  };

  const handleExportCurrentPng = () =>
    runExport(async () => {
      setExportProgress(40);
      setExportLabel('正在生成高清当前屏截图...');
      return exportPngFromElement(captureRef.current!, exportSettings.pixelRatio, 'wechat_screen');
    });

  const handleExportLongPng = () =>
    runExport(async () => {
      setExportProgress(30);
      setExportLabel('正在展开并渲染整段对话长图...');
      setFullLengthMode(true);
      await waitFrames(4);
      const res = await exportPngFromElement(
        captureRef.current!,
        exportSettings.pixelRatio,
        'wechat_long',
        false
      );
      setFullLengthMode(false);
      return res;
    });

  const handleExportGif = () =>
    runExport(() =>
      exportGif(
        captureRef.current!,
        project.messages,
        exportSettings,
        setVisibleCount,
        setFullLengthMode,
        (p, label) => {
          setExportProgress(p);
          setExportLabel(label);
        }
      )
    );

  const handleExportVideo = () =>
    runExport(() =>
      exportVideo(
        captureRef.current!,
        project.messages,
        exportSettings,
        setVisibleCount,
        setFullLengthMode,
        (p, label) => {
          setExportProgress(p);
          setExportLabel(label);
        }
      )
    );

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wechat_chat_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出 JSON 备份文件');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ChatProjectData;
        if (!parsed.users?.length || !Array.isArray(parsed.messages)) {
          throw new Error('Invalid format');
        }
        setProject({
          ...DEFAULT_PROJECT,
          ...parsed,
          appearance: { ...DEFAULT_PROJECT.appearance, ...(parsed.appearance || {}) },
        });
        setSelectedMessageId(null);
        showToast('备份已成功恢复');
      } catch {
        showToast('JSON 备份格式无效');
      }
    };
    reader.readAsText(file);
  };

  const toggleLivePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setVisibleCount(null);
    } else {
      setSelectedMessageId(null);
      setVisibleCount(0);
      setIsPlaying(true);
    }
  };

  const tabs: { id: LeftTab; label: string; icon: React.ReactNode }[] = [
    { id: 'composer', label: '发消息', icon: <MessageSquarePlus className="w-3.5 h-3.5" /> },
    { id: 'users', label: '角色/群', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'appearance', label: '外观', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'bulk', label: '批量导入', icon: <FileCode2 className="w-3.5 h-3.5" /> },
    { id: 'list', label: '列表', icon: <ListChecks className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Top Bar */}
      <header className="h-13 bg-white border-b border-slate-200/90 px-4 flex items-center justify-between shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#07C160] text-white flex items-center justify-center font-bold text-sm shadow-xs">
            微
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
              微信对话生成器
              <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                iOS & macOS 1:1 开源版
              </span>
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">
              WeChat Chat Studio · 支持官方表情/音效/WeDesign 图标 · 截图/长图/GIF/视频导出
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Single / Group Chat Quick Switcher */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/70 text-xs">
            <button
              type="button"
              onClick={() => handleSwitchChatMode('single')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition ${
                project.appearance.chatMode === 'single'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              单聊
            </button>
            <button
              type="button"
              onClick={() => handleSwitchChatMode('group')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition ${
                project.appearance.chatMode === 'group'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              群聊
            </button>
          </div>

          {/* Platform Switcher Pill */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/70 text-xs">
            <button
              type="button"
              onClick={() => updateAppearance({ platform: 'ios' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition ${
                project.appearance.platform === 'ios'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              iOS
            </button>
            <button
              type="button"
              onClick={() => updateAppearance({ platform: 'macos' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition ${
                project.appearance.platform === 'macos'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              macOS
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updateAppearance({
                theme: project.appearance.theme === 'dark' ? 'light' : 'dark',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
          >
            {project.appearance.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                切回浅色
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                深色模式
              </>
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.08).toFixed(2))))}
              className="p-0.5 hover:text-slate-900"
              title="缩小预览"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-[11px]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.1, Number((z + 0.08).toFixed(2))))}
              className="p-0.5 hover:text-slate-900"
              title="放大预览"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Studio */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[400px_1fr_290px] xl:grid-cols-[420px_1fr_310px] gap-4 p-4 max-w-[1600px] w-full mx-auto items-start">
        {/* Left: Editor Panel */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col lg:max-h-[calc(100vh-84px)] lg:sticky lg:top-[68px]">
          <div className="grid grid-cols-5 border-b border-slate-100 bg-slate-50/70 p-1 gap-1 shrink-0">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] font-medium transition ${
                  activeTab === t.id
                    ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-3.5 overflow-y-auto thin-scrollbar flex-1">
            {activeTab === 'composer' && (
              <MessageComposer
                users={activeChatUsers.length > 0 ? activeChatUsers : project.users}
                selfUserId={project.selfUserId}
                activeSenderId={
                  activeChatUsers.some((u) => u.id === activeSenderId)
                    ? activeSenderId
                    : project.selfUserId
                }
                selectedMessage={selectedMessage}
                onChangeActiveSender={setActiveSenderId}
                onAddMessage={handleAddMessage}
                onUpdateMessage={handleUpdateMessage}
                onClearSelection={() => setSelectedMessageId(null)}
              />
            )}

            {activeTab === 'users' && (
              <UsersManager
                users={project.users}
                selfUserId={project.selfUserId}
                chatMode={project.appearance.chatMode}
                chatTitle={project.appearance.chatTitle}
                singlePeerId={resolvedSinglePeerId}
                groupMemberIds={resolvedGroupMemberIds}
                customAvatars={project.customAvatars || []}
                onSwitchChatMode={handleSwitchChatMode}
                onSelectSinglePeer={handleSelectSinglePeer}
                onCreateGroup={handleCreateGroup}
                onUpdateGroupTitle={(title) => updateAppearance({ chatTitle: title })}
                onAddGroupMember={handleAddGroupMember}
                onRemoveGroupMember={handleRemoveGroupMember}
                onSetSelfUser={(id) => {
                  setProject((prev) => ({
                    ...prev,
                    selfUserId: id,
                    groupMemberIds: Array.from(
                      new Set([id, ...(prev.groupMemberIds || prev.users.map((u) => u.id))])
                    ),
                  }));
                  setActiveSenderId(id);
                }}
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
                onImportCustomAvatars={handleImportCustomAvatars}
                onDeleteCustomAvatar={handleDeleteCustomAvatar}
                onApplyAvatarsToAllUsers={handleApplyAvatarsToAllUsers}
              />
            )}

            {activeTab === 'appearance' && (
              <AppearancePanel
                appearance={syncedAppearance}
                onChange={updateAppearance}
              />
            )}

            {activeTab === 'bulk' && (
              <BulkImportPanel
                users={project.users}
                selfUserId={project.selfUserId}
                onImport={handleBulkImport}
              />
            )}

            {activeTab === 'list' && (
              <MessageListPanel
                messages={project.messages}
                users={project.users}
                selectedMessageId={selectedMessageId}
                onSelectMessage={(id) => {
                  setSelectedMessageId(id);
                  setActiveTab('composer');
                }}
                onMoveMessage={handleMoveMessage}
                onReorderMessage={handleReorderMessage}
                onDeleteMessages={handleDeleteMessages}
                onClearAll={() => {
                  setProject((prev) => ({ ...prev, messages: [] }));
                  setSelectedMessageId(null);
                  showToast('已清空全部聊天记录');
                }}
              />
            )}
          </div>
        </section>

        {/* Center: Authentic iOS iPhone Preview */}
        <section className="flex flex-col items-center justify-start py-1">
          {/* Live Playback Toolbar */}
          <div className="mb-3 flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200/90 shadow-xs text-xs">
            <button
              type="button"
              disabled={isExporting || project.messages.length === 0}
              onClick={toggleLivePlayback}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition ${
                isPlaying
                  ? 'bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying
                ? `演示中 (${visibleCount ?? 0}/${project.messages.length})`
                : '逐条动画预览'}
            </button>
            <button
              type="button"
              onClick={() => setLiveSound((s) => !s)}
              title="切换预览提示音"
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition"
            >
              {liveSound ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            </button>
            <span className="text-[11px] text-slate-400 pr-1">
              点击消息气泡可直接编辑或拖动顺序
            </span>
          </div>

          {/* Scaled Device / Desktop Preview Shell */}
          {project.appearance.platform === 'macos' ? (
            (() => {
              const macW = project.appearance.macShowSidebar
                ? project.appearance.macShowSessionList
                  ? 860
                  : 624
                : 580;
              return (
                <div
                  className="flex items-start justify-center transition-all"
                  style={{
                    width: fullLengthMode ? `${macW}px` : `${Math.round(macW * zoom)}px`,
                    height: fullLengthMode ? 'auto' : `${Math.round(640 * zoom + 16)}px`,
                  }}
                >
                  <div
                    className="origin-top"
                    style={{
                      width: `${macW}px`,
                      transform: fullLengthMode ? 'none' : `scale(${zoom})`,
                    }}
                  >
                    <MacWeChatPreview
                      messages={project.messages}
                      users={project.users}
                      selfUserId={project.selfUserId}
                      singlePeerId={resolvedSinglePeerId}
                      groupMemberIds={resolvedGroupMemberIds}
                      appearance={syncedAppearance}
                      selectedMessageId={selectedMessageId}
                      visibleCount={visibleCount}
                      isExporting={isExporting}
                      fullLengthMode={fullLengthMode}
                      onSelectMessage={(id) => {
                        setSelectedMessageId(id);
                        if (id) setActiveTab('composer');
                      }}
                      onSwapSide={handleSwapSide}
                      onMoveMessage={handleMoveMessage}
                      onReorderMessage={handleReorderMessage}
                      onDuplicateMessage={handleDuplicateMessage}
                      onDeleteMessage={(id) => handleDeleteMessages([id])}
                      captureRef={captureRef}
                      scrollContainerRef={scrollContainerRef}
                    />
                  </div>
                </div>
              );
            })()
          ) : (
            <div
              style={{
                width: `${390 * zoom + 24}px`,
                height: fullLengthMode ? 'auto' : `${844 * zoom + 24}px`,
              }}
              className="flex items-start justify-center transition-all"
            >
              <div
                className="rounded-[52px] p-[12px] bg-[#1D1D1F] shadow-[0_24px_70px_-15px_rgba(15,23,42,0.45)] ring-1 ring-white/15 origin-top"
                style={{
                  transform: fullLengthMode ? 'none' : `scale(${zoom})`,
                }}
              >
                <div className="rounded-[40px] overflow-hidden bg-black">
                  <WeChatPhonePreview
                    messages={project.messages}
                    users={project.users}
                    selfUserId={project.selfUserId}
                    singlePeerId={resolvedSinglePeerId}
                    appearance={syncedAppearance}
                    selectedMessageId={selectedMessageId}
                    visibleCount={visibleCount}
                    isExporting={isExporting}
                    fullLengthMode={fullLengthMode}
                    onSelectMessage={(id) => {
                      setSelectedMessageId(id);
                      if (id) setActiveTab('composer');
                    }}
                    onSwapSide={handleSwapSide}
                    onMoveMessage={handleMoveMessage}
                    onReorderMessage={handleReorderMessage}
                    onDuplicateMessage={handleDuplicateMessage}
                    onDeleteMessage={(id) => handleDeleteMessages([id])}
                    captureRef={captureRef}
                    scrollContainerRef={scrollContainerRef}
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Export & Backup Center */}
        <aside className="lg:sticky lg:top-[68px]">
          <ExportPanel
            settings={exportSettings}
            isExporting={isExporting}
            progress={exportProgress}
            progressLabel={exportLabel}
            onChangeSettings={(patch) => setExportSettings((s) => ({ ...s, ...patch }))}
            onExportCurrentPng={handleExportCurrentPng}
            onExportLongPng={handleExportLongPng}
            onExportGif={handleExportGif}
            onExportVideo={handleExportVideo}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetDemo={() => {
              setProject(DEFAULT_PROJECT);
              setSelectedMessageId(null);
              setActiveSenderId(DEFAULT_PROJECT.selfUserId);
              showToast('已恢复默认演示对话');
            }}
          />
        </aside>
      </main>

      {/* Export Result Modal */}
      <ExportPreviewModal
        artifact={exportArtifact}
        onClose={() => {
          if (exportArtifact) URL.revokeObjectURL(exportArtifact.url);
          setExportArtifact(null);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
