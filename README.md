# 羽毛球步伐训练 PWA

一款帮助羽毛球爱好者进行步伐训练的工具软件，支持离线使用。

## 功能特点

- **三种训练模式**：主动步伐、被动步伐、随机步伐
- **语音+视觉提示**：语音播报位置，场地高亮显示
- **可调参数**：所有时间参数均可自定义
- **离线支持**：首次访问后可完全离线使用
- **PWA应用**：可添加到iPad主屏幕

## 快速开始

### 本地测试

1. 直接打开 `index.html` 文件即可使用基础功能
2. 或使用本地服务器（推荐）：
   ```bash
   # Python 3
   python -m http.server 8000

   # 然后访问 http://localhost:8000
   ```

### 部署到 GitHub Pages

1. 创建 GitHub 仓库
2. 上传所有文件到仓库
3. 在仓库设置中启用 GitHub Pages
4. 选择 main 分支和根目录
5. 访问提供的 URL

## 使用说明

### 训练模式

- **主动步伐**：间隔较慢（2-3秒），模拟我方占优势的情况
- **被动步伐**：间隔较快（1-1.5秒），模拟被动防守，后场自动补偿时间
- **随机步伐**：混合主动和被动节奏，贴合实战

### 参数设置

所有参数都可以在设置面板中调整：
- 每组次数（默认20次）
- 训练组数（默认1组）
- 组间休息时间（默认30秒）
- 主动/被动步伐间隔
- 后场补偿时间
- 突然加速比例

### iPad 使用

1. 在 Safari 中打开应用 URL
2. 点击分享按钮
3. 选择"添加到主屏幕"
4. 设置应用名称
5. 从主屏幕启动，像原生 App 一样使用

## 图标生成

项目包含了 SVG 图标文件（`icons/icon.svg`），需要转换为 PNG 格式：

### 方法1：使用在线工具
1. 访问 https://cloudconvert.com/svg-to-png
2. 上传 `icons/icon.svg`
3. 设置尺寸为 192x192，导出为 `icon-192.png`
4. 设置尺寸为 512x512，导出为 `icon-512.png`
5. 将两个文件放到 `icons/` 目录

### 方法2：使用命令行工具
```bash
# 使用 ImageMagick
convert -background none -resize 192x192 icons/icon.svg icons/icon-192.png
convert -background none -resize 512x512 icons/icon.svg icons/icon-512.png
```

## 项目结构

```
badminton_train/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── app.js          # 主应用逻辑
│   ├── trainer.js      # 训练控制器
│   └── speech.js       # 语音模块
├── manifest.json       # PWA 配置
├── sw.js              # Service Worker
├── icons/             # 应用图标
│   └── icon.svg       # SVG 图标源文件
├── 设计方案.md         # 设计文档
└── 技术选型文档.md     # 技术文档
```

## 技术栈

- 原生 HTML/CSS/JavaScript
- Web Speech API（语音合成）
- Service Worker + PWA（离线支持）
- localStorage（设置持久化）

## 浏览器兼容性

- **主要支持**：Safari (iPad)
- **次要支持**：Chrome、Edge（桌面浏览器）

## 开发说明

### 修改代码

1. 修改 HTML/CSS/JS 文件
2. 更新 `sw.js` 中的 `CACHE_NAME` 版本号
3. 测试功能
4. 提交到 GitHub

### 调试

- 使用浏览器开发者工具
- 查看 Console 日志
- 检查 Application > Service Workers 状态

## 许可证

MIT License
