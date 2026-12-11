import React from 'react';
import { Monitor, Moon, Smartphone, Sun, Upload, Users, User } from 'lucide-react';
import { AppearanceSettings, ChatBgType, NetworkType } from '../../types/chat';

interface Props {
  appearance: AppearanceSettings;
  onChange: (patch: Partial<AppearanceSettings>) => void;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export const AppearancePanel: React.FC<Props> = ({ appearance, onChange }) => {
  return (
    <div className="space-y-4 text-xs">
      {/* Platform Mode */}
      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <div className="font-semibold text-slate-600">客户端形态（1:1 复刻）</div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ platform: 'ios' })}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border transition ${
              appearance.platform === 'ios'
                ? 'bg-white border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                : 'border-transparent text-slate-500 hover:bg-white/60'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            iOS 手机微信
          </button>
          <button
            type="button"
            onClick={() => onChange({ platform: 'macos' })}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border transition ${
              appearance.platform === 'macos'
                ? 'bg-white border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                : 'border-transparent text-slate-500 hover:bg-white/60'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            macOS 桌面微信 4.x
          </button>
        </div>
      </div>

      {/* Theme & Chat Mode */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="font-semibold text-slate-600">界面主题</div>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onChange({ theme: 'light' })}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border transition ${
                appearance.theme === 'light'
                  ? 'bg-white border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                  : 'border-transparent text-slate-500 hover:bg-white/60'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              浅色
            </button>
            <button
              type="button"
              onClick={() => onChange({ theme: 'dark' })}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border transition ${
                appearance.theme === 'dark'
                  ? 'bg-slate-900 border-slate-900 text-white font-semibold shadow-xs'
                  : 'border-transparent text-slate-500 hover:bg-white/60'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              深色
            </button>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="font-semibold text-slate-600">会话类型</div>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onChange({ chatMode: 'single', showOtherNickname: false })}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border transition ${
                appearance.chatMode === 'single'
                  ? 'bg-white border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                  : 'border-transparent text-slate-500 hover:bg-white/60'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              单聊
            </button>
            <button
              type="button"
              onClick={() => onChange({ chatMode: 'group', showOtherNickname: true })}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border transition ${
                appearance.chatMode === 'group'
                  ? 'bg-white border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                  : 'border-transparent text-slate-500 hover:bg-white/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              群聊
            </button>
          </div>
        </div>
      </div>

      {/* Header Settings */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div className="font-semibold text-slate-700">聊天顶部栏</div>
        <div className="grid grid-cols-3 gap-2">
          <div className={appearance.chatMode === 'group' ? 'col-span-1' : 'col-span-2'}>
            <label className="block text-[11px] text-slate-500 mb-1">
              {appearance.chatMode === 'group' ? '群聊名称' : '对方昵称 / 标题'}
            </label>
            <input
              type="text"
              value={appearance.chatTitle}
              onChange={(e) => onChange({ chatTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
          {appearance.chatMode === 'group' && (
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">当前群人数</label>
              <div
                title="自动与「角色/群」中的群成员数量同步"
                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 text-center"
              >
                {appearance.groupMemberCount} 人
              </div>
            </div>
          )}
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">未读角标数</label>
            <input
              type="text"
              value={appearance.unreadBackCount}
              onChange={(e) => onChange({ unreadBackCount: e.target.value })}
              placeholder="留空隐藏"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.showOtherNickname}
              onChange={(e) => onChange({ showOtherNickname: e.target.checked })}
              className="accent-emerald-600"
            />
            显示对方昵称
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.showSelfNickname}
              onChange={(e) => onChange({ showSelfNickname: e.target.checked })}
              className="accent-emerald-600"
            />
            显示我的昵称
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.isMuted}
              onChange={(e) => onChange({ isMuted: e.target.checked })}
              className="accent-emerald-600"
            />
            消息免打扰图标
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.isTyping}
              onChange={(e) => onChange({ isTyping: e.target.checked })}
              className="accent-emerald-600"
            />
            对方正在输入...
          </label>
        </div>
      </div>

      {/* Platform-specific Window / Status Bar Settings */}
      {appearance.platform === 'macos' ? (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="font-semibold text-slate-700">macOS 桌面窗口选项</div>
          <div className="grid grid-cols-1 gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600">
              <input
                type="checkbox"
                checked={appearance.macShowSidebar}
                onChange={(e) => onChange({ macShowSidebar: e.target.checked })}
                className="accent-emerald-600"
              />
              显示左侧导航栏（红黄绿灯 + 头像 + 菜单图标）
            </label>
            {appearance.macShowSidebar && (
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={appearance.macShowSessionList}
                  onChange={(e) => onChange({ macShowSessionList: e.target.checked })}
                  className="accent-emerald-600"
                />
                显示中间会话列表栏（含搜索框与最近会话）
              </label>
            )}
            <label className="flex items-center gap-2 cursor-pointer text-slate-600">
              <input
                type="checkbox"
                checked={appearance.macPinnedWindow}
                onChange={(e) => onChange({ macPinnedWindow: e.target.checked })}
                className="accent-emerald-600"
              />
              顶栏图钉高亮（窗口置顶状态）
            </label>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">会话列表最后消息时间</label>
            <input
              type="text"
              value={appearance.statusTime}
              onChange={(e) => onChange({ statusTime: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700">iOS 状态栏</span>
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
              <input
                type="checkbox"
                checked={appearance.showStatusBar}
                onChange={(e) => onChange({ showStatusBar: e.target.checked })}
                className="accent-emerald-600"
              />
              显示
            </label>
          </div>

          {appearance.showStatusBar && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">状态栏时间</label>
                  <input
                    type="text"
                    value={appearance.statusTime}
                    disabled={appearance.followSystemTime}
                    onChange={(e) => onChange({ statusTime: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">网络制式</label>
                  <select
                    value={appearance.networkType}
                    onChange={(e) => onChange({ networkType: e.target.value as NetworkType })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="5G">5G</option>
                    <option value="4G">4G</option>
                    <option value="Wi-Fi">Wi-Fi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>信号强度</span>
                    <span>{appearance.signalLevel} 格</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    value={appearance.signalLevel}
                    onChange={(e) => onChange({ signalLevel: Number(e.target.value) as 1 | 2 | 3 | 4 })}
                    className="w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>电池电量</span>
                    <span>{appearance.batteryLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={appearance.batteryLevel}
                    onChange={(e) => onChange({ batteryLevel: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={appearance.showDynamicIsland}
                    onChange={(e) => onChange({ showDynamicIsland: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  显示灵动岛
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={appearance.followSystemTime}
                    onChange={(e) => onChange({ followSystemTime: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  跟随系统时间
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={appearance.batteryCharging}
                    onChange={(e) => onChange({ batteryCharging: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  充电中状态
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={appearance.showBatteryPercent}
                    onChange={(e) => onChange({ showBatteryPercent: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  显示电量数字
                </label>
              </div>
            </>
          )}
        </div>
      )}

      {/* Chat Background & Input Bar */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div className="font-semibold text-slate-700">聊天背景与底栏</div>
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              ['default', '默认'],
              ['color', '纯色'],
              ['image', '背景图'],
              ['transparent', '透明'],
            ] as [ChatBgType, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => onChange({ chatBgType: val })}
              className={`py-1.5 rounded-lg border text-xs transition ${
                appearance.chatBgType === val
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {appearance.chatBgType === 'color' && (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={appearance.chatBgColor}
              onChange={(e) => onChange({ chatBgColor: e.target.value })}
              className="w-8 h-8 rounded cursor-pointer border-0"
            />
            <input
              type="text"
              value={appearance.chatBgColor}
              onChange={(e) => onChange({ chatBgColor: e.target.value })}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        {appearance.chatBgType === 'image' && (
          <label className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white border border-dashed border-slate-300 hover:border-emerald-500 cursor-pointer text-slate-600">
            <Upload className="w-3.5 h-3.5" />
            上传聊天背景图片
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) onChange({ chatBgImage: await readAsDataUrl(f) });
              }}
            />
          </label>
        )}

        <div>
          <div className="flex justify-between text-[11px] text-slate-500 mb-1">
            <span>消息字号比例</span>
            <span>{Math.round((appearance.fontSizeScale || 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.2}
            step={0.05}
            value={appearance.fontSizeScale || 1}
            onChange={(e) => onChange({ fontSizeScale: Number(e.target.value) })}
            className="w-full accent-emerald-600"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.showInputBar}
              onChange={(e) => onChange({ showInputBar: e.target.checked })}
              className="accent-emerald-600"
            />
            显示底部输入栏
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={appearance.showHomeIndicator}
              onChange={(e) => onChange({ showHomeIndicator: e.target.checked })}
              className="accent-emerald-600"
            />
            底部小黑条
          </label>
        </div>

        {appearance.showInputBar && (
          <input
            type="text"
            value={appearance.inputDraft}
            onChange={(e) => onChange({ inputDraft: e.target.value })}
            placeholder="可选：底部输入框草稿文字"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          />
        )}
      </div>
    </div>
  );
};
