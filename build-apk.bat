@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

echo ============================================================
echo   山行记 APP 打包脚本 v1.0
echo ============================================================
echo.

:: 检查 npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] 未检测到 npm，正在尝试配置...
    
    :: 尝试常见 Node.js 安装路径
    set "NODE_PATHS=C:\Program Files\nodejs;C:\Program Files (x86)\nodejs;%LOCALAPPDATA%\Programs\nodejs;%APPDATA%\nvm;%USERPROFILE%\.nvm\versions\node"
    
    for %%P in (%NODE_PATHS%) do (
        if exist "%%P\npm.cmd" (
            set "PATH=%%P;!PATH!"
            echo [√] 找到 Node.js: %%P
            goto :found_npm
        )
    )
    
    echo.
    echo [X] 未找到 npm！请先安装 Node.js:
    echo     方法1: winget install OpenJS.NodeJS.LTS
    echo     方法2: 访问 https://nodejs.org 下载安装
    echo.
    echo 安装完成后重新运行此脚本。
    pause
    exit /b 1
)

:found_npm
echo [√] npm 版本:
call npm --version
echo.

:: 进入项目目录
cd /d "%~dp0"
echo [√] 项目目录: %CD%
echo.

:: 第1步: 初始化 npm 项目
echo [1/6] 初始化 npm 项目...
if not exist "package.json" (
    call npm init -y >nul 2>&1
    echo     创建 package.json
) else (
    echo     package.json 已存在
)
echo.

:: 第2步: 安装 Capacitor
echo [2/6] 安装 Capacitor 核心包 (首次较慢)...
call npm install @capacitor/core @capacitor/cli @capacitor/android --save >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] npm install 失败，尝试使用国内镜像...
    call npm install @capacitor/core @capacitor/cli @capacitor/android --save --registry=https://registry.npmmirror.com >nul 2>&1
)
if %errorlevel% neq 0 (
    echo [X] Capacitor 安装失败，请检查网络
    pause
    exit /b 1
)
echo [√] Capacitor 已安装
echo.

:: 第3步: 初始化 Capacitor 项目
echo [3/6] 初始化 Capacitor 项目...
if not exist "capacitor.config.json" (
    (
        echo {
        echo   "appId": "com.shanxingji.hiking",
        echo   "appName": "山行记",
        echo   "webDir": ".",
        echo   "server": {
        echo     "androidScheme": "https"
        echo   },
        echo   "android": {
        echo     "backgroundColor": "#f0f4f0"
        echo   }
        echo }
    ) > capacitor.config.json
    echo [√] 创建 capacitor.config.json
) else (
    echo     capacitor.config.json 已存在
)
echo.

:: 第4步: 添加 Android 平台
echo [4/6] 添加 Android 平台...
if not exist "android" (
    call npx cap add android 2>nul
    if %errorlevel% neq 0 (
        echo [!] cap add android 失败
        echo     可能需要 Android SDK，请确保已安装 Android Studio
        echo     或者使用在线打包方案 (见下方说明)
        echo.
        goto :online_solution
    )
    echo [√] Android 平台已添加
) else (
    echo     android 目录已存在
)
echo.

:: 第5步: 同步 Web 资源
echo [5/6] 同步 Web 资源到 Android 项目...
call npx cap sync android >nul 2>&1
echo [√] 同步完成
echo.

:: 第6步: 尝试构建 APK
echo [6/6] 构建 APK...
if exist "android\gradlew.bat" (
    cd android
    call gradlew.bat assembleDebug 2>nul
    if %errorlevel% equ 0 (
        echo.
        echo ============================================================
        echo   ✅ APK 构建成功！
        echo   路径: android\app\build\outputs\apk\debug\app-debug.apk
        echo ============================================================
    ) else (
        echo [!] Gradle 构建失败，请检查 Android SDK 配置
    )
    cd ..
) else (
    echo [!] 未找到 gradlew，请先安装 Android Studio
)
echo.
goto :end

:online_solution
echo ============================================================
echo   替代方案：在线打包 APK
echo ============================================================
echo.
echo  方案1: PWABuilder (推荐，无需安装任何工具)
echo  ─────────────────────────────────────────────
echo  1. 先用本地服务器启动项目:
echo     npx http-server . -p 8080 -c-1
echo  2. 用 ngrok 暴露到公网:
echo     npx ngrok http 8080
echo  3. 访问 https://pwabuilder.com
echo  4. 输入公网地址，生成 APK
echo.
echo  方案2: Capacitor + Android Studio
echo  ─────────────────────────────────────────────
echo  1. 安装 Android Studio: https://developer.android.com/studio
echo  2. 安装 Android SDK (API 33+)
echo  3. 重新运行此脚本
echo.
echo  方案3: 直接使用 PWA (最简单)
echo  ─────────────────────────────────────────────
echo  1. 手机 Chrome 打开项目地址
echo  2. 菜单 → 添加到主屏幕
echo  3. 即可像原生 APP 一样使用！
echo ============================================================

:end
echo.
pause
