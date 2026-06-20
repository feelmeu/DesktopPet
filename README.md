# DesktopPet - 2.5D 桌面宠物

## 项目简介

基于 Electron 开发的 Windows 桌面宠物程序。用户上传人物照片（需提前抠好背景），程序以 2.5D 纸片人风格展示在桌面右下角，支持鼠标交互。

## 技术栈

- **框架**: Electron 18.3.5
- **打包**: electron-builder 24.x
- **渲染**: HTML/CSS/Canvas（纯前端，无第三方UI库）
- **平台**: Windows x64

## 项目结构

```
C:\Users\liyang\DesktopPet\
├── main.js              # Electron 主进程：创建透明置顶窗口、IPC 通信
├── preload.js           # 预加载脚本：暴露 moveWindow/resizeWindow API 到渲染进程
├── package.json         # 项目配置 & electron-builder 打包配置
├── .npmrc               # npm 镜像配置（npmmirror）
├── assets/
│   ├── pet_photo.png    # 抠好背景的人物照片（用户手动替换此文件）
│   └── pet_photo.jpg    # 原始照片备份
├── renderer/
│   └── index.html       # 渲染页面：2.5D效果、交互逻辑、动画全部在此
├── dist/
│   ├── win-unpacked/    # 打包输出目录（可直接运行的完整程序）
│   │   ├── DesktopPet.exe
│   │   └── resources/app.asar  # 应用代码+资源打包
│   └── DesktopPet.zip   # 分发用压缩包（~85MB）
├── test.js              # 临时测试文件（可删除）
└── electron-v18.3.5-win32-x64.zip  # 临时下载文件（可删除）
```

## 功能清单

| 功能 | 状态 | 实现位置 |
|------|------|---------|
| 透明置顶窗口 | ✅ | main.js (BrowserWindow配置) |
| 2.5D纸片人效果（主层+阴影层+高光层+地面投影） | ✅ | renderer/index.html (CSS) |
| 单击随机表情（😄开心/😃害羞/😮惊讶） | ✅ | renderer/index.html (triggerExpression) |
| 长按摸头享受（😌闭眼+❤爱心粒子） | ✅ | renderer/index.html (startEnjoyMode/spawnHearts) |
| 拖拽移动 | ✅ | renderer/index.html + preload.js (moveWindow IPC) |
| 闲置呼吸动画 | ✅ | renderer/index.html (pet-breathe keyframes) |
| 打包为可分发exe | ✅ | package.json (electron-builder portable配置) |

## 设计决策记录

1. **形象风格**: 2.5D纸片人 — 主人物层 + 背后偏移模糊阴影层（模拟立体） + 顶部高光渐变层（模拟光照） + 底部椭圆投影（模拟地面影子）
2. **活动方式**: 定点停留（不自动漫游）
3. **状态系统**: 纯装饰，无养成属性
4. **宠物尺寸**: 中号（窗口220x320px，图片150x260px）
5. **图片处理**: 不做自动抠图，用户需提前用 remove.bg 等工具抠好背景保存为 pet_photo.png
6. **交互区分**: mousedown 记录起点，移动>5px为拖拽，不移动+<500ms为单击，不移动+>500ms为长按

## 已知问题 & 待修复

- [ ] 窗口偶尔出现后消失（原因不明，可能与Windows透明窗口渲染有关）
- [ ] 表情emoji在部分Windows版本可能显示为黑白方块
- [ ] 无右键菜单/退出按钮，需通过任务管理器关闭
- [ ] 无开机自启动选项
- [ ] electron-builder 因 Windows 符号链接权限问题无法生成 portable exe，目前用 --dir 模式打包再手动压缩zip

## 运行 & 开发命令

```bash
# 进入项目目录
cd C:\Users\liyang\DesktopPet

# 启动开发（必须用 detached 方式，否则 cmd /c 会关闭窗口）
node -e "const cp=require('child_process');const p=cp.spawn('node_modules/electron/dist/electron.exe',['.'],{detached:true,stdio:'ignore'});p.unref();console.log('PID:',p.pid)"

# 打包（--dir 模式，输出到 dist/win-unpacked/）
npx electron-builder --win --dir

# 压缩分发
powershell -Command "Compress-Archive -Path 'dist\win-unpacked\*' -DestinationPath 'dist\DesktopPet.zip' -Force"
```

## 关键技术细节

### 窗口配置 (main.js)
- `frame: false` — 无标题栏
- `transparent: true` — 透明背景
- `alwaysOnTop: true` — 置顶显示
- `backgroundColor: '#00000000'` — 透明背景色
- 窗口位置：屏幕右下角 (screenWidth-280, screenHeight-380)

### IPC 通信
- `window-move`: 渲染进程发送 {deltaX, deltaY}，主进程调用 setPosition 移动窗口
- `resize-window`: 渲染进程发送 {width, height}，主进程调用 setSize 调整窗口大小

### 交互逻辑 (renderer/index.html)
- DRAG_THRESHOLD = 5px：超过此距离视为拖拽
- 长按阈值 = 500ms：超过此时间触发摸头模式
- 表情显示时长 = 1500ms
- 爱心粒子：每次3个，间隔300ms，每800ms循环

### 替换宠物形象
1. 准备一张抠好背景的 PNG 图片
2. 保存为 `assets/pet_photo.png`
3. 重新打包或重启应用即可生效
