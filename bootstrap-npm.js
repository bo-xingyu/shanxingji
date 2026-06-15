// bootstrap-npm.js - 用纯 Node.js 下载并引导 npm
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execSync } = require('child_process');

const NPM_VERSION = '10.9.2'; // LTS 版本
const BOOT_DIR = path.join(__dirname, '.npm-bootstrap');

function log(msg) { console.log(`  ${msg}`); }

function download(url) {
    return new Promise((resolve, reject) => {
        const mod = url.startsWith('https') ? https : http;
        mod.get(url, res => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return download(res.headers.location).then(resolve, reject);
            }
            const chunks = [];
            res.on('data', c => chunks.push(c));
            res.on('end', () => resolve(Buffer.concat(chunks)));
            res.on('error', reject);
        }).on('error', reject);
    });
}

// 简易 tar.gz 解压 (只处理 files, 不处理目录)
function extractTarGz(buf, dest) {
    // 先 gunzip
    const data = zlib.gunzipSync(buf);
    
    // tar 格式: 512 字节 header + file data, 以 512 字节全零结尾
    let offset = 0;
    while (offset < data.length - 512) {
        // 检查是否全零 (tar 结束标记)
        let isEnd = true;
        for (let i = 0; i < 512; i++) {
            if (data[offset + i] !== 0) { isEnd = false; break; }
        }
        if (isEnd) break;

        // 读取文件名 (0-99)
        let name = data.slice(offset, offset + 100).toString('utf8').replace(/\0/g, '');
        
        // 读取文件大小 (124-135, 八进制)
        const sizeStr = data.slice(offset + 124, offset + 136).toString('utf8').replace(/\0/g, '').trim();
        const fileSize = parseInt(sizeStr, 8) || 0;
        
        // 读取类型标志 (156)
        const typeFlag = data[offset + 156];
        
        // 处理长文件名 (GNU tar)
        if (typeFlag === 'L' || typeFlag === 76) {
            const longNameData = data.slice(offset + 512, offset + 512 + fileSize);
            const longName = longNameData.toString('utf8').replace(/\0/g, '');
            // 跳过这个块 + 数据块
            const dataBlocks = Math.ceil(fileSize / 512);
            offset += 512 + dataBlocks * 512;
            
            // 下一个条目使用长文件名
            if (offset < data.length - 512) {
                const nextSizeStr = data.slice(offset + 124, offset + 136).toString('utf8').replace(/\0/g, '').trim();
                const nextSize = parseInt(nextSizeStr, 8) || 0;
                const nextType = data[offset + 156];
                
                if (nextType === 0 || nextType === '0' || nextType === 48) {
                    const filePath = path.join(dest, longName);
                    const dir = path.dirname(filePath);
                    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
                    const fileData = data.slice(offset + 512, offset + 512 + nextSize);
                    fs.writeFileSync(filePath, fileData);
                }
                const nextBlocks = Math.ceil(nextSize / 512);
                offset += 512 + nextBlocks * 512;
            }
            continue;
        }

        // 普通文件
        if (typeFlag === 0 || typeFlag === '0' || typeFlag === 48) {
            const filePath = path.join(dest, name);
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            const fileData = data.slice(offset + 512, offset + 512 + fileSize);
            fs.writeFileSync(filePath, fileData);
        }

        // 跳过 header + data blocks
        const dataBlocks = Math.ceil(fileSize / 512);
        offset += 512 + dataBlocks * 512;
    }
}

async function main() {
    console.log('正在引导 npm...');
    
    // 1. 下载 npm tarball
    const tgzUrl = `https://registry.npmjs.org/npm/-/npm-${NPM_VERSION}.tgz`;
    const tgzPath = path.join(BOOT_DIR, 'npm.tgz');
    
    if (!fs.existsSync(BOOT_DIR)) fs.mkdirSync(BOOT_DIR, { recursive: true });
    
    if (!fs.existsSync(tgzPath)) {
        log(`下载 npm v${NPM_VERSION}...`);
        const buf = await download(tgzUrl);
        fs.writeFileSync(tgzPath, buf);
        log(`下载完成: ${(buf.length / 1024 / 1024).toFixed(1)} MB`);
    } else {
        log('npm tarball 已存在');
    }
    
    // 2. 解压
    const npmDir = path.join(BOOT_DIR, 'package');
    if (!fs.existsSync(npmDir)) {
        log('解压 npm...');
        extractTarGz(fs.readFileSync(tgzPath), BOOT_DIR);
        log('解压完成');
    }
    
    // 3. 测试
    const cliPath = path.join(npmDir, 'bin', 'npm-cli.js');
    if (fs.existsSync(cliPath)) {
        log('npm-cli.js 就绪');
        
        // 创建启动脚本
        const batPath = path.join(BOOT_DIR, 'npm.bat');
        fs.writeFileSync(batPath, `@echo off\nnode "${cliPath}" %*\n`);
        
        const shPath = path.join(BOOT_DIR, 'npm.sh');
        fs.writeFileSync(shPath, `#!/bin/sh\nnode "${cliPath}" "$@"\n`);
        fs.chmodSync(shPath, '755');
        
        // 测试运行
        try {
            const ver = execSync(`node "${cliPath}" --version`, { encoding: 'utf8', cwd: BOOT_DIR });
            log(`npm 引导成功! 版本: ${ver.trim()}`);
            log(`启动脚本: ${batPath}`);
        } catch (e) {
            log('npm 测试失败: ' + e.message);
        }
    } else {
        log('npm-cli.js 未找到');
    }
}

main().catch(e => {
    console.error('引导失败:', e.message);
    process.exit(1);
});
