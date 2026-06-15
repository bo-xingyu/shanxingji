# 🏔️ 山行记 - 登山徒步记录 APP

## 📱 安装到手机（三种方式）

### 方式一：PWA 安装（最简单，推荐）

无需任何工具，手机浏览器直接安装到桌面：

#### 安卓手机（Chrome 浏览器）
1. 在电脑上启动本地服务器：
   ```
   npx http-server . -p 8080 -c-1
   ```
2. 确保手机和电脑在同一 WiFi，手机浏览器打开 `http://电脑IP:8080`
3. 点击浏览器菜单 (⋮) → **「添加到主屏幕」**
4. 确认 → 桌面出现「山行记」图标

#### iPhone（Safari 浏览器）
1. 同上，手机 Safari 打开项目地址
2. 点底部分享按钮 (□↑)
3. **「添加到主屏幕」** → 添加
4. 桌面出现「山行记」图标

> ✅ 全屏显示、启动画面、离线可用，体验接近原生 APP

---

### 方式二：在线打包 APK（无需安装开发工具）

1. 先启动本地服务器，用 ngrok 暴露到公网：
   ```
   npx http-server www -p 8080 -c-1
   npx ngrok http 8080
   ```
2. 访问 [https://pwabuilder.com](https://pwabuilder.com)
3. 输入 ngrok 给的公网地址
4. 点击「Package for stores」→ 选择 Android
5. 下载 APK 文件传到手机安装

---

### 方式三：本地编译 APK（需要开发环境）

#### 前置条件
1. **Node.js** (含 npm): https://nodejs.org
2. **JDK 17+**: `winget install Microsoft.OpenJDK.17`
3. **Android Studio**: https://developer.android.com/studio
   - 安装后打开 SDK Manager 安装 Android SDK 33+

#### 编译步骤
```bash
# 1. 安装依赖
npm install

# 2. 安装 Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# 3. 复制 web 资源到 www 目录
# (已包含在项目中)

# 4. 同步到 Android 项目
npx cap sync android

# 5. 构建 APK
cd android && ./gradlew assembleDebug

# APK 路径: android/app/build/outputs/apk/debug/app-debug.apk
```

或直接运行：
```bash
node build-apk.js
```

---

## 🔤 字体说明

项目包含瑞美加张清平硬笔楷书字体：
- **汉字** → 楷体（通过 unicode-range 自动匹配）
- **英文/数字** → Apple SF Pro / 系统字体
- 设置中可切换三种字体方案

---

## 📦 项目结构

```
hiking-tracker/
├── index.html          # 主页面
├── style.css           # 样式
├── app.js              # 应用逻辑
├── sw.js               # Service Worker (离线缓存)
├── manifest.json       # PWA 清单
├── capacitor.config.json  # Capacitor 配置
├── build-apk.bat       # Windows 一键打包
├── build-apk.js        # 跨平台打包脚本
├── bootstrap-npm.js    # npm 引导脚本
├── fonts/
│   └── kaishu.ttf      # 硬笔楷书字体
├── icons/              # APP 图标 (各尺寸)
├── www/                # 打包用 web 资源副本
└── android/            # Android 项目 (cap add 后生成)
```

---

## ⚠️ 注意事项

- 数据存储在浏览器 localStorage，清除浏览器数据会丢失
- 建议定期使用「设置 → 导出全部数据」备份
- GPS 导航需要浏览器定位权限
- 离线使用需先联网加载一次 CDN 资源 (Leaflet, Chart.js)
