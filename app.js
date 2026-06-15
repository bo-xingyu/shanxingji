/* ============================================================
   山行记 - 登山徒步记录 APP 主逻辑
   ============================================================ */

// === 常量 ===
const STORAGE_KEY = 'hiking-tracker-data';
const ROUTE_STORAGE_KEY = 'hiking-tracker-routes';
const FONT_STORAGE_KEY = 'hiking-tracker-font';
const WEATHER_MAP = {
    sunny: '☀️ 晴天', cloudy: '⛅ 多云', overcast: '☁️ 阴天',
    rainy: '🌧️ 雨天', snowy: '❄️ 雪天', foggy: '🌫️ 雾天', windy: '💨 大风'
};
const DIFFICULTY_MAP = {
    easy: '🟢 入门', moderate: '🟡 进阶', hard: '🔴 挑战', extreme: '⚫ 极限'
};

// 中国省份列表
const PROVINCES = [
    '北京','天津','上海','重庆',
    '河北','山西','辽宁','吉林','黑龙江',
    '江苏','浙江','安徽','福建','江西','山东',
    '河南','湖北','湖南','广东','海南',
    '四川','贵州','云南','陕西','甘肃','青海',
    '台湾','内蒙古','广西','西藏','宁夏','新疆',
    '香港','澳门'
];

// 预设名山坐标 (山名: [lat, lng, 省份])
const FAMOUS_MOUNTAINS = {
    '泰山': [36.2500, 117.1000, '山东'],
    '华山': [34.4756, 110.0893, '陕西'],
    '衡山': [27.2500, 112.7000, '湖南'],
    '恒山': [39.6683, 113.7233, '山西'],
    '嵩山': [34.5000, 112.9333, '河南'],
    '黄山': [30.1300, 118.1700, '安徽'],
    '庐山': [29.5670, 115.9870, '江西'],
    '峨眉山': [29.5200, 103.3300, '四川'],
    '武当山': [32.4000, 111.0000, '湖北'],
    '九华山': [30.4800, 117.8000, '安徽'],
    '五台山': [39.0200, 113.5700, '山西'],
    '普陀山': [30.0067, 122.3833, '浙江'],
    '武夷山': [27.7500, 117.6800, '福建'],
    '长白山': [42.0000, 128.0500, '吉林'],
    '玉龙雪山': [27.1000, 100.1700, '云南'],
    '天山': [43.8000, 87.6000, '新疆'],
    '珠穆朗玛峰': [27.9881, 86.9250, '西藏'],
    '武功山': [27.4500, 114.1800, '江西'],
    '张家界': [29.3200, 110.4300, '湖南'],
    '老君山': [33.7500, 111.6500, '河南'],
    '梵净山': [27.9000, 108.6800, '贵州'],
    '三清山': [28.9000, 118.0600, '江西'],
    '雁荡山': [28.3800, 121.0500, '浙江'],
    '千山': [41.0200, 123.1500, '辽宁'],
    '青城山': [30.9000, 103.5700, '四川'],
    '龙虎山': [28.1000, 117.0000, '江西'],
    '齐云山': [29.8000, 118.0800, '安徽'],
    '莫干山': [30.5500, 119.8700, '浙江'],
    '天柱山': [30.7300, 116.4300, '安徽'],
    '井冈山': [26.5800, 114.1700, '江西'],
    '太白山': [33.9700, 107.7600, '陕西'],
    '四姑娘山': [31.1000, 102.9000, '四川'],
    '贡嘎雪山': [29.6000, 101.8800, '四川'],
    '梅里雪山': [28.3600, 98.6800, '云南'],
    '南迦巴瓦峰': [29.6000, 95.0500, '西藏'],
    '稻城三神山': [29.0300, 100.3000, '四川'],
    '海坨山': [40.5700, 115.8300, '北京'],
    '香山': [39.9900, 116.1800, '北京'],
    '佘山': [31.1000, 121.1900, '上海'],
    '紫金山': [32.0500, 118.8500, '江苏'],
    '白云山': [23.1700, 113.2700, '广东'],
    '莲花山': [22.9500, 113.8700, '广东'],
    '梧桐山': [22.5600, 114.1700, '广东'],
    '鼓山': [26.0500, 119.3800, '福建'],
    '崂山': [36.1700, 120.6300, '山东'],
    '云台山': [35.4300, 113.3700, '河南'],
    '神农架': [31.7500, 110.6800, '湖北'],
    '天门山': [29.0500, 110.4800, '湖南'],
    '明月山': [27.6200, 114.3200, '江西'],
    '太姥山': [27.1200, 120.2000, '福建'],
    '清源山': [24.9200, 118.6000, '福建'],
    '华蓥山': [30.3500, 106.7700, '重庆'],
    '金佛山': [29.0200, 107.1800, '重庆'],
    '仙女山': [29.4500, 107.7700, '重庆']
};

// === 全局变量 ===
let activities = [];
let routes = [];
let footprintMap = null;
let mapMarkers = null;
let mapTileLayer = null;
let isDarkMap = false;
let chartCount = null;
let chartDistance = null;
let chartDifficulty = null;
let chartWeather = null;

// === 初始化 ===
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initProvinceSelect();
    initFormDate();
    initFormEvents();
    initRouteDropZone();
    loadFontPreference();

    // 启动页延迟
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        splash.classList.add('fade-out');
        setTimeout(() => {
            splash.style.display = 'none';
            document.getElementById('app').classList.remove('hidden');
            refreshHomeData();
        }, 600);
    }, 1500);
});

// ============================================================
//  数据管理
// ============================================================
function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        activities = raw ? JSON.parse(raw) : [];
        const routeRaw = localStorage.getItem(ROUTE_STORAGE_KEY);
        routes = routeRaw ? JSON.parse(routeRaw) : [];
    } catch (e) {
        console.error('Failed to load data:', e);
        activities = [];
        routes = [];
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    } catch (e) {
        console.error('Failed to save data:', e);
        showToast('保存失败，存储空间可能已满', 'error');
    }
}

function exportData() {
    const data = JSON.stringify(activities, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `山行记_备份_${formatDate(new Date(), 'YYYYMMDD')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('数据已导出', 'success');
}

function importData() {
    document.getElementById('import-file').click();
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (!Array.isArray(imported)) throw new Error('格式错误');
            const count = imported.length;
            if (confirm(`即将导入 ${count} 条记录，是否合并？\n（取消将替换所有数据）`)) {
                const existIds = new Set(activities.map(a => a.id));
                const newItems = imported.filter(a => !existIds.has(a.id));
                activities = [...activities, ...newItems];
            } else {
                activities = imported;
            }
            saveData();
            refreshHomeData();
            closeSettings();
            showToast(`成功导入 ${count} 条记录`, 'success');
        } catch (err) {
            showToast('导入失败：文件格式不正确', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function clearAllData() {
    if (confirm('⚠️ 确定要清除所有数据吗？此操作不可恢复！')) {
        if (confirm('再次确认：真的要删除所有登山记录？')) {
            activities = [];
            saveData();
            refreshHomeData();
            closeSettings();
            showToast('所有数据已清除', 'warning');
        }
    }
}

function loadSampleData() {
    const sampleActivities = [
        {
            id: (Date.now() - 86400000 * 60).toString(),
            mountainName: '泰山', date: getDateOffset(-60),
            distance: 14.5, duration: 390, elevation: 1545,
            difficulty: 'hard', weather: 'sunny',
            lat: 36.25, lng: 117.10, province: '山东',
            notes: '夜爬泰山看日出！凌晨2点出发，5点半到达日观峰。云海翻涌，日出金光万丈，值了！',
            companions: '老王, 小李'
        },
        {
            id: (Date.now() - 86400000 * 45).toString(),
            mountainName: '黄山', date: getDateOffset(-45),
            distance: 18.2, duration: 480, elevation: 1864,
            difficulty: 'hard', weather: 'cloudy',
            lat: 30.13, lng: 118.17, province: '安徽',
            notes: '黄山归来不看岳。迎客松、飞来石、西海大峡谷都走了，腿已废但心满意足。',
            companions: ''
        },
        {
            id: (Date.now() - 86400000 * 30).toString(),
            mountainName: '武功山', date: getDateOffset(-30),
            distance: 22.0, duration: 540, elevation: 1918,
            difficulty: 'hard', weather: 'sunny',
            lat: 27.45, lng: 114.18, province: '江西',
            notes: '高山草甸绝美！从沈子村上，走到金顶，一路云海相伴。露营看星空，第二天看日出。',
            companions: '驴友群'
        },
        {
            id: (Date.now() - 86400000 * 20).toString(),
            mountainName: '莫干山', date: getDateOffset(-20),
            distance: 8.5, duration: 180, elevation: 719,
            difficulty: 'easy', weather: 'overcast',
            lat: 30.55, lng: 119.87, province: '浙江',
            notes: '周末休闲徒步，竹海很舒服，适合带家人来。',
            companions: '家人'
        },
        {
            id: (Date.now() - 86400000 * 14).toString(),
            mountainName: '华山', date: getDateOffset(-14),
            distance: 16.0, duration: 420, elevation: 2155,
            difficulty: 'extreme', weather: 'sunny',
            lat: 34.4756, lng: 110.0893, province: '陕西',
            notes: '长空栈道和鹞子翻身都体验了！华山论剑处打卡。自古华山一条路，诚不我欺。',
            companions: '阿强'
        },
        {
            id: (Date.now() - 86400000 * 7).toString(),
            mountainName: '香山', date: getDateOffset(-7),
            distance: 6.0, duration: 120, elevation: 557,
            difficulty: 'easy', weather: 'cloudy',
            lat: 39.99, lng: 116.18, province: '北京',
            notes: '红叶季的香山，人山人海但景色确实漂亮。',
            companions: ''
        },
        {
            id: (Date.now() - 86400000 * 3).toString(),
            mountainName: '梧桐山', date: getDateOffset(-3),
            distance: 10.5, duration: 240, elevation: 944,
            difficulty: 'moderate', weather: 'sunny',
            lat: 22.56, lng: 114.17, province: '广东',
            notes: '深圳第一峰，从梧桐山村上山，好汉坡最后一段很陡。山顶可以俯瞰整个深圳和香港。',
            companions: '小陈, 阿杰'
        },
        {
            id: (Date.now() - 86400000 * 1).toString(),
            mountainName: '白云山', date: getDateOffset(-1),
            distance: 5.5, duration: 100, elevation: 382,
            difficulty: 'easy', weather: 'sunny',
            lat: 23.17, lng: 113.27, province: '广东',
            notes: '周末晨练，摩星岭上看广州全景。',
            companions: ''
        }
    ];

    const existNames = new Set(activities.map(a => a.mountainName + a.date));
    const newItems = sampleActivities.filter(a => !existNames.has(a.mountainName + a.date));
    activities = [...activities, ...newItems];
    saveData();
    refreshHomeData();
    closeSettings();
    showToast(`已加载 ${newItems.length} 条示例数据`, 'success');
}

// ============================================================
//  页面切换
// ============================================================
function switchPage(pageName) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageName}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector(`.nav-item[data-page="${pageName}"]`).classList.add('active');

    switch (pageName) {
        case 'home': refreshHomeData(); break;
        case 'stats': refreshStats(); break;
        case 'footprint': initFootprintMap(); break;
        case 'record': initFormDate(); break;
        case 'routes': refreshRouteList(); break;
    }
}

// ============================================================
//  首页
// ============================================================
function refreshHomeData() {
    const now = new Date();
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    document.getElementById('header-date').textContent =
        `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekDays[now.getDay()]}`;

    const totalMountains = activities.length;
    const totalDistance = activities.reduce((s, a) => s + (a.distance || 0), 0);
    const totalElevation = activities.reduce((s, a) => s + (a.elevation || 0), 0);
    const uniquePlaces = new Set(activities.map(a => a.mountainName)).size;

    animateNumber('stat-total-mountains', totalMountains);
    animateNumber('stat-total-distance', totalDistance, 1);
    animateNumber('stat-total-places', uniquePlaces);
    animateNumber('stat-total-elevation', totalElevation, 0);

    const weekStart = getWeekStart();
    const weekActs = activities.filter(a => new Date(a.date) >= weekStart);
    document.getElementById('weekly-count').textContent = `${weekActs.length} 次`;
    document.getElementById('weekly-distance').textContent =
        `${weekActs.reduce((s, a) => s + (a.distance || 0), 0).toFixed(1)} km`;

    const container = document.getElementById('recent-activities');
    const sorted = [...activities].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = sorted.slice(0, 8);

    if (recent.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🥾</div>
                <p>还没有活动记录</p>
                <p class="empty-hint">点击底部「记录」开始你的第一次登山</p>
            </div>`;
        return;
    }

    container.innerHTML = recent.map(a => {
        const icon = getDifficultyEmoji(a.difficulty);
        const weather = WEATHER_MAP[a.weather] || '';
        return `
            <div class="activity-item" onclick="showDetail('${a.id}')">
                <div class="activity-icon">${icon}</div>
                <div class="activity-info">
                    <div class="activity-name">${escapeHtml(a.mountainName)}</div>
                    <div class="activity-meta">${weather} ${a.province || ''} · ${formatDate(new Date(a.date))}</div>
                </div>
                <div class="activity-stats">
                    <div class="activity-distance">${(a.distance || 0).toFixed(1)} km</div>
                    <div class="activity-date-small">${formatDuration(a.duration)}</div>
                </div>
            </div>`;
    }).join('');
}

// ============================================================
//  记录表单
// ============================================================
function initFormDate() {
    document.getElementById('activity-date').value = new Date().toISOString().split('T')[0];
}

function initProvinceSelect() {
    const sel = document.getElementById('activity-province');
    PROVINCES.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p; opt.textContent = p;
        sel.appendChild(opt);
    });
}

function initFormEvents() {
    const form = document.getElementById('activity-form');
    const nameInput = document.getElementById('mountain-name');

    form.addEventListener('submit', e => { e.preventDefault(); saveActivity(); });

    nameInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        const sug = document.getElementById('mountain-suggestions');
        if (val.length < 1) { sug.classList.add('hidden'); return; }
        const matches = Object.keys(FAMOUS_MOUNTAINS).filter(n => n.includes(val)).slice(0, 8);
        if (matches.length === 0) { sug.classList.add('hidden'); return; }
        sug.innerHTML = matches.map(name =>
            `<div class="suggestion-item" onclick="selectMountain('${name}')">${name} <small>${FAMOUS_MOUNTAINS[name][2]}</small></div>`
        ).join('');
        sug.classList.remove('hidden');
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.form-group')) {
            document.getElementById('mountain-suggestions').classList.add('hidden');
        }
    });
}

function selectMountain(name) {
    const info = FAMOUS_MOUNTAINS[name];
    document.getElementById('mountain-name').value = name;
    document.getElementById('mountain-suggestions').classList.add('hidden');
    if (info) {
        document.getElementById('activity-lat').value = info[0];
        document.getElementById('activity-lng').value = info[1];
        document.getElementById('activity-province').value = info[2];
    }
}

function saveActivity() {
    const mountainName = document.getElementById('mountain-name').value.trim();
    const date = document.getElementById('activity-date').value;
    if (!mountainName || !date) { showToast('请填写山名和日期', 'error'); return; }

    const hours = parseInt(document.getElementById('activity-duration-hours').value) || 0;
    const minutes = parseInt(document.getElementById('activity-duration-minutes').value) || 0;

    const activity = {
        id: Date.now().toString(),
        mountainName,
        date,
        distance: parseFloat(document.getElementById('activity-distance').value) || 0,
        duration: hours * 60 + minutes,
        elevation: parseInt(document.getElementById('activity-elevation').value) || 0,
        difficulty: document.querySelector('input[name="difficulty"]:checked')?.value || 'moderate',
        weather: document.getElementById('activity-weather').value,
        lat: parseFloat(document.getElementById('activity-lat').value) || null,
        lng: parseFloat(document.getElementById('activity-lng').value) || null,
        province: document.getElementById('activity-province').value || '',
        notes: document.getElementById('activity-notes').value.trim(),
        companions: document.getElementById('activity-companions').value.trim()
    };

    activities.push(activity);
    saveData();
    resetForm();
    showToast('✅ 活动已保存！', 'success');
    setTimeout(() => switchPage('home'), 500);
}

function resetForm() {
    document.getElementById('activity-form').reset();
    initFormDate();
    document.querySelector('input[name="difficulty"][value="moderate"]').checked = true;
}

function getLocation() {
    if (!navigator.geolocation) { showToast('浏览器不支持定位', 'error'); return; }
    showToast('正在获取位置...', 'warning');
    navigator.geolocation.getCurrentPosition(
        pos => {
            document.getElementById('activity-lat').value = pos.coords.latitude.toFixed(6);
            document.getElementById('activity-lng').value = pos.coords.longitude.toFixed(6);
            showToast('📍 位置已获取', 'success');
        },
        err => showToast('获取位置失败：' + err.message, 'error'),
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

// ============================================================
//  活动详情
// ============================================================
function showDetail(id) {
    const a = activities.find(x => x.id === id);
    if (!a) return;

    document.getElementById('detail-title').textContent = a.mountainName;
    const body = document.getElementById('detail-body');
    const weatherText = WEATHER_MAP[a.weather] || '未知';

    body.innerHTML = `
        <div class="detail-header-info">
            <div class="detail-mountain-icon">${getDifficultyEmoji(a.difficulty)}</div>
            <div class="detail-mountain-name">${escapeHtml(a.mountainName)}</div>
            <div class="detail-date">${formatDate(new Date(a.date))} · ${a.province || '未知地区'}</div>
            <div class="detail-weather-badge">${weatherText}</div>
        </div>
        <div class="detail-stats-grid">
            <div class="detail-stat-item"><div class="detail-stat-value">${(a.distance || 0).toFixed(1)}</div><div class="detail-stat-label">公里</div></div>
            <div class="detail-stat-item"><div class="detail-stat-value">${formatDuration(a.duration)}</div><div class="detail-stat-label">用时</div></div>
            <div class="detail-stat-item"><div class="detail-stat-value">${a.elevation || 0}</div><div class="detail-stat-label">爬升(米)</div></div>
            <div class="detail-stat-item"><div class="detail-stat-value">${DIFFICULTY_MAP[a.difficulty] || '未知'}</div><div class="detail-stat-label">难度</div></div>
        </div>
        ${a.notes ? `<div class="detail-section"><div class="detail-section-title">💬 游记</div><div class="detail-notes">${escapeHtml(a.notes)}</div></div>` : ''}
        ${a.companions ? `<div class="detail-section"><div class="detail-section-title">👥 同行</div><div class="detail-notes">${escapeHtml(a.companions)}</div></div>` : ''}
        ${a.lat && a.lng ? `<div class="detail-section"><div class="detail-section-title">📍 位置</div><div class="detail-notes">${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}</div><div id="detail-mini-map" style="height:180px;margin-top:8px;border-radius:8px;overflow:hidden;"></div></div>` : ''}`;

    document.getElementById('btn-delete-activity').onclick = () => {
        if (confirm(`确定要删除「${a.mountainName}」的记录吗？`)) {
            activities = activities.filter(x => x.id !== id);
            saveData(); closeDetailModal(); refreshHomeData();
            showToast('记录已删除', 'warning');
        }
    };

    document.getElementById('modal-detail').classList.remove('hidden');

    if (a.lat && a.lng) {
        setTimeout(() => {
            const m = L.map('detail-mini-map', { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false })
                .setView([a.lat, a.lng], 12);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(m);
            L.marker([a.lat, a.lng]).addTo(m);
        }, 100);
    }
}

function closeDetailModal() {
    document.getElementById('modal-detail').classList.add('hidden');
}

// ============================================================
//  统计页面
// ============================================================
function refreshStats() {
    switchPeriod('week');
}

function switchPeriod(period) {
    document.querySelectorAll('.period-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`.period-tab[data-period="${period}"]`).classList.add('active');

    const now = new Date();
    let startDate;
    switch (period) {
        case 'week': startDate = getWeekStart(); break;
        case 'month': startDate = new Date(now.getFullYear(), now.getMonth(), 1); break;
        case 'year': startDate = new Date(now.getFullYear(), 0, 1); break;
        default: startDate = new Date(2000, 0, 1);
    }

    const filtered = activities.filter(a => new Date(a.date) >= startDate);
    document.getElementById('period-mountains').textContent = filtered.length;
    document.getElementById('period-distance').textContent = `${filtered.reduce((s, a) => s + (a.distance || 0), 0).toFixed(1)} km`;
    document.getElementById('period-duration').textContent = `${(filtered.reduce((s, a) => s + (a.duration || 0), 0) / 60).toFixed(1)} h`;
    document.getElementById('period-elevation').textContent = `${filtered.reduce((s, a) => s + (a.elevation || 0), 0)} m`;

    updateCharts(period, startDate);
    updateRanking(filtered);
}

function updateCharts(period, startDate) {
    const sorted = [...activities].filter(a => new Date(a.date) >= startDate).sort((a, b) => new Date(a.date) - new Date(b.date));
    let labels = [], countData = [], distData = [];

    if (period === 'week') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            labels.push(`周${'日一二三四五六'[d.getDay()]}`);
            const dayActs = sorted.filter(a => a.date === dateStr);
            countData.push(dayActs.length);
            distData.push(dayActs.reduce((s, a) => s + (a.distance || 0), 0));
        }
    } else if (period === 'month') {
        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        for (let w = 0; w < Math.ceil(daysInMonth / 7); w++) {
            const s = w * 7 + 1, e = Math.min((w + 1) * 7, daysInMonth);
            labels.push(`${s}-${e}日`);
            const acts = sorted.filter(a => { const day = new Date(a.date).getDate(); return day >= s && day <= e; });
            countData.push(acts.length);
            distData.push(acts.reduce((x, a) => x + (a.distance || 0), 0));
        }
    } else if (period === 'year') {
        const names = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
        for (let m = 0; m < 12; m++) {
            labels.push(names[m]);
            const acts = sorted.filter(a => new Date(a.date).getMonth() === m);
            countData.push(acts.length);
            distData.push(acts.reduce((s, a) => s + (a.distance || 0), 0));
        }
    } else {
        const years = [...new Set(sorted.map(a => new Date(a.date).getFullYear()))].sort();
        if (years.length === 0) years.push(new Date().getFullYear());
        years.forEach(y => {
            labels.push(`${y}年`);
            const acts = sorted.filter(a => new Date(a.date).getFullYear() === y);
            countData.push(acts.length);
            distData.push(acts.reduce((s, a) => s + (a.distance || 0), 0));
        });
    }

    // 登山次数柱状图
    if (chartCount) chartCount.destroy();
    chartCount = new Chart(document.getElementById('chart-count'), {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: '登山次数', data: countData,
                backgroundColor: 'rgba(45,106,79,0.7)', borderColor: 'rgba(45,106,79,1)',
                borderWidth: 1, borderRadius: 6, barPercentage: 0.6
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });

    // 徒步距离折线图
    if (chartDistance) chartDistance.destroy();
    chartDistance = new Chart(document.getElementById('chart-distance'), {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: '徒步距离(km)', data: distData,
                borderColor: '#40916c', backgroundColor: 'rgba(64,145,108,0.1)',
                fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: '#2d6a4f', borderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });

    // 难度饼图
    const diffCounts = { easy: 0, moderate: 0, hard: 0, extreme: 0 };
    const filtered4Chart = activities.filter(a => new Date(a.date) >= startDate);
    filtered4Chart.forEach(a => { if (diffCounts[a.difficulty] !== undefined) diffCounts[a.difficulty]++; });

    if (chartDifficulty) chartDifficulty.destroy();
    chartDifficulty = new Chart(document.getElementById('chart-difficulty'), {
        type: 'doughnut',
        data: {
            labels: ['入门', '进阶', '挑战', '极限'],
            datasets: [{ data: Object.values(diffCounts), backgroundColor: ['#52b788', '#e9c46a', '#e76f51', '#555'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });

    // 天气饼图
    const weatherCounts = {};
    filtered4Chart.forEach(a => { weatherCounts[a.weather] = (weatherCounts[a.weather] || 0) + 1; });
    const weatherLabels = Object.keys(weatherCounts).map(k => WEATHER_MAP[k] || k);
    const weatherColors = ['#f9c74f', '#90be6d', '#adb5bd', '#4ea8de', '#e8e8e4', '#a2d2ff', '#ff8fab'];

    if (chartWeather) chartWeather.destroy();
    chartWeather = new Chart(document.getElementById('chart-weather'), {
        type: 'doughnut',
        data: {
            labels: weatherLabels,
            datasets: [{ data: Object.values(weatherCounts), backgroundColor: weatherColors, borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
}

function updateRanking(filtered) {
    const container = document.getElementById('ranking-list');
    const mountainCount = {};
    filtered.forEach(a => {
        mountainCount[a.mountainName] = (mountainCount[a.mountainName] || 0) + 1;
    });

    const sorted = Object.entries(mountainCount).sort((a, b) => b[1] - a[1]).slice(0, 10);

    if (sorted.length === 0) {
        container.innerHTML = '<div class="empty-state small"><p>暂无数据</p></div>';
        return;
    }

    container.innerHTML = sorted.map(([name, count], i) => {
        const posClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'normal';
        return `
            <div class="ranking-item">
                <div class="ranking-position ${posClass}">${i + 1}</div>
                <div class="ranking-name">${escapeHtml(name)}</div>
                <div class="ranking-count">${count} 次</div>
            </div>`;
    }).join('');
}

// ============================================================
//  足迹地图
// ============================================================
function initFootprintMap() {
    if (!footprintMap) {
        footprintMap = L.map('footprint-map', {
            center: [35.86, 104.20],
            zoom: 5,
            zoomControl: true,
            attributionControl: false
        });
        mapTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18, attribution: '&copy; OpenStreetMap'
        }).addTo(footprintMap);
        mapMarkers = L.markerClusterGroup({
            maxClusterRadius: 50,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false
        });
        footprintMap.addLayer(mapMarkers);
    }

    // 更新标记
    mapMarkers.clearLayers();
    const withCoords = activities.filter(a => a.lat && a.lng);

    withCoords.forEach(a => {
        const icon = L.divIcon({
            className: '',
            html: `<div style="
                width:36px;height:36px;border-radius:50%;
                background:${getDifficultyColor(a.difficulty)};
                border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3);
                display:flex;align-items:center;justify-content:center;
                font-size:16px;color:#fff;font-weight:bold;
            ">⛰</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18]
        });

        const marker = L.marker([a.lat, a.lng], { icon });
        marker.bindPopup(`
            <div class="map-popup">
                <div class="map-popup-title">${escapeHtml(a.mountainName)}</div>
                <div class="map-popup-info">
                    📅 ${formatDate(new Date(a.date))}<br>
                    🥾 ${(a.distance || 0).toFixed(1)} km · ⬆️ ${a.elevation || 0}m<br>
                    ${WEATHER_MAP[a.weather] || ''} · ${a.province || ''}
                </div>
            </div>
        `);
        mapMarkers.addLayer(marker);
    });

    // 更新底部统计
    const provinces = new Set(withCoords.map(a => a.province).filter(Boolean));
    document.getElementById('map-total-markers').textContent = withCoords.length;
    document.getElementById('map-total-provinces').textContent = provinces.size;
    document.getElementById('map-total-distance').textContent =
        activities.reduce((s, a) => s + (a.distance || 0), 0).toFixed(1);

    // 调整地图视角
    if (withCoords.length > 0) {
        setTimeout(() => {
            const bounds = L.latLngBounds(withCoords.map(a => [a.lat, a.lng]));
            footprintMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
        }, 200);
    }

    // 延迟刷新尺寸（解决隐藏容器加载问题）
    setTimeout(() => footprintMap.invalidateSize(), 100);
    
    // 显示导入的路线轨迹
    showRoutesOnFootprintMap();
}

function fitAllMarkers() {
    const withCoords = activities.filter(a => a.lat && a.lng);
    if (withCoords.length > 0 && footprintMap) {
        const bounds = L.latLngBounds(withCoords.map(a => [a.lat, a.lng]));
        footprintMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
    }
}

function toggleMapStyle() {
    if (!footprintMap || !mapTileLayer) return;
    footprintMap.removeLayer(mapTileLayer);

    if (!isDarkMap) {
        mapTileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 18, attribution: '&copy; CartoDB'
        }).addTo(footprintMap);
        isDarkMap = true;
        showToast('🌙 暗色地图', 'success');
    } else {
        mapTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18, attribution: '&copy; OpenStreetMap'
        }).addTo(footprintMap);
        isDarkMap = false;
        showToast('☀️ 标准地图', 'success');
    }
}

// ============================================================
//  设置弹窗
// ============================================================
function showSettings() {
    document.getElementById('modal-settings').classList.remove('hidden');
}

function closeSettings() {
    document.getElementById('modal-settings').classList.add('hidden');
}

// ============================================================
//  工具函数
// ============================================================
function getDifficultyEmoji(diff) {
    const map = { easy: '🟢', moderate: '🟡', hard: '🔴', extreme: '⚫' };
    return map[diff] || '🟡';
}

function getDifficultyColor(diff) {
    const map = { easy: '#52b788', moderate: '#e9c46a', hard: '#e76f51', extreme: '#555' };
    return map[diff] || '#e9c46a';
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function formatDate(date, fmt) {
    if (fmt === 'YYYYMMDD') {
        return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    }
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${y}年${m}月${d}日`;
}

function formatDuration(minutes) {
    if (!minutes || minutes === 0) return '—';
    if (minutes < 60) return `${minutes}分`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h${m}m` : `${h}h`;
}

function getWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? 6 : day - 1; // 周一为一周开始
    const monday = new Date(now);
    monday.setDate(now.getDate() - diff);
    monday.setHours(0, 0, 0, 0);
    return monday;
}

function getDateOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
}

function animateNumber(elementId, target, decimals = 0) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const start = parseFloat(el.textContent) || 0;
    const diff = target - start;
    const duration = 800;
    const startTime = performance.now();

    function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutCubic
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = start + diff * ease;
        el.textContent = decimals > 0 ? current.toFixed(decimals) : Math.round(current);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ============================================================
//  路线管理模块
// ============================================================

// ============================================================
//  字体管理
// ============================================================
function loadFontPreference() {
    const saved = localStorage.getItem(FONT_STORAGE_KEY) || 'kaishu';
    applyFont(saved);

    // 同步设置弹窗里的 radio
    const radio = document.querySelector(`input[name="font-style"][value="${saved}"]`);
    if (radio) radio.checked = true;

    // 绑定切换事件
    document.querySelectorAll('input[name="font-style"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            applyFont(e.target.value);
            localStorage.setItem(FONT_STORAGE_KEY, e.target.value);
            showToast('🔤 字体已切换', 'success');
        });
    });
}

function applyFont(fontName) {
    const body = document.body;
    body.classList.remove('font-system', 'font-default', 'font-kaishu');
    body.classList.add(`font-${fontName}`);
}

// --- 路线存储 ---
function saveRoutes() {
    try {
        localStorage.setItem(ROUTE_STORAGE_KEY, JSON.stringify(routes));
    } catch (e) {
        showToast('路线保存失败', 'error');
    }
}

// --- 导出/导入全部数据（含路线） ---
function exportAllData() {
    const allData = { activities, routes, exportDate: new Date().toISOString(), version: '1.1' };
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `山行记_全部数据_${formatDate(new Date(), 'YYYYMMDD')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('全部数据已导出', 'success');
}

function importAllData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = JSON.parse(ev.target.result);
                if (data.activities) {
                    activities = data.activities;
                    saveData();
                }
                if (data.routes) {
                    routes = data.routes;
                    saveRoutes();
                }
                refreshHomeData();
                closeSettings();
                showToast(`已导入 ${activities.length} 条活动、${routes.length} 条路线`, 'success');
            } catch (err) {
                showToast('导入失败：文件格式错误', 'error');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// --- GPX 解析器 ---
function parseGPX(xmlText) {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'text/xml');
    
    // 检查解析错误
    const parseError = xml.querySelector('parsererror');
    if (parseError) throw new Error('XML 解析失败');

    const routes_out = [];

    // 解析 <trk> 轨迹
    const tracks = xml.querySelectorAll('trk');
    tracks.forEach(trk => {
        const name = trk.querySelector('name')?.textContent || 
                     trk.querySelector('desc')?.textContent || '未命名路线';
        const points = [];
        
        trk.querySelectorAll('trkseg trkpt').forEach(pt => {
            const lat = parseFloat(pt.getAttribute('lat'));
            const lon = parseFloat(pt.getAttribute('lon'));
            const ele = pt.querySelector('ele') ? parseFloat(pt.querySelector('ele').textContent) : null;
            const time = pt.querySelector('time') ? pt.querySelector('time').textContent : null;
            if (!isNaN(lat) && !isNaN(lon)) {
                points.push({ lat, lng: lon, ele, time });
            }
        });

        if (points.length > 0) {
            routes_out.push({ name, points, type: 'track' });
        }
    });

    // 解析 <rte> 路线
    const rteElements = xml.querySelectorAll('rte');
    rteElements.forEach(rte => {
        const name = rte.querySelector('name')?.textContent || '未命名路线';
        const points = [];
        rte.querySelectorAll('rtept').forEach(pt => {
            const lat = parseFloat(pt.getAttribute('lat'));
            const lon = parseFloat(pt.getAttribute('lon'));
            const ele = pt.querySelector('ele') ? parseFloat(pt.querySelector('ele').textContent) : null;
            if (!isNaN(lat) && !isNaN(lon)) {
                points.push({ lat, lng: lon, ele });
            }
        });
        if (points.length > 0) {
            routes_out.push({ name, points, type: 'route' });
        }
    });

    // 解析 <wpt> 航点
    const waypoints = [];
    xml.querySelectorAll('wpt').forEach(wpt => {
        const lat = parseFloat(wpt.getAttribute('lat'));
        const lon = parseFloat(wpt.getAttribute('lon'));
        const name = wpt.querySelector('name')?.textContent || '';
        const ele = wpt.querySelector('ele') ? parseFloat(wpt.querySelector('ele').textContent) : null;
        if (!isNaN(lat) && !isNaN(lon)) {
            waypoints.push({ lat, lng: lon, name, ele });
        }
    });

    // 把航点附加到第一个路线
    if (waypoints.length > 0 && routes_out.length > 0) {
        routes_out[0].waypoints = waypoints;
    } else if (waypoints.length > 0) {
        routes_out.push({ name: '航点', points: waypoints.map(w => ({ lat: w.lat, lng: w.lng, ele: w.ele })), waypoints, type: 'waypoints' });
    }

    // 提取元数据
    const metadata = xml.querySelector('metadata');
    if (metadata) {
        const metaName = metadata.querySelector('name')?.textContent;
        const metaDesc = metadata.querySelector('desc')?.textContent;
        const metaTime = metadata.querySelector('time')?.textContent;
        if (metaName && routes_out.length > 0 && routes_out[0].name === '未命名路线') {
            routes_out[0].name = metaName;
        }
        if (metaDesc && routes_out.length > 0) routes_out[0].description = metaDesc;
        if (metaTime && routes_out.length > 0) routes_out[0].startTime = metaTime;
    }

    return routes_out;
}

// --- KML 解析器 ---
function parseKML(xmlText) {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'text/xml');
    const parseError = xml.querySelector('parsererror');
    if (parseError) throw new Error('KML 解析失败');

    const routes_out = [];

    // 递归搜索 Placemark
    function parsePlacemarks(parent) {
        const placemarks = parent.querySelectorAll(':scope > Placemark');
        placemarks.forEach(pm => {
            const name = pm.querySelector(':scope > name')?.textContent || '未命名路线';
            const desc = pm.querySelector(':scope > description')?.textContent || '';

            // LineString 轨迹
            const lineString = pm.querySelector('LineString');
            if (lineString) {
                const coordsText = lineString.querySelector('coordinates')?.textContent?.trim();
                if (coordsText) {
                    const points = coordsText.split(/\s+/).map(coord => {
                        const parts = coord.split(',');
                        return {
                            lng: parseFloat(parts[0]),
                            lat: parseFloat(parts[1]),
                            ele: parts[2] ? parseFloat(parts[2]) : null
                        };
                    }).filter(p => !isNaN(p.lat) && !isNaN(p.lng));
                    
                    if (points.length > 0) {
                        routes_out.push({ name, description: desc, points, type: 'track' });
                    }
                }
            }

            // Point 标记
            const point = pm.querySelector('Point');
            if (point) {
                const coordsText = point.querySelector('coordinates')?.textContent?.trim();
                if (coordsText) {
                    const parts = coordsText.split(',');
                    const lng = parseFloat(parts[0]);
                    const lat = parseFloat(parts[1]);
                    if (!isNaN(lat) && !isNaN(lng)) {
                        routes_out.push({ name, points: [{ lat, lng, ele: parts[2] ? parseFloat(parts[2]) : null }], type: 'waypoints' });
                    }
                }
            }

            // 检查 Folder 内的 Placemark
            const folders = pm.querySelectorAll(':scope > Folder');
            folders.forEach(f => parsePlacemarks(f));
        });

        // 直接在 Folder 下搜索
        const folders = parent.querySelectorAll(':scope > Folder');
        folders.forEach(f => parsePlacemarks(f));
    }

    const document = xml.querySelector('Document') || xml.documentElement;
    parsePlacemarks(document);

    return routes_out;
}

// --- TCX 解析器 ---
function parseTCX(xmlText) {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'text/xml');
    const parseError = xml.querySelector('parsererror');
    if (parseError) throw new Error('TCX 解析失败');

    const routes_out = [];
    const activities = xml.querySelectorAll('Activity');

    activities.forEach(act => {
        const sport = act.getAttribute('Sport') || '';
        const laps = act.querySelectorAll('Lap');
        const allPoints = [];
        let totalTime = 0;
        let totalDist = 0;

        laps.forEach(lap => {
            totalTime += parseFloat(lap.querySelector('TotalTimeSeconds')?.textContent) || 0;
            totalDist += parseFloat(lap.querySelector('DistanceMeters')?.textContent) || 0;
            
            lap.querySelectorAll('Trackpoint').forEach(tp => {
                const latEl = tp.querySelector('LatitudeDegrees');
                const lngEl = tp.querySelector('LongitudeDegrees');
                const eleEl = tp.querySelector('AltitudeMeters');
                const timeEl = tp.querySelector('Time');

                if (latEl && lngEl) {
                    const lat = parseFloat(latEl.textContent);
                    const lng = parseFloat(lngEl.textContent);
                    if (!isNaN(lat) && !isNaN(lng)) {
                        allPoints.push({
                            lat, lng,
                            ele: eleEl ? parseFloat(eleEl.textContent) : null,
                            time: timeEl ? timeEl.textContent : null
                        });
                    }
                }
            });
        });

        if (allPoints.length > 0) {
            routes_out.push({
                name: `${sport ? sport + ' - ' : ''}TCX路线`,
                points: allPoints,
                type: 'track',
                duration: totalTime,
                distance: totalDist / 1000
            });
        }
    });

    return routes_out;
}

// --- 统一解析入口 ---
function parseRouteFile(content, filename) {
    const ext = filename.toLowerCase().split('.').pop();
    
    // 自动检测格式
    if (ext === 'gpx' || content.includes('<gpx')) {
        return { routes: parseGPX(content), source: 'GPX' };
    } else if (ext === 'kml' || content.includes('<kml')) {
        return { routes: parseKML(content), source: 'KML' };
    } else if (ext === 'tcx' || content.includes('TrainingCenterDatabase')) {
        return { routes: parseTCX(content), source: 'TCX' };
    } else {
        // 尝试按顺序解析
        try { return { routes: parseGPX(content), source: 'GPX' }; } catch(e) {}
        try { return { routes: parseKML(content), source: 'KML' }; } catch(e) {}
        try { return { routes: parseTCX(content), source: 'TCX' }; } catch(e) {}
        throw new Error('无法识别的文件格式，请使用 GPX、KML 或 TCX 格式');
    }
}

// --- 计算路线统计 ---
function calcRouteStats(points) {
    let totalDist = 0;
    let maxEle = -Infinity;
    let minEle = Infinity;
    let totalAscent = 0;
    let totalDescent = 0;

    for (let i = 0; i < points.length; i++) {
        if (i > 0) {
            totalDist += haversine(points[i - 1].lat, points[i - 1].lng, points[i].lat, points[i].lng);
        }
        if (points[i].ele !== null && points[i].ele !== undefined) {
            if (points[i].ele > maxEle) maxEle = points[i].ele;
            if (points[i].ele < minEle) minEle = points[i].ele;
            if (i > 0 && points[i - 1].ele !== null) {
                const diff = points[i].ele - points[i - 1].ele;
                if (diff > 0) totalAscent += diff;
                else totalDescent += Math.abs(diff);
            }
        }
    }

    return {
        distance: totalDist,
        maxEle: maxEle === -Infinity ? null : Math.round(maxEle),
        minEle: minEle === Infinity ? null : Math.round(minEle),
        ascent: Math.round(totalAscent),
        descent: Math.round(totalDescent),
        points: points.length
    };
}

// --- Haversine 距离公式（km） ---
function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// --- 点到线段最近距离（km） ---
function pointToTrackDistance(lat, lng, points) {
    let minDist = Infinity;
    let nearestIdx = 0;

    for (let i = 0; i < points.length; i++) {
        const d = haversine(lat, lng, points[i].lat, points[i].lng);
        if (d < minDist) {
            minDist = d;
            nearestIdx = i;
        }
    }

    return { distance: minDist, index: nearestIdx };
}

// --- 存储路线到列表 ---
function storeParsedRoutes(parsedRoutes, source, filename) {
    let stored = 0;
    parsedRoutes.forEach(r => {
        const stats = calcRouteStats(r.points);
        const route = {
            id: Date.now().toString() + '_' + Math.random().toString(36).slice(2, 6),
            name: r.name,
            description: r.description || '',
            source: source,
            filename: filename,
            importDate: new Date().toISOString(),
            startTime: r.startTime || null,
            points: r.points.map(p => ({ lat: p.lat, lng: p.lng, ele: p.ele })), // 不存 time 减小体积
            waypoints: r.waypoints || [],
            stats: stats
        };
        routes.push(route);
        stored++;
    });
    saveRoutes();
    return stored;
}

// --- 路线文件导入入口 ---
function triggerRouteImport() {
    document.getElementById('route-file-input').click();
}

function handleRouteFileImport(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    let totalImported = 0;
    let processed = 0;

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const result = parseRouteFile(e.target.result, file.name);
                const count = storeParsedRoutes(result.routes, result.source, file.name);
                totalImported += count;
            } catch (err) {
                showToast(`❌ ${file.name}: ${err.message}`, 'error');
            }
            processed++;
            if (processed === files.length) {
                if (totalImported > 0) {
                    showToast(`✅ 成功导入 ${totalImported} 条路线`, 'success');
                    refreshRouteList();
                }
            }
        };
        reader.readAsText(file);
    });

    event.target.value = '';
}

// --- 拖放支持 ---
function initRouteDropZone() {
    const zone = document.getElementById('route-drop-zone');
    if (!zone) return;

    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            // 模拟 file input change
            const input = document.getElementById('route-file-input');
            const dt = new DataTransfer();
            Array.from(files).forEach(f => dt.items.add(f));
            input.files = dt.files;
            handleRouteFileImport({ target: input });
        }
    });
}

// --- URL 导入 ---
function showRouteUrlImport() {
    document.getElementById('modal-url-import').classList.remove('hidden');
}

function closeUrlImport() {
    document.getElementById('modal-url-import').classList.add('hidden');
}

function importFromUrl() {
    const url = document.getElementById('route-url-input').value.trim();
    if (!url) { showToast('请输入URL', 'error'); return; }

    showToast('正在下载...', 'warning');
    fetch(url)
        .then(resp => {
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            return resp.text();
        })
        .then(text => {
            const filename = url.split('/').pop().split('?')[0] || 'route.gpx';
            const result = parseRouteFile(text, filename);
            const count = storeParsedRoutes(result.routes, result.source, filename);
            if (count > 0) {
                showToast(`✅ 成功导入 ${count} 条路线`, 'success');
                refreshRouteList();
                closeUrlImport();
            } else {
                showToast('未找到有效路线数据', 'error');
            }
        })
        .catch(err => {
            showToast('下载失败：' + err.message, 'error');
        });
}

// --- 粘贴导入 ---
function showRoutePasteImport() {
    document.getElementById('modal-paste-import').classList.remove('hidden');
}

function closePasteImport() {
    document.getElementById('modal-paste-import').classList.add('hidden');
}

function importFromPaste() {
    const text = document.getElementById('route-paste-input').value.trim();
    if (!text) { showToast('请粘贴内容', 'error'); return; }

    try {
        const result = parseRouteFile(text, 'pasted_text');
        const count = storeParsedRoutes(result.routes, result.source, '粘贴');
        if (count > 0) {
            showToast(`✅ 成功导入 ${count} 条路线`, 'success');
            refreshRouteList();
            closePasteImport();
        } else {
            showToast('未找到有效路线数据', 'error');
        }
    } catch (err) {
        showToast('解析失败：' + err.message, 'error');
    }
}

// --- 路线列表刷新 ---
function refreshRouteList() {
    const container = document.getElementById('route-list');
    const badge = document.getElementById('route-count-badge');
    badge.textContent = routes.length;

    if (routes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🧭</div>
                <p>还没有导入路线</p>
                <p class="empty-hint">支持两步路、六只脚等APP导出的 GPX 文件</p>
            </div>`;
        return;
    }

    const sorted = [...routes].sort((a, b) => new Date(b.importDate) - new Date(a.importDate));
    container.innerHTML = sorted.map(r => {
        const s = r.stats || {};
        const sourceTag = r.source ? `<span class="route-source-badge">${r.source}</span>` : '';
        return `
            <div class="route-card" onclick="showRouteDetail('${r.id}')">
                <div class="route-card-icon">🛤️</div>
                <div class="route-card-info">
                    <div class="route-card-name">${escapeHtml(r.name)} ${sourceTag}</div>
                    <div class="route-card-meta">
                        <span>📏 ${(s.distance || 0).toFixed(1)}km</span>
                        ${s.ascent ? `<span>⬆️ ${s.ascent}m</span>` : ''}
                        <span>📍 ${s.points || r.points.length}点</span>
                    </div>
                </div>
                <div class="route-card-stats">
                    <div class="route-card-dist">${(s.distance || 0).toFixed(1)}</div>
                    <div class="route-card-date">km</div>
                </div>
            </div>`;
    }).join('');

    // 初始化拖放
    initRouteDropZone();
}

// --- 路线详情弹窗 ---
function showRouteDetail(id) {
    const route = routes.find(r => r.id === id);
    if (!route) return;

    const s = route.stats || {};
    document.getElementById('route-detail-title').textContent = route.name;

    const body = document.getElementById('route-detail-body');
    body.innerHTML = `
        <div id="route-detail-map" class="route-detail-map"></div>
        
        <div class="route-detail-stats">
            <div class="rd-stat"><div class="rd-stat-value">${(s.distance || 0).toFixed(1)}</div><div class="rd-stat-label">总距离(km)</div></div>
            <div class="rd-stat"><div class="rd-stat-value">${s.ascent || 0}</div><div class="rd-stat-label">累计爬升(m)</div></div>
            <div class="rd-stat"><div class="rd-stat-value">${s.descent || 0}</div><div class="rd-stat-label">累计下降(m)</div></div>
            <div class="rd-stat"><div class="rd-stat-value">${s.maxEle || '—'}</div><div class="rd-stat-label">最高海拔(m)</div></div>
            <div class="rd-stat"><div class="rd-stat-value">${s.minEle || '—'}</div><div class="rd-stat-label">最低海拔(m)</div></div>
            <div class="rd-stat"><div class="rd-stat-value">${s.points || route.points.length}</div><div class="rd-stat-label">轨迹点数</div></div>
        </div>

        <div class="route-ele-chart">
            <canvas id="chart-elevation"></canvas>
        </div>

        ${route.description ? `<div class="detail-section"><div class="detail-section-title">📝 描述</div><div class="detail-notes">${escapeHtml(route.description)}</div></div>` : ''}

        ${route.waypoints && route.waypoints.length > 0 ? `
            <div class="route-waypoints">
                <div class="detail-section-title">📍 航点 (${route.waypoints.length})</div>
                ${route.waypoints.map((wp, i) => `
                    <div class="route-waypoint-item">
                        <span class="wp-icon">📍</span>
                        <span class="wp-name">${escapeHtml(wp.name || '航点' + (i + 1))}</span>
                        <span class="wp-info">${wp.ele ? wp.ele + 'm' : ''}</span>
                    </div>`).join('')}
            </div>` : ''}

        <div class="detail-section" style="margin-top:12px">
            <div class="detail-section-title">ℹ️ 导入信息</div>
            <div class="detail-notes">
                来源：${route.source || '未知'} · 文件：${route.filename || '—'}<br>
                导入时间：${route.importDate ? new Date(route.importDate).toLocaleString() : '—'}
            </div>
        </div>
    `;

    // 删除按钮
    document.getElementById('btn-delete-route').onclick = () => {
        if (confirm(`确定删除路线「${route.name}」？`)) {
            routes = routes.filter(r => r.id !== id);
            saveRoutes();
            closeRouteDetail();
            refreshRouteList();
            showToast('路线已删除', 'warning');
        }
    };

    document.getElementById('modal-route-detail').classList.remove('hidden');

    // 绘制地图
    setTimeout(() => {
        const map = L.map('route-detail-map', {
            zoomControl: false, attributionControl: false
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);

        const pts = route.points.filter(p => p.lat && p.lng);
        if (pts.length > 0) {
            const latlngs = pts.map(p => [p.lat, p.lng]);
            L.polyline(latlngs, { color: '#2d6a4f', weight: 4, opacity: 0.8 }).addTo(map);

            // 起终点标记
            const startIcon = L.divIcon({ className: '', html: '<div style="background:#4ade80;width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;">S</div>', iconSize: [24, 24], iconAnchor: [12, 12] });
            const endIcon = L.divIcon({ className: '', html: '<div style="background:#ef4444;width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;">E</div>', iconSize: [24, 24], iconAnchor: [12, 12] });
            
            L.marker(latlngs[0], { icon: startIcon }).addTo(map).bindPopup('起点');
            L.marker(latlngs[latlngs.length - 1], { icon: endIcon }).addTo(map).bindPopup('终点');

            // 航点标记
            if (route.waypoints) {
                route.waypoints.forEach(wp => {
                    L.marker([wp.lat, wp.lng]).addTo(map).bindPopup(wp.name || '航点');
                });
            }

            map.fitBounds(L.latLngBounds(latlngs), { padding: [20, 20] });
        }
    }, 150);

    // 绘制海拔剖面
    setTimeout(() => {
        const elePoints = route.points.filter(p => p.ele !== null && p.ele !== undefined);
        if (elePoints.length < 2) return;

        // 采样（最多200个点）
        const step = Math.max(1, Math.floor(elePoints.length / 200));
        const sampled = [];
        let cumDist = 0;
        for (let i = 0; i < elePoints.length; i += step) {
            if (i > 0) {
                cumDist += haversine(elePoints[i - step].lat, elePoints[i - step].lng, elePoints[i].lat, elePoints[i].lng);
            }
            sampled.push({ dist: cumDist, ele: elePoints[i].ele });
        }

        const ctx = document.getElementById('chart-elevation');
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: sampled.map(p => p.dist.toFixed(1)),
                    datasets: [{
                        label: '海拔(m)',
                        data: sampled.map(p => p.ele),
                        borderColor: '#2d6a4f',
                        backgroundColor: 'rgba(45,106,79,0.15)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 0,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: {
                            title: { display: true, text: '距离(km)', font: { size: 11 } },
                            ticks: { maxTicksLimit: 6, font: { size: 10 } }
                        },
                        y: {
                            title: { display: true, text: '海拔(m)', font: { size: 11 } },
                            ticks: { font: { size: 10 } }
                        }
                    }
                }
            });
        }
    }, 200);
}

function closeRouteDetail() {
    document.getElementById('modal-route-detail').classList.add('hidden');
}

// ============================================================
//  导航模块
// ============================================================
let navMap = null;
let navWatchId = null;
let navRouteId = null;
let navPolyline = null;
let navMarker = null;
let navTrailPolyline = null;
let navStartTime = null;
let navTrail = [];

function startNavigation() {
    if (!navigator.geolocation) {
        showToast('浏览器不支持GPS定位', 'error');
        return;
    }

    // 获取当前路线 ID
    const titleEl = document.getElementById('route-detail-title');
    const routeName = titleEl.textContent;
    const route = routes.find(r => r.name === routeName) || routes[0];
    if (!route) { showToast('请先选择一条路线', 'error'); return; }

    navRouteId = route.id;
    navStartTime = Date.now();
    navTrail = [];

    closeRouteDetail();

    // 显示导航覆盖层
    const overlay = document.getElementById('nav-overlay');
    overlay.classList.remove('hidden');

    // 初始化导航地图
    setTimeout(() => {
        navMap = L.map('nav-map', { zoomControl: false, attributionControl: true });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(navMap);

        // 绘制路线
        const pts = route.points.filter(p => p.lat && p.lng);
        if (pts.length > 0) {
            const latlngs = pts.map(p => [p.lat, p.lng]);
            navPolyline = L.polyline(latlngs, { color: '#2d6a4f', weight: 5, opacity: 0.6 }).addTo(navMap);
            
            // 起终点
            const startIcon = L.divIcon({ className: '', html: '<div style="background:#4ade80;width:28px;height:28px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff;font-weight:bold;">S</div>', iconSize: [28, 28], iconAnchor: [14, 14] });
            L.marker(latlngs[0], { icon: startIcon }).addTo(navMap);

            navMap.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30] });
        }

        // 当前位置标记
        const meIcon = L.divIcon({ className: '', html: '<div style="background:#3b82f6;width:20px;height:20px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 12px rgba(59,130,246,0.6);"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
        navMarker = L.marker([0, 0], { icon: meIcon, zIndexOffset: 1000 }).addTo(navMap);

        // 行走轨迹
        navTrailPolyline = L.polyline([], { color: '#3b82f6', weight: 3, opacity: 0.8, dashArray: '6,6' }).addTo(navMap);

        // 更新路线统计显示
        const s = route.stats || {};
        document.getElementById('nav-distance-total').textContent = (s.distance || 0).toFixed(1);
        document.getElementById('nav-ele-max').textContent = s.maxEle || '—';

        // 启动GPS追踪
        navWatchId = navigator.geolocation.watchPosition(
            onNavPosition,
            onNavError,
            { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
        );

        // 获取初始位置
        navigator.geolocation.getCurrentPosition(onNavPosition, onNavError, { enableHighAccuracy: true });

    }, 200);
}

function onNavPosition(pos) {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const ele = pos.coords.altitude;
    const speed = pos.coords.speed; // m/s

    // 更新位置标记
    if (navMarker) {
        navMarker.setLatLng([lat, lng]);
    }

    // 更新行走轨迹
    navTrail.push([lat, lng]);
    if (navTrailPolyline) {
        navTrailPolyline.setLatLngs(navTrail);
    }

    // 找到最近的路线点
    const route = routes.find(r => r.id === navRouteId);
    if (!route) return;

    const nearest = pointToTrackDistance(lat, lng, route.points);
    const distFromRoute = nearest.distance;

    // 偏航检测 (>100m)
    const existingAlert = document.querySelector('.nav-alert');
    if (distFromRoute > 0.1) { // 100m
        if (!existingAlert) {
            const alert = document.createElement('div');
            alert.className = 'nav-alert';
            alert.textContent = `⚠️ 偏离路线 ${(distFromRoute * 1000).toFixed(0)}m`;
            document.body.appendChild(alert);
            setTimeout(() => alert.remove(), 3000);
        }
    }

    // 计算已完成距离
    const stats = route.stats || {};
    const totalDist = stats.distance || 0;
    const donePercent = totalDist > 0 ? Math.min((nearest.index / (route.points.length - 1)) * 100, 100) : 0;
    const doneDist = totalDist * donePercent / 100;
    const remainDist = Math.max(totalDist - doneDist, 0);

    document.getElementById('nav-distance-done').textContent = doneDist.toFixed(1);
    document.getElementById('nav-distance-remain').textContent = remainDist.toFixed(1);
    document.getElementById('nav-progress-fill').style.width = donePercent.toFixed(1) + '%';

    // 当前海拔
    if (ele !== null && ele !== undefined) {
        document.getElementById('nav-ele-current').textContent = Math.round(ele);
    } else if (route.points[nearest.index]?.ele) {
        document.getElementById('nav-ele-current').textContent = Math.round(route.points[nearest.index].ele);
    }

    // 速度
    if (speed !== null && speed !== undefined) {
        document.getElementById('nav-speed').textContent = (speed * 3.6).toFixed(1);
    }

    // 自动跟随（地图居中）
    if (navMap) {
        navMap.panTo([lat, lng], { animate: true });
    }
}

function onNavError(err) {
    console.warn('GPS error:', err);
    if (err.code === 1) {
        showToast('GPS权限被拒绝，请在浏览器设置中允许定位', 'error');
    }
}

function centerOnMe() {
    if (navMarker && navMap) {
        navMap.panTo(navMarker.getLatLng(), { animate: true });
        navMap.setZoom(16);
    }
}

function stopNavigation() {
    // 停止GPS
    if (navWatchId !== null) {
        navigator.geolocation.clearWatch(navWatchId);
        navWatchId = null;
    }

    // 清理地图
    if (navMap) {
        navMap.remove();
        navMap = null;
    }
    navMarker = null;
    navPolyline = null;
    navTrailPolyline = null;

    // 隐藏导航覆盖层
    document.getElementById('nav-overlay').classList.add('hidden');

    // 导航结果
    const trailDist = calcNavTrailDistance();
    if (navTrail.length > 1 && navStartTime) {
        const duration = Math.round((Date.now() - navStartTime) / 60000);
        if (confirm(`导航结束！\n\n行走距离：${trailDist.toFixed(1)} km\n用时：${formatDuration(duration)}\n\n是否保存为活动记录？`)) {
            const route = routes.find(r => r.id === navRouteId);
            const navActivity = {
                id: Date.now().toString(),
                mountainName: route ? route.name : '路线导航',
                date: new Date().toISOString().split('T')[0],
                distance: trailDist,
                duration: duration,
                elevation: route?.stats?.ascent || 0,
                difficulty: 'moderate',
                weather: '',
                lat: navTrail[0]?.[0] || null,
                lng: navTrail[0]?.[1] || null,
                province: '',
                notes: `从路线「${route?.name || ''}」导航完成`
            };
            activities.push(navActivity);
            saveData();
            showToast('✅ 已保存为活动记录', 'success');
        }
    }

    navTrail = [];
    navRouteId = null;
    navStartTime = null;
}

function calcNavTrailDistance() {
    let dist = 0;
    for (let i = 1; i < navTrail.length; i++) {
        dist += haversine(navTrail[i - 1][0], navTrail[i - 1][1], navTrail[i][0], navTrail[i][1]);
    }
    return dist;
}

// --- 足迹地图叠加路线显示 ---
let routeLayerGroup = null;

function showRoutesOnFootprintMap() {
    if (!footprintMap) return;
    
    if (routeLayerGroup) {
        footprintMap.removeLayer(routeLayerGroup);
    }
    routeLayerGroup = L.layerGroup();

    routes.forEach(route => {
        const pts = route.points.filter(p => p.lat && p.lng);
        if (pts.length < 2) return;
        
        const latlngs = pts.map(p => [p.lat, p.lng]);
        const polyline = L.polyline(latlngs, {
            color: '#e76f51',
            weight: 3,
            opacity: 0.7,
            dashArray: '8,6'
        });
        
        polyline.bindPopup(`
            <div class="map-popup">
                <div class="map-popup-title">🛤️ ${escapeHtml(route.name)}</div>
                <div class="map-popup-info">
                    📏 ${(route.stats?.distance || 0).toFixed(1)} km<br>
                    ⬆️ ${route.stats?.ascent || 0}m 爬升<br>
                    📥 来源: ${route.source || '未知'}
                </div>
            </div>
        `);
        
        routeLayerGroup.addLayer(polyline);
    });

    routeLayerGroup.addTo(footprintMap);
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}