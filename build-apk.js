#!/usr/bin/env node
/**
 * 山行记 - 一键打包 APK 脚本
 * 自动检测环境、安装依赖、构建 APK
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const PROJECT_DIR = __dirname;
const PACKAGE_JSON = path.join(PROJECT_DIR, 'package.json');
const CAP_CONFIG = path.join(PROJECT_DIR, 'capacitor.config.json');

// ============ 工具函数 ============

function log(icon, msg) { console.log(`  ${icon} ${msg}`); }
function banner(msg) {
    console.log('\n' + '═'.repeat(50));
    console.log(`  ${msg}`);
    console.log('═'.repeat(50));
}

function run(cmd, opts = {}) {
    try {
        return execSync(cmd, { 
            cwd: PROJECT_DIR, 
            encoding: 'utf8', 
            stdio: opts.silent ? 'pipe' : 'inherit',
            timeout: opts.timeout || 300000,
            ...opts 
        });
    } catch (e) {
        if (!opts.optional) throw e;
        return null;
    }
}

function findNpm() {
    // 检查 PATH 中的 npm
    try {
        run('npm --version', { silent: true });
        return 'npm';
    } catch (e) {}

    // 常见路径
    const paths = [
        'C:\\Program Files\\nodejs\\npm.cmd',
        'C:\\Program Files (x86)\\nodejs\\npm.cmd',
        path.join(process.env.LOCALAPPDATA || '', 'Programs\\nodejs\\npm.cmd'),
        path.join(process.env.HOME || '', '.nvm/current/bin/npm'),
        '/usr/local/bin/npm',
        '/usr/bin/npm',
    ];
    
    for (const p of paths) {
        if (fs.existsSync(p)) {
            process.env.PATH = path.dirname(p) + path.delimiter + process.env.PATH;
            return p;
        }
    }
    return null;
}

function getNpx() {
    try {
        run('npx --version', { silent: true });
        return 'npx';
    } catch (e) {
        return null;
    }
}

// ============ 主流程 ============

async function main() {
    banner('🏔️  山行记 APK 打包工具');
    console.log('');

    // 第1步: 检查 npm
    log('🔍', '检测 npm...');
    const npm = findNpm();
    const npx = getNpx();
    
    if (!npm) {
        log('❌', '未找到 npm!');
        console.log('');
        console.log('  请先安装 Node.js (包含 npm):');
        console.log('  ─────────────────────────────');
        console.log('  Windows:  winget install OpenJS.NodeJS.LTS');
        console.log('  macOS:    brew install node');
        console.log('  Linux:    sudo apt install nodejs npm');
        console.log('  或访问:   https://nodejs.org');
        console.log('');
        console.log('  安装后重新运行此脚本。');
        process.exit(1);
    }

    const npmVersion = run('npm --version', { silent: true }).trim();
    log('✅', `npm v${npmVersion}`);

    // 第2步: 初始化 package.json
    log('📦', '初始化项目...');
    if (!fs.existsSync(PACKAGE_JSON)) {
        run('npm init -y', { silent: true });
        log('✅', '创建 package.json');
    } else {
        log('ℹ️', 'package.json 已存在');
    }

    // 第3步: 安装 Capacitor
    log('📥', '安装 Capacitor (首次可能较慢)...');
    const registry = '--registry=https://registry.npmmirror.com';
    
    try {
        run(`npm install @capacitor/core @capacitor/cli @capacitor/android ${registry}`, 
            { timeout: 300000 });
        log('✅', 'Capacitor 已安装');
    } catch (e) {
        log('⚠️', '使用淘宝镜像重试...');
        try {
            run(`npm install @capacitor/core @capacitor/cli @capacitor/android --registry=https://registry.npmmirror.com`);
            log('✅', 'Capacitor 已安装 (镜像)');
        } catch (e2) {
            log('❌', 'Capacitor 安装失败: ' + e2.message);
            process.exit(1);
        }
    }

    // 第4步: 创建 capacitor.config.json
    log('⚙️', '配置 Capacitor...');
    if (!fs.existsSync(CAP_CONFIG)) {
        const config = {
            appId: 'com.shanxingji.hiking',
            appName: '山行记',
            webDir: '.',
            server: { androidScheme: 'https' },
            android: { backgroundColor: '#f0f4f0' }
        };
        fs.writeFileSync(CAP_CONFIG, JSON.stringify(config, null, 2));
        log('✅', '创建 capacitor.config.json');
    } else {
        log('ℹ️', 'capacitor.config.json 已存在');
    }

    // 第5步: 添加 Android 平台
    log('🤖', '添加 Android 平台...');
    if (!fs.existsSync(path.join(PROJECT_DIR, 'android'))) {
        try {
            run('npx cap add android');
            log('✅', 'Android 平台已添加');
        } catch (e) {
            log('❌', 'Android 平台添加失败');
            log('💡', '需要 Android SDK。请安装 Android Studio:');
            log('', '  https://developer.android.com/studio');
            log('', '');
            log('', '或使用在线打包方案:');
            log('', '  1. npx http-server . -p 8080 -c-1');
            log('', '  2. 访问 https://pwabuilder.com');
            printPWAGuide();
            process.exit(1);
        }
    } else {
        log('ℹ️', 'android 目录已存在');
    }

    // 第6步: 同步
    log('🔄', '同步 Web 资源...');
    run('npx cap sync android');
    log('✅', '同步完成');

    // 第7步: 构建
    log('🔨', '构建 APK...');
    const gradlew = path.join(PROJECT_DIR, 'android', process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
    
    if (fs.existsSync(gradlew)) {
        try {
            run(`${gradlew} assembleDebug`, { cwd: path.join(PROJECT_DIR, 'android') });
            const apkPath = path.join(PROJECT_DIR, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
            if (fs.existsSync(apkPath)) {
                banner('✅ APK 构建成功！');
                log('📍', `路径: ${apkPath}`);
                log('📱', '传到手机安装即可使用');
            }
        } catch (e) {
            log('❌', 'Gradle 构建失败: ' + e.message);
        }
    } else {
        log('❌', '未找到 Gradle wrapper');
    }
}

function printPWAGuide() {
    banner('📱 替代方案：PWA 安装到手机 (无需 APK)');
    console.log(`
  PWA 可以像原生 APP 一样安装到手机主屏幕：

  安卓 Chrome:
  ────────────
  1. 手机浏览器打开项目地址
  2. 菜单 (⋮) → 「添加到主屏幕」
  3. 确认 → 桌面出现「山行记」图标

  iPhone Safari:
  ──────────────
  1. Safari 打开项目地址
  2. 点分享按钮 (□↑)
  3. 「添加到主屏幕」→ 添加
  4. 桌面出现「山行记」图标

  效果:
  ─────
  ✅ 全屏显示（无地址栏）
  ✅ 启动画面
  ✅ 离线可用
  ✅ 和原生 APP 几乎一样
`);
}

main().catch(e => {
    log('❌', '错误: ' + e.message);
    process.exit(1);
});
