<div align="center">

# 微信对话生成器 · WeChat Chat Studio

**现代开源的 iOS & macOS 1:1 微信对话生成器**

支持单聊 / 群聊、全 11 种消息类型、微信 OpenSDK 外部分享卡片（网易云音乐 / 小程序 / B站 / 网页实时解析）、拖拽排序与高清截图 / 长截图 / 动态 GIF / MP4 视频导出

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

<br />

<img src="./docs/screenshots/workbench-ios-light.png" alt="WeChat Chat Studio iOS 浅色工作台主界面" width="96%" />

</div>

---

## 界面与 1:1 导出效果预览

### 1. iOS 手机端 & macOS 桌面 4.x 原生 1:1 导出样图

> 以下两张样图均为本工具一键导出的 2x 高清 PNG 原图，支持浅色 / 深色模式自由切换。

<table>
  <tr>
    <th align="center" width="38%">iOS 手机端（2x 高清导出）</th>
    <th align="center" width="62%">macOS 桌面微信 4.x（三栏窗口 + 外部分享导出）</th>
  </tr>
  <tr>
    <td align="center" valign="middle">
      <img src="./docs/screenshots/export-ios-sample.png" alt="iOS 1:1 导出样图" width="300" />
    </td>
    <td align="center" valign="middle">
      <img src="./docs/screenshots/export-macos-sample.png" alt="macOS 4.x 1:1 导出样图" width="100%" />
    </td>
  </tr>
</table>

### 2. macOS 桌面深色模式 & 微信 OpenSDK 外部分享卡片

支持 `WXMusicObject`（音乐横卡）、`WXMusicVideoObject`（音乐视频大卡）、`WXWebpageObject`（网页链接）、`WXVideoObject`（外部视频）与 `WXMiniProgramObject`（5:4 小程序卡片），并内置本地 `/api/parse-share` 接口，粘贴网易云音乐、哔哩哔哩或任意网页链接即可实时抓取真实标题、歌手/专辑与封面图一键发送。

<p align="center">
  <img src="./docs/screenshots/workbench-macos-dark.png" alt="macOS 深色模式与外部分享卡片" width="96%" />
</p>

### 3. 单聊 / 群聊切换、发起群聊与成员管理

顶部栏一键切换「单聊 / 群聊」，「角色/群」面板内置仿微信群成员管理网格（支持 `+` 拉人入群、悬停 `-` 移出、标题人数与实际成员 1:1 实时同步）、批量导入本地/链接自定义头像库，以及官方账号原版头像快捷添加。

<p align="center">
  <img src="./docs/screenshots/workbench-group-manager.png" alt="单聊群聊切换与群成员管理" width="96%" />
</p>

---

## 核心特性

### 1. 1:1 高仿 iOS 手机端 & macOS 桌面 4.x 双形态
- **iOS 手机微信**：还原浅色/深色模式配色、灵动岛、原生 iOS 17/18 胶囊式电量百分比、信号/5G/Wi-Fi、顶栏未读数/免打扰/输入中状态、聊天气泡尖角与底栏输入区。
- **macOS 桌面微信 4.x**：顶栏一键切换，还原红黄绿窗口控制灯、左侧导航栏与官方矢量图标、中间搜索栏与会话列表（自动同步最新消息摘要、未读角标总数 1:1 对齐、群聊 2×2 成员拼图头像）、右侧聊天窗口与底部工具栏，支持独立聊天窗模式。
- **实时微交互与动效**：3 帧微信语音声波播放动效、图片点击放大预览、逐条动画演示（含消息提示音效）。

### 2. 单聊 / 群聊与通讯录管理
- **顶栏一键切换单聊/群聊**：单聊自动聚焦当前 1v1 双方角色，可随时切换聊天对象；`Tab` 键快速切换发言人。
- **发起群聊向导 & 群成员管理**：勾选通讯录成员创建群聊（可自动插入「你邀请……加入了群聊」系统提示），群标题人数与实际群成员数实时同步。
- **用户自定义头像库 & 官方账号**：支持本地多图批量上传（自动居中裁剪缩放为 `256×256`）与链接批量导入、一键替换角色头像，并内置微信团队、文件传输助手、公众号、服务号、服务通知、微信收款助手、微信客服、腾讯新闻等官方账号快捷添加。

### 3. 完整 11 种消息类型 + 外部链接实时解析
- 支持 **文字**（118 个微信表情面板、自动高亮链接/手机号/邮箱、引用回复、微信翻译框、发送失败红叹号）、**图片**、**语音**（动态长度 + 未读红点 + 语音转文字）、**红包**（未领/已领/已过期）、**转账**（待收/已收/已退还）、**系统消息**（时间/拍一拍/撤回/领红包/朋友验证提示）、**音视频通话**、**文件卡片**（PDF/Word/Excel/PPT/ZIP/TXT）、**位置**、**个人/公众号名片**、**外部分享**。
- 在「文字」或「外部分享」中直接粘贴网易云音乐、哔哩哔哩、Gitee/GitHub、微信公众号或任意网页链接，即可一键实时解析元数据与封面并生成真实分享卡片。

### 4. 所见即所得编辑与多格式导出
- **直观交互编辑**：点击任意消息气泡即可高亮编辑、换边、上下插入、复制或删除；支持**直接鼠标拖拽消息气泡**或列表项调整顺序。
- **推文模式批量导入**：按行台词脚本一键生成整段对话，支持 `[语音]`、`[红包]`、`[转账]`、`[撤回]`、`[通话]`、`[音乐]`、`[小程序]`、`[链接]` 语法。
- **多格式导出中心**：高清当前屏 PNG（2x/3x）、整段对话长截图 PNG、动态 GIF（逐条弹出 / 平滑滚动）、高清 MP4/WebM 视频（支持逐条弹出自动滚动至最新消息并嵌入消息提示音），以及 JSON 数据备份与恢复。

---

## 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/XueDing2DeMao/wechat-chat-studio.git
cd wechat-chat-studio

# 2. 安装依赖
npm install

# 3. 启动本地开发服务（含 /api/parse-share 外部链接实时解析）
npm run dev
```

打开浏览器访问 `http://127.0.0.1:5173/`。

生产构建：

```bash
npm run build
```

## 技术栈

- **前端框架**：React 19 + TypeScript + Vite 6
- **样式与图标**：Tailwind CSS 4 + Lucide React + 微信官方矢量路径
- **导出引擎**：`html-to-image`（高清 PNG / 长截图）、`gifenc`（纯前端 GIF 编码）、Canvas + `MediaRecorder` + Web Audio API（带提示音高清 MP4 / WebM 录制）

## 免责声明

本工具仅用于短视频段子、影视道具、产品原型展示与技术学习等合法合规场景，严禁用于欺诈、造谣或其他违法违规用途。
