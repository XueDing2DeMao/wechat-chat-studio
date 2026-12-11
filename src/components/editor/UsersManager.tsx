import React, { useState } from 'react';
import {
  Check,
  Dices,
  FolderPlus,
  Link2,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ChatMode, ChatUser, CustomAvatarItem } from '../../types/chat';
import {
  AVATAR_PRESETS,
  OFFICIAL_ACCOUNT_PRESETS,
  pickRandomAvatar,
  pickRandomName,
} from '../../data/avatars';

interface Props {
  users: ChatUser[];
  selfUserId: string;
  chatMode: ChatMode;
  chatTitle: string;
  singlePeerId: string;
  groupMemberIds: string[];
  customAvatars: CustomAvatarItem[];
  onSwitchChatMode: (mode: ChatMode) => void;
  onSelectSinglePeer: (peerId: string) => void;
  onCreateGroup: (opts: {
    name: string;
    memberIds: string[];
    clearMessages: boolean;
    addInviteNotice: boolean;
  }) => void;
  onUpdateGroupTitle: (title: string) => void;
  onAddGroupMember: (userId: string) => void;
  onRemoveGroupMember: (userId: string) => void;
  onSetSelfUser: (id: string) => void;
  onAddUser: (user: ChatUser, joinGroup?: boolean) => void;
  onUpdateUser: (id: string, patch: Partial<ChatUser>) => void;
  onDeleteUser: (id: string) => void;
  onImportCustomAvatars: (items: CustomAvatarItem[]) => void;
  onDeleteCustomAvatar: (id: string) => void;
  onApplyAvatarsToAllUsers: (urls: string[]) => void;
}

function resizeAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export const UsersManager: React.FC<Props> = ({
  users,
  selfUserId,
  chatMode,
  chatTitle,
  singlePeerId,
  groupMemberIds,
  customAvatars,
  onSwitchChatMode,
  onSelectSinglePeer,
  onCreateGroup,
  onUpdateGroupTitle,
  onAddGroupMember,
  onRemoveGroupMember,
  onSetSelfUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onImportCustomAvatars,
  onDeleteCustomAvatar,
  onApplyAvatarsToAllUsers,
}) => {
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState(
    customAvatars[0]?.url || AVATAR_PRESETS[4].url
  );
  const [activeUserForPicker, setActiveUserForPicker] = useState<string | null>(null);
  const [showUrlImport, setShowUrlImport] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  // Create Group modal/drawer state
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [draftGroupName, setDraftGroupName] = useState('');
  const [draftMemberIds, setDraftMemberIds] = useState<string[]>([]);
  const [draftClearMsgs, setDraftClearMsgs] = useState(true);
  const [draftAddInvite, setDraftAddInvite] = useState(true);

  // Add existing contact to current group dropdown
  const [showAddMemberPicker, setShowAddMemberPicker] = useState(false);

  const otherContacts = users.filter((u) => u.id !== selfUserId);
  const groupMemberSet = new Set(groupMemberIds);
  const groupMembers = users.filter((u) => groupMemberSet.has(u.id));
  const nonGroupContacts = users.filter((u) => !groupMemberSet.has(u.id));

  const pickAvatarFromPool = (currentUrl?: string): string => {
    const pool =
      customAvatars.length > 0
        ? customAvatars.map((a) => a.url)
        : AVATAR_PRESETS.map((a) => a.url);
    const candidates = pool.filter((u) => u !== currentUrl);
    const list = candidates.length > 0 ? candidates : pool;
    return list[Math.floor(Math.random() * list.length)] || pickRandomAvatar();
  };

  const openCreateGroupForm = () => {
    const defaultPeers = otherContacts.slice(0, 3).map((u) => u.id);
    setDraftMemberIds(defaultPeers);
    setDraftGroupName('');
    setDraftClearMsgs(true);
    setDraftAddInvite(true);
    setShowCreateGroup(true);
  };

  const handleConfirmCreateGroup = () => {
    const chosenIds = Array.from(new Set([selfUserId, ...draftMemberIds]));
    if (chosenIds.length < 2) return;
    const peerNames = users
      .filter((u) => u.id !== selfUserId && chosenIds.includes(u.id))
      .map((u) => u.name);
    const finalName =
      draftGroupName.trim() ||
      (peerNames.length > 0 ? peerNames.slice(0, 3).join('、') : '微信群聊');
    onCreateGroup({
      name: finalName,
      memberIds: chosenIds,
      clearMessages: draftClearMsgs,
      addInviteNotice: draftAddInvite,
    });
    setShowCreateGroup(false);
  };

  const handleAdd = (joinGroup = false) => {
    const name = newName.trim() || pickRandomName();
    onAddUser(
      {
        id: `user-${Date.now().toString(36)}`,
        name,
        avatar: newAvatar,
        wechatId: `wxid_${Math.random().toString(36).slice(2, 8)}`,
      },
      joinGroup
    );
    setNewName('');
    setNewAvatar(pickAvatarFromPool(newAvatar));
  };

  const handleBatchUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const items: CustomAvatarItem[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const url = await resizeAvatarFile(file);
      items.push({
        id: `cav-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: file.name.replace(/\.[^.]+$/, ''),
        url,
      });
    }
    if (items.length > 0) {
      onImportCustomAvatars(items);
      setNewAvatar(items[0].url);
    }
  };

  const handleImportUrls = () => {
    const urls = urlInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^https?:\/\/|^data:image\/|^\/wechat-assets\//i.test(l));
    if (urls.length === 0) return;
    const items: CustomAvatarItem[] = urls.map((url, idx) => ({
      id: `cav-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      label: `链接头像 ${idx + 1}`,
      url,
    }));
    onImportCustomAvatars(items);
    setNewAvatar(items[0].url);
    setUrlInput('');
    setShowUrlImport(false);
  };

  return (
    <div className="space-y-4">
      {/* 1. Chat Mode Switcher + Single Chat Partner / Group Member Manager */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="grid grid-cols-2 gap-1 bg-slate-200/70 p-0.5 rounded-lg flex-1">
            <button
              type="button"
              onClick={() => onSwitchChatMode('single')}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-xs font-medium transition ${
                chatMode === 'single'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              单人聊天
            </button>
            <button
              type="button"
              onClick={() => onSwitchChatMode('group')}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-xs font-medium transition ${
                chatMode === 'group'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              群聊模式
            </button>
          </div>
          <button
            type="button"
            onClick={openCreateGroupForm}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shrink-0 transition shadow-xs"
          >
            <UserPlus className="w-3.5 h-3.5" />
            发起群聊
          </button>
        </div>

        {/* Create Group Wizard */}
        {showCreateGroup && (
          <div className="p-3 rounded-xl bg-white border border-emerald-200 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-900">
                发起新群聊（选择群成员）
              </span>
              <button
                type="button"
                onClick={() => setShowCreateGroup(false)}
                className="p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <input
              type="text"
              value={draftGroupName}
              onChange={(e) => setDraftGroupName(e.target.value)}
              placeholder="群聊名称（留空则按成员昵称自动命名）"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
            />

            <div className="space-y-1 max-h-[140px] overflow-y-auto thin-scrollbar">
              {otherContacts.map((u) => {
                const checked = draftMemberIds.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className={`flex items-center gap-2 p-1.5 rounded-lg cursor-pointer transition ${
                      checked ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setDraftMemberIds((prev) =>
                          prev.includes(u.id)
                            ? prev.filter((id) => id !== u.id)
                            : [...prev, u.id]
                        )
                      }
                      className="accent-emerald-600"
                    />
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-6 h-6 rounded object-cover shrink-0"
                    />
                    <span className="text-xs text-slate-800 truncate">{u.name}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 pt-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftClearMsgs}
                  onChange={(e) => setDraftClearMsgs(e.target.checked)}
                  className="accent-emerald-600"
                />
                清空旧对话
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftAddInvite}
                  onChange={(e) => setDraftAddInvite(e.target.checked)}
                  className="accent-emerald-600"
                />
                插入「邀请入群」系统提示
              </label>
            </div>

            <button
              type="button"
              disabled={draftMemberIds.length === 0}
              onClick={handleConfirmCreateGroup}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-medium transition"
            >
              创建群聊（共 {draftMemberIds.length + 1} 人）
            </button>
          </div>
        )}

        {/* Single Chat Partner Picker */}
        {chatMode === 'single' ? (
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-slate-500">
              当前 1v1 聊天对象（点击切换对方）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {otherContacts.map((u) => {
                const active = u.id === singlePeerId;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSelectSinglePeer(u.id)}
                    className={`flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs border transition ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="max-w-[84px] truncate">{u.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Group Member Management (WeChat Group Info Grid) */
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2 items-end">
              <div className="col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">群聊名称</label>
                <input
                  type="text"
                  value={chatTitle}
                  onChange={(e) => onUpdateGroupTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">群成员数</label>
                <div className="w-full rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 text-center">
                  {groupMembers.length} 人
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500">
              当前群成员（标题人数实时同步，悬停头像可移出）
            </div>

            {/* Authentic WeChat Group Member Grid with + and - */}
            <div className="grid grid-cols-5 gap-2 bg-white rounded-xl border border-slate-200/80 p-2.5">
              {groupMembers.map((m) => {
                const isSelf = m.id === selfUserId;
                return (
                  <div key={m.id} className="relative flex flex-col items-center gap-1 group">
                    <div className="relative">
                      <img
                        src={m.avatar}
                        alt={m.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                      />
                      {!isSelf && groupMembers.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onRemoveGroupMember(m.id)}
                          title={`将「${m.name}」移出群聊`}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center shadow transition"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                      )}
                      {isSelf && (
                        <span className="absolute -bottom-1 -right-1 px-1 rounded bg-emerald-600 text-white text-[9px] leading-tight">
                          我
                        </span>
                      )}
                    </div>
                    <span className="text-[10.5px] text-slate-600 truncate w-full text-center">
                      {m.name}
                    </span>
                  </div>
                );
              })}

              {/* Add Member (+) Tile */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowAddMemberPicker((v) => !v)}
                  title="拉人进群"
                  className="w-10 h-10 rounded-lg border border-dashed border-slate-300 hover:border-emerald-500 hover:text-emerald-600 text-slate-400 flex items-center justify-center transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="text-[10.5px] text-slate-400">添加</span>
              </div>
            </div>

            {showAddMemberPicker && (
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-2">
                <div className="text-[11px] font-medium text-slate-600">
                  从通讯录拉人入群（或快速新增成员）：
                </div>
                {nonGroupContacts.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {nonGroupContacts.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => onAddGroupMember(u.id)}
                        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs text-slate-700 transition"
                      >
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        <span>{u.name}</span>
                        <Plus className="w-3 h-3 text-emerald-600" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400">
                    通讯录中的所有角色均已在本群中，可直接随机生成一位新群成员：
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="w-full flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-medium transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  随机新建一位成员并拉入本群
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. All Contacts / Role Directory */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-600 px-0.5">
          通讯录角色（{users.length}）
        </div>
        <div className="space-y-2">
          {users.map((u) => {
            const isSelf = u.id === selfUserId;
            const isPickerOpen = activeUserForPicker === u.id;
            const inGroup = groupMemberSet.has(u.id);
            return (
              <div
                key={u.id}
                className={`p-3 rounded-xl border transition ${
                  isSelf ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <label className="relative group cursor-pointer shrink-0" title="点击上传本地头像">
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                    />
                    <div className="absolute inset-0 bg-black/45 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) onUpdateUser(u.id, { avatar: await resizeAvatarFile(f) });
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <div className="flex-1 min-w-0 space-y-1">
                    <input
                      type="text"
                      value={u.name}
                      onChange={(e) => onUpdateUser(u.id, { name: e.target.value })}
                      className="w-full text-sm font-medium bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-500 focus:outline-none pb-0.5"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSetSelfUser(u.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition ${
                          isSelf
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-emerald-100 hover:text-emerald-800'
                        }`}
                      >
                        {isSelf ? <Check className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                        {isSelf ? '当前视角（我）' : '切换为我'}
                      </button>
                      {!isSelf && chatMode === 'group' && (
                        <button
                          type="button"
                          onClick={() =>
                            inGroup ? onRemoveGroupMember(u.id) : onAddGroupMember(u.id)
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] transition ${
                            inGroup
                              ? 'bg-indigo-50 text-indigo-700 hover:bg-red-50 hover:text-red-600'
                              : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          {inGroup ? '已在群内' : '+ 拉入群'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateUser(u.id, { avatar: pickAvatarFromPool(u.avatar) })
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                      >
                        <Dices className="w-3 h-3" />
                        随机换
                      </button>
                      {customAvatars.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveUserForPicker(isPickerOpen ? null : u.id)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] transition ${
                            isPickerOpen
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          选头像库
                        </button>
                      )}
                    </div>
                  </div>

                  {users.length > 2 && (
                    <button
                      type="button"
                      onClick={() => onDeleteUser(u.id)}
                      title="删除角色"
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isPickerOpen && customAvatars.length > 0 && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 grid grid-cols-6 gap-1.5">
                    {customAvatars.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onUpdateUser(u.id, { avatar: item.url });
                          setActiveUserForPicker(null);
                        }}
                        className={`rounded-lg overflow-hidden border-2 transition ${
                          u.avatar === item.url
                            ? 'border-emerald-500'
                            : 'border-transparent hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={item.url}
                          alt={item.label}
                          className="w-full aspect-square object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Custom User Avatar Library */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-800">
            用户自定义头像库 ({customAvatars.length})
          </div>
          {customAvatars.length > 0 && (
            <button
              type="button"
              onClick={() => onApplyAvatarsToAllUsers(customAvatars.map((a) => a.url))}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-medium transition"
            >
              <RefreshCw className="w-3 h-3" />
              一键替换角色头像
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <label className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer transition">
            <FolderPlus className="w-3.5 h-3.5" />
            批量导入本地图片
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleBatchUploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowUrlImport((v) => !v)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-medium transition ${
              showUrlImport
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            批量链接导入
          </button>
        </div>

        {showUrlImport && (
          <div className="space-y-2 pt-1">
            <textarea
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              rows={4}
              placeholder={'每行粘贴一个图片直链（支持一次导入多张）\nhttps://example.com/avatar1.jpg'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] font-mono focus:outline-none focus:bg-white focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleImportUrls}
              className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition"
            >
              导入到头像库
            </button>
          </div>
        )}

        {customAvatars.length > 0 ? (
          <div className="grid grid-cols-5 gap-1.5 max-h-[156px] overflow-y-auto thin-scrollbar pt-0.5">
            {customAvatars.map((item) => (
              <div
                key={item.id}
                className={`relative group rounded-lg overflow-hidden border-2 cursor-pointer transition ${
                  newAvatar === item.url ? 'border-emerald-500' : 'border-slate-200'
                }`}
                onClick={() => setNewAvatar(item.url)}
                title={`${item.label}（点击选为新角色头像）`}
              >
                <img
                  src={item.url}
                  alt={item.label}
                  className="w-full aspect-square object-cover block"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteCustomAvatar(item.id);
                  }}
                  title="移除该头像"
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/65 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 leading-relaxed">
            支持一次多选本地头像图片或粘贴图片直链导入，导入后自动持久化保存。
          </p>
        )}
      </div>

      {/* 4. Add New Contact */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div className="text-xs font-semibold text-slate-700">添加新角色到通讯录</div>
        <div className="flex items-center gap-2">
          <img
            src={newAvatar}
            alt="新头像"
            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="角色昵称（留空随机生成）"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              setNewName(pickRandomName());
              setNewAvatar(pickAvatarFromPool(newAvatar));
            }}
            title="随机姓名与头像"
            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600"
          >
            <Dices className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {AVATAR_PRESETS.map((av) => (
            <button
              key={av.id}
              type="button"
              onClick={() => setNewAvatar(av.url)}
              className={`shrink-0 rounded-lg p-0.5 border-2 transition ${
                newAvatar === av.url ? 'border-emerald-500' : 'border-transparent'
              }`}
            >
              <img src={av.url} alt={av.label} className="w-7 h-7 rounded-md object-cover" />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleAdd(false)}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition"
          >
            <Plus className="w-3.5 h-3.5" />
            添加到通讯录
          </button>
          <button
            type="button"
            onClick={() => handleAdd(true)}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            新建并加入群聊
          </button>
        </div>
      </div>

      {/* 5. Official WeChat Accounts Quick Add */}
      <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
        <div className="text-xs font-semibold text-emerald-900">
          一键添加官方账号（官方原版头像）
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {OFFICIAL_ACCOUNT_PRESETS.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() =>
                onAddUser(
                  {
                    id: `${acc.id}-${Date.now().toString(36)}`,
                    name: acc.name,
                    avatar: acc.avatar,
                    wechatId: acc.wechatId,
                  },
                  false
                )
              }
              className="flex items-center gap-2 p-1.5 rounded-lg bg-white border border-slate-200/80 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition"
            >
              <img
                src={acc.avatar}
                alt={acc.name}
                className="w-6 h-6 rounded object-cover shrink-0"
              />
              <span className="text-[11.5px] font-medium text-slate-700 truncate">
                {acc.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
