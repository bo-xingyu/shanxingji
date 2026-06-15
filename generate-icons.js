// generate-icons.js - 生成山行记 APP 图标 (纯 Node.js, 无外部依赖)
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPNG(size, r, g, b, text) {
    // 创建 RGBA 像素数据
    const pixels = Buffer.alloc(size * size * 4);
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size * 0.42;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const dx = x - centerX;
            const dy = y - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= radius) {
                // 圆形内部 - 渐变效果
                const t = dist / radius;
                const cr = Math.round(r * (1 - t * 0.3));
                const cg = Math.round(g * (1 - t * 0.3));
                const cb = Math.round(b * (1 - t * 0.3));
                pixels[idx] = cr;
                pixels[idx + 1] = cg;
                pixels[idx + 2] = cb;
                pixels[idx + 3] = 255;
            } else if (dist <= radius + 2) {
                // 抗锯齿边缘
                pixels[idx] = r;
                pixels[idx + 1] = g;
                pixels[idx + 2] = b;
                pixels[idx + 3] = Math.round(255 * Math.max(0, 1 - (dist - radius) / 2));
            } else {
                // 透明区域
                pixels[idx] = 0;
                pixels[idx + 1] = 0;
                pixels[idx + 2] = 0;
                pixels[idx + 3] = 0;
            }
        }
    }

    // 绘制简易山形 (白色)
    const white = [255, 255, 255, 255];
    const mountainBase = size * 0.65;
    const mountainTop = size * 0.25;
    const mountainLeft = size * 0.2;
    const mountainRight = size * 0.8;
    const mountainMid = size * 0.5;

    // 左侧山峰
    for (let y = Math.round(mountainTop); y < Math.round(mountainBase); y++) {
        const progress = (y - mountainTop) / (mountainBase - mountainTop);
        const leftEdge = mountainMid - progress * (mountainMid - mountainLeft);
        const rightEdge = mountainMid + progress * (mountainRight - mountainMid) * 0.6;
        for (let x = Math.round(leftEdge); x < Math.round(rightEdge); x++) {
            if (x >= 0 && x < size && y >= 0 && y < size) {
                const idx = (y * size + x) * 4;
                pixels[idx] = white[0];
                pixels[idx + 1] = white[1];
                pixels[idx + 2] = white[2];
                pixels[idx + 3] = white[3];
            }
        }
    }

    // 右侧小山峰
    const peak2Top = size * 0.35;
    const peak2Mid = size * 0.62;
    for (let y = Math.round(peak2Top); y < Math.round(mountainBase); y++) {
        const progress = (y - peak2Top) / (mountainBase - peak2Top);
        const leftEdge = peak2Mid - progress * (peak2Mid - size * 0.38);
        const rightEdge = peak2Mid + progress * (mountainRight - peak2Mid) * 0.8;
        for (let x = Math.round(leftEdge); x < Math.round(rightEdge); x++) {
            if (x >= 0 && x < size && y >= 0 && y < size) {
                const idx = (y * size + x) * 4;
                pixels[idx] = white[0];
                pixels[idx + 1] = white[1];
                pixels[idx + 2] = white[2];
                pixels[idx + 3] = Math.round(200); // 稍透明做层次感
            }
        }
    }

    // 底部横线（地面）
    const groundY = Math.round(mountainBase);
    for (let gy = groundY; gy < Math.min(groundY + Math.round(size * 0.04), size); gy++) {
        for (let x = Math.round(size * 0.15); x < Math.round(size * 0.85); x++) {
            const idx = (gy * size + x) * 4;
            pixels[idx] = 255;
            pixels[idx + 1] = 255;
            pixels[idx + 2] = 255;
            pixels[idx + 3] = 180;
        }
    }

    // 构建 PNG
    const png = [];
    
    // Signature
    png.push(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

    // IHDR
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(size, 0);
    ihdr.writeUInt32BE(size, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    ihdr[10] = 0; // compression
    ihdr[11] = 0; // filter
    ihdr[12] = 0; // interlace
    png.push(createChunk('IHDR', ihdr));

    // IDAT
    const rawData = Buffer.alloc(size * (size * 4 + 1));
    for (let y = 0; y < size; y++) {
        rawData[y * (size * 4 + 1)] = 0; // filter none
        pixels.copy(rawData, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
    }
    const compressed = zlib.deflateSync(rawData);
    png.push(createChunk('IDAT', compressed));

    // IEND
    png.push(createChunk('IEND', Buffer.alloc(0)));

    return Buffer.concat(png);
}

function createChunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length, 0);
    const typeBuffer = Buffer.from(type, 'ascii');
    const crcData = Buffer.concat([typeBuffer, data]);
    const crc = crc32(crcData);
    const crcBuffer = Buffer.alloc(4);
    crcBuffer.writeUInt32BE(crc, 0);
    return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
        crc ^= buf[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
        }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

// 生成不同尺寸的图标
const iconDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconDir)) fs.mkdirSync(iconDir, { recursive: true });

const sizes = [
    { size: 72, name: 'icon-72x72.png' },
    { size: 96, name: 'icon-96x96.png' },
    { size: 128, name: 'icon-128x128.png' },
    { size: 144, name: 'icon-144x144.png' },
    { size: 152, name: 'icon-152x152.png' },
    { size: 192, name: 'icon-192x192.png' },
    { size: 384, name: 'icon-384x384.png' },
    { size: 512, name: 'icon-512x512.png' },
];

// 主色: #2d6a4f (45, 106, 79)
console.log('正在生成图标...');
sizes.forEach(({ size, name }) => {
    const png = createPNG(size, 45, 106, 79, '山');
    fs.writeFileSync(path.join(iconDir, name), png);
    console.log(`  ✅ ${name} (${size}x${size})`);
});

// 生成 splash 图标（大尺寸白色）
const splash = createPNG(512, 45, 106, 79, '山');
fs.writeFileSync(path.join(iconDir, 'splash-icon.png'), splash);
console.log('  ✅ splash-icon.png');
console.log('\n🎉 所有图标已生成到 icons/ 目录');
