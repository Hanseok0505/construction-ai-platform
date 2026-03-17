// ============================================================
// BuildAI v3.5 - Search-First Hub + Marketplace Hierarchy
// ============================================================
(function(){
'use strict';

let currentRole = null, currentPage = 'hub', charts = {};

const ROLES = {
    'hq-admin':     { name:'이경영', title:'경영관리본부장', avatar:'이', color:'blue', label:'본사 관리자', pages:['hub','dashboard','documents','knowledge','estimation','bidding','vendors','reports','marketplace','ai-assistant'], defaultPage:'hub' },
    'site-manager': { name:'박현장', title:'세종시 A-3BL 현장소장', avatar:'박', color:'green', label:'현장 관리자', pages:['hub','dashboard','safety','schedule','quality','documents','vendors','knowledge','marketplace','ai-assistant'], defaultPage:'hub' },
    'site-staff':   { name:'김안전', title:'안전관리 담당', avatar:'김', color:'amber', label:'현장 스태프', pages:['hub','daily-work','safety','quality','knowledge','marketplace','ai-assistant'], defaultPage:'hub' },
    'finance':      { name:'최재무', title:'재무관리팀장', avatar:'최', color:'purple', label:'재무 담당자', pages:['hub','dashboard','estimation','bidding','payment','reports','marketplace','ai-assistant'], defaultPage:'hub' }
};

const PAGE_META = {
    'hub':          { title:'홈', icon:'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', group:'메인' },
    'dashboard':    { title:'대시보드', icon:'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10-2a2 2 0 012-2h2a2 2 0 012 2v6a2 2 0 01-2 2h-2a2 2 0 01-2-2v-6z', group:'메인' },
    'ai-assistant': { title:'AI 어시스턴트', icon:'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z', group:'메인', badge:'AI' },
    'marketplace':  { title:'마켓플레이스', icon:'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10', group:'커뮤니티', badge:'NEW' },
    'daily-work':   { title:'일일 업무', icon:'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01', group:'현장' },
    'documents':    { title:'문서 AI 분석', icon:'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', group:'문서/지식' },
    'knowledge':    { title:'통합 지식검색', icon:'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z', group:'문서/지식' },
    'safety':       { title:'안전관리 AI', icon:'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', group:'현장', alert:true },
    'schedule':     { title:'공정관리', icon:'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', group:'현장' },
    'quality':      { title:'품질관리', icon:'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4', group:'현장' },
    'estimation':   { title:'견적/원가 AI', icon:'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z', group:'경영' },
    'bidding':      { title:'입찰관리', icon:'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6', group:'경영' },
    'vendors':      { title:'협력업체', icon:'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', group:'경영' },
    'reports':      { title:'리포트/분석', icon:'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', group:'경영' },
    'payment':      { title:'기성/지급 관리', icon:'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z', group:'경영' }
};

window.selectRole = selectRole;
window.logout = logout;
window.runAllAgentTests = runAllAgentTests;
window.closeTestModal = () => document.getElementById('test-modal').classList.add('hidden');
window.toggleChatFloat = toggleChatFloat;
window.sendFloatChat = sendFloatChat;
window.navigateTo = navigateTo;

// ─── Login ───
function selectRole(role) {
    currentRole = role;
    const r = ROLES[role];
    document.getElementById('login-screen').classList.add('hidden');
    const shell = document.getElementById('app-shell');
    shell.classList.remove('hidden'); shell.classList.add('flex');
    document.getElementById('ai-fab').classList.remove('hidden');
    document.getElementById('ai-fab').style.display = 'flex';
    document.getElementById('user-avatar').textContent = r.avatar;
    document.getElementById('user-avatar').style.background = `var(--tw-${r.color}-600, #3b82f6)`;
    document.getElementById('user-name').textContent = r.name;
    document.getElementById('user-title').textContent = r.title;
    document.getElementById('sidebar-role-label').textContent = r.label;
    document.getElementById('role-badge').textContent = r.label;
    buildNav(role);
    navigateTo(r.defaultPage);
    showToast('info', `${r.name}님 환영합니다 (${r.label})`);
    initChatForRole(role);
}

function logout() {
    currentRole = null;
    Object.values(charts).forEach(c => c.destroy?.());
    charts = {};
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('flex');
    document.getElementById('ai-fab').classList.add('hidden');
    document.getElementById('ai-chat-float').style.display = 'none';
}

function buildNav(role) {
    const pages = ROLES[role].pages;
    const nav = document.getElementById('sidebar-nav');
    let html = '', lastGroup = '';
    pages.forEach(pid => {
        const p = PAGE_META[pid]; if (!p) return;
        if (p.group !== lastGroup) { if(lastGroup) html += '</div>'; lastGroup = p.group; html += `<div class="px-3 ${html?'mt-4':''} mb-1"><div class="text-[10px] font-semibold text-gray-500 uppercase tracking-widest px-3 mb-2">${p.group}</div>`; }
        html += `<a class="nav-item" data-page="${pid}" onclick="event.preventDefault();navigateTo('${pid}')"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path stroke-width="1.5" d="${p.icon}"/></svg><span>${p.title}</span>${p.badge?`<span class="ml-auto bg-brand-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">${p.badge}</span>`:''}${p.alert?'<span class="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>':''}</a>`;
    });
    if(lastGroup) html += '</div>';
    nav.innerHTML = html;
}

function navigateTo(page) {
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
    document.getElementById('page-title').textContent = PAGE_META[page]?.title || page;
    Object.values(charts).forEach(c => c.destroy?.());
    charts = {};
    const el = document.getElementById('content');
    const fn = PR[page];
    el.innerHTML = fn ? fn() : '<div class="flex items-center justify-center h-full text-gray-400">준비 중</div>';
    const hook = PH[page];
    if (hook) setTimeout(hook, 80);
}

function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function showToast(type, msg) {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span class="font-bold">${{success:'✓',error:'✕',warning:'⚠',info:'ℹ'}[type]}</span><span>${msg}</span>`;
    c.appendChild(t);
    setTimeout(() => { t.style.animation = 'toastOut 0.3s ease forwards'; setTimeout(() => t.remove(), 300); }, 3500);
}
function makeChart(id, config) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const c = new Chart(canvas, config);
    charts[id] = c;
    return c;
}

// ─── CHART DEFAULT: prevent stretching ───
Chart.defaults.maintainAspectRatio = true;
Chart.defaults.responsive = true;

const PR = {}; // page renderers
const PH = {}; // page hooks

// ═══════════════════════════════════════════════
// HUB - Integrated Home
// ═══════════════════════════════════════════════
PR['hub'] = () => {
    const r = ROLES[currentRole];
    const services = getServicesForRole(currentRole);
    const tierLabel = {official:'공식',verified:'인증',community:'커뮤니티'};
    return `<div class="fade-in">
    <!-- Search Hero -->
    <div class="bg-gradient-to-r from-brand-600 to-brand-800 rounded-2xl p-6 mb-6 text-white relative overflow-hidden">
        <div class="absolute right-0 top-0 w-64 h-full opacity-10"><svg viewBox="0 0 200 200"><circle cx="150" cy="100" r="120" fill="white"/></svg></div>
        <div class="relative">
            <div class="flex items-center justify-between mb-4">
                <div>
                    <h1 class="text-xl font-bold">안녕하세요, ${r.name}님</h1>
                    <p class="text-blue-200 text-sm mt-1">${r.title}</p>
                </div>
                <div class="flex gap-3">${getQuickStatsForRole(currentRole)}</div>
            </div>
            <!-- Unified Search Bar -->
            <div class="search-hero">
                <svg class="search-icon w-5 h-5" fill="none" stroke="white" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <input type="text" id="hub-search" placeholder="서비스, 문서, 지식, 플러그인 통합 검색..." onkeydown="if(event.key==='Enter')hubSearch()">
                <div class="search-actions">
                    <button class="search-scope-btn active" onclick="setSearchScope(this,'all')">전체</button>
                    <button class="search-scope-btn" onclick="setSearchScope(this,'service')">서비스</button>
                    <button class="search-scope-btn" onclick="setSearchScope(this,'marketplace')">마켓</button>
                </div>
            </div>
            <!-- AI Alert -->
            <div class="mt-3 bg-white/10 backdrop-blur rounded-xl p-3 flex items-center gap-3">
                <div class="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg></div>
                <div class="flex-1 text-sm"><span class="font-semibold">AI:</span> ${getAIAlertForRole(currentRole)}</div>
                <button class="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors" onclick="navigateTo('ai-assistant')">자세히</button>
            </div>
        </div>
    </div>

    <!-- Search Results (hidden by default) -->
    <div id="hub-search-results" class="mb-6 hidden"></div>

    <!-- Services Grid -->
    <div class="mb-6">
        <div class="section-header">
            <div class="section-title"><svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z"/></svg>서비스<span class="section-count">${services.length}</span></div>
        </div>
        <div class="grid grid-cols-4 gap-4">
            ${services.map(s => `
                <div class="service-tile" onclick="navigateTo('${s.page}')">
                    <div class="tile-icon bg-${s.color}-100 text-${s.color}-600">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path stroke-width="1.5" d="${PAGE_META[s.page]?.icon || ''}"/></svg>
                    </div>
                    <div class="tile-title">${s.name}</div>
                    <div class="tile-desc">${s.desc}</div>
                    <div class="tile-stat"><span class="w-1.5 h-1.5 rounded-full bg-${s.statColor}-500"></span>${s.stat}</div>
                </div>
            `).join('')}
        </div>
    </div>

    <!-- Two Column: KPI + Marketplace -->
    <div class="grid grid-cols-5 gap-6">
        <div class="col-span-3">
            <div class="section-header">
                <div class="section-title"><svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z"/></svg>빠른 현황</div>
                <button class="text-xs text-brand-600 font-medium hover:text-brand-700" onclick="navigateTo('dashboard')">상세보기 →</button>
            </div>
            <div class="grid grid-cols-3 gap-3 mb-4">${getHubKPIs(currentRole)}</div>
            <div class="card">
                <div class="card-header"><div class="card-title">최근 활동</div></div>
                <div class="space-y-2">
                    ${getRecentActivities(currentRole).map(a => `
                        <div class="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                            <span class="text-[11px] text-gray-400 w-12 flex-shrink-0">${a.time}</span>
                            <span class="text-xs text-gray-700 flex-1">${a.text}</span>
                            <span class="badge ${a.badge}">${a.label}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Marketplace Preview with Tiers -->
        <div class="col-span-2">
            <div class="section-header">
                <div class="section-title"><svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2"/></svg>마켓플레이스</div>
                <button class="text-xs text-brand-600 font-medium hover:text-brand-700" onclick="navigateTo('marketplace')">전체보기 →</button>
            </div>
            <div class="space-y-3">
                ${MARKETPLACE_DATA.slice(0, 4).map(mp => `
                    <div class="mp-tile" onclick="openMPDetail(${mp.id})">
                        <div class="flex items-start gap-3">
                            <div class="mp-icon bg-${mp.color}-100">${mp.emoji}</div>
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center gap-2">
                                    <span class="text-sm font-semibold text-gray-800 truncate">${mp.name}</span>
                                    <span class="mp-tier ${mp.tier}">${tierLabel[mp.tier]}</span>
                                </div>
                                <p class="text-[11px] text-gray-500 mt-0.5 truncate">${mp.desc}</p>
                                <div class="mp-meta">
                                    <div class="mp-author"><span class="w-4 h-4 bg-gray-200 rounded-full flex items-center justify-center text-[8px]">${mp.author[0]}</span>${mp.author}</div>
                                    <div class="mp-stats"><span class="stars">${'★'.repeat(Math.floor(mp.rating))}</span><span>${mp.downloads}</span></div>
                                </div>
                            </div>
                            <button class="mp-install-btn ${mp.installed?'installed':'install'}" onclick="event.stopPropagation();toggleInstall(${mp.id},this)">${mp.installed?'설치됨':'설치'}</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    </div></div>`;
};

function getServicesForRole(role) {
    const all = {
        'dashboard':  { name:'대시보드', desc:'KPI, 차트, 프로젝트 현황 종합', color:'blue', stat:'실시간 업데이트', statColor:'green' },
        'documents':  { name:'문서 AI 분석', desc:'시방서, 계약서 AI 자동 분석/비교', color:'blue', stat:'4건 분석 완료', statColor:'green' },
        'knowledge':  { name:'통합 지식검색', desc:'사규/매뉴얼/시방서 자연어 검색', color:'indigo', stat:'24,350건 인덱싱', statColor:'green' },
        'safety':     { name:'안전관리 AI', desc:'실시간 위험 감지, 안전점수', color:'red', stat:'미조치 3건', statColor:'red' },
        'schedule':   { name:'공정관리', desc:'간트 차트, 크리티컬 패스 분석', color:'amber', stat:'지연 4건', statColor:'amber' },
        'quality':    { name:'품질관리', desc:'검사 AI 판정, 합격률 추이', color:'green', stat:'합격률 98.7%', statColor:'green' },
        'estimation': { name:'견적/원가 AI', desc:'이상단가 감지, 원가 분석', color:'purple', stat:'이상 7건', statColor:'amber' },
        'bidding':    { name:'입찰관리', desc:'낙찰 예측, 투찰가 AI 추천', color:'cyan', stat:'진행 5건', statColor:'blue' },
        'vendors':    { name:'협력업체', desc:'평가, AI 매칭, 추천', color:'green', stat:'등록 127개사', statColor:'green' },
        'reports':    { name:'리포트/분석', desc:'일일/주간/월간 AI 자동 리포트', color:'gray', stat:'금일 3건 생성', statColor:'green' },
        'daily-work': { name:'일일 업무', desc:'안전점검, 작업일보, 사진 업로드', color:'amber', stat:'0/12 점검', statColor:'amber' },
        'payment':    { name:'기성/지급', desc:'기성 청구, 미수금, 하도급 관리', color:'purple', stat:'미수금 42.3억', statColor:'amber' },
        'ai-assistant':{ name:'AI 어시스턴트', desc:'건설 전문 AI 챗봇', color:'blue', stat:'24/7 가용', statColor:'green' },
    };
    return ROLES[role].pages.filter(p => p !== 'hub' && p !== 'marketplace').map(p => ({ page: p, ...(all[p]||{name:p,desc:'',color:'gray',stat:'',statColor:'gray'}) }));
}

function getQuickStatsForRole(role) {
    const stats = {
        'hq-admin': [{v:'12',l:'프로젝트'},{v:'67.3%',l:'공정률'},{v:'94.2',l:'안전점수'}],
        'site-manager': [{v:'67.3%',l:'공정률'},{v:'287명',l:'투입인력'},{v:'94.2',l:'안전점수'}],
        'site-staff': [{v:'0/12',l:'점검완료'},{v:'247일',l:'무재해'},{v:'8건',l:'사진업로드'}],
        'finance': [{v:'847억',l:'총사업비'},{v:'569억',l:'기성누계'},{v:'42.3억',l:'미수금'}]
    };
    return (stats[role]||[]).map(s => `<div class="bg-white/10 backdrop-blur rounded-xl px-4 py-3 text-center min-w-[100px]"><div class="text-lg font-bold">${s.v}</div><div class="text-[10px] text-blue-200">${s.l}</div></div>`).join('');
}

function getAIAlertForRole(role) {
    return { 'hq-admin':'부산 해운대 견적서 분석 완료 - 철근 단가 12% 높음. 인천 송도 입찰 마감 D-3.', 'site-manager':'A구역 3층 안전난간 미설치 감지. 철골 H빔 2일 지연 예상.', 'site-staff':'오늘 안전점검 12항목 미완료. 작업일보 17:00까지 제출 필요.', 'finance':'H빔 +15.3% 시세 초과. 대량 선구매 시 2.1억 절감 가능.' }[role] || '';
}

function getHubKPIs(role) {
    const kpis = {
        'hq-admin': [{l:'진행 프로젝트',v:'12',c:'blue',ch:'up',ct:'+2'},{l:'안전 점수',v:'94.2',c:'green',ch:'down',ct:'-1.3'},{l:'AI 분석',v:'1,847건',c:'purple',ch:'up',ct:'+312'}],
        'site-manager': [{l:'공정률',v:'67.3%',c:'blue',ch:'up',ct:'+2.1%'},{l:'안전점수',v:'94.2',c:'green',ch:'down',ct:'-1.3'},{l:'미결이슈',v:'5건',c:'red',ch:'down',ct:'긴급 2'}],
        'site-staff': [{l:'점검현황',v:'0/12',c:'amber',ch:'neutral',ct:'미완료'},{l:'무재해',v:'247일',c:'green',ch:'up',ct:'연속'},{l:'사진업로드',v:'8건',c:'blue',ch:'up',ct:'분석완료'}],
        'finance': [{l:'총사업비',v:'847억',c:'blue',ch:'neutral',ct:'101.2%'},{l:'기성실적',v:'569억',c:'green',ch:'up',ct:'67.2%'},{l:'원가초과위험',v:'3.2억',c:'red',ch:'down',ct:'철골'}]
    };
    return (kpis[role]||[]).map(k => `<div class="kpi-card ${k.c}"><div class="kpi-label">${k.l}</div><div class="kpi-value">${k.v}</div><div class="kpi-change ${k.ch}">${k.ct}</div></div>`).join('');
}

function getRecentActivities(role) {
    return [
        { time:'09:42', text:'시방서 분석 완료 - 변경사항 23건', badge:'badge-green', label:'문서AI' },
        { time:'09:38', text:'안전 사진 AI 판독 24건 완료', badge:'badge-blue', label:'안전AI' },
        { time:'09:15', text:'공정 지연 경보 발생 - 철골공사', badge:'badge-red', label:'공정' },
        { time:'08:50', text:'일일 안전점검 리포트 생성', badge:'badge-green', label:'리포트' },
        { time:'08:00', text:'날씨 기반 작업 가능성 분석', badge:'badge-amber', label:'분석' },
    ];
}

// ═══════════════════════════════════════════════
// MARKETPLACE
// ═══════════════════════════════════════════════
const MARKETPLACE_DATA = [
    { id:1, name:'스마트 안전 모니터링', emoji:'🛡', type:'Plugin', typeBadge:'badge-blue', color:'blue', tier:'official', installed:true, desc:'CCTV 영상 기반 실시간 안전위반 자동감지. 헬멧, 안전대, 출입통제 AI 분석.', author:'BuildAI', authorTitle:'공식', rating:4.8, downloads:'2.3k', category:'안전', tags:['컴퓨터비전','실시간','CCTV'], detail:'YOLOv8 기반 건설현장 안전 모니터링 플러그인입니다. 안전모, 안전조끼, 안전대 미착용을 실시간으로 감지하고, 관리자에게 즉시 알림을 전송합니다. 기존 CCTV 인프라에 연동 가능합니다.' },
    { id:2, name:'공정 지연 예측 Agent', emoji:'📊', type:'Agent', typeBadge:'badge-purple', color:'purple', tier:'official', installed:true, desc:'과거 프로젝트 데이터 학습 기반 공정 지연 사전 예측 및 만회 방안 제시.', author:'BuildAI', authorTitle:'공식', rating:4.6, downloads:'1.8k', category:'공정', tags:['예측모델','공정관리','ML'], detail:'XGBoost/LSTM 모델을 활용하여 공정 데이터, 날씨, 자재 수급 현황을 종합 분석합니다. 지연 가능성을 7일 전에 예측하고, 과거 성공 사례 기반 만회 방안을 자동으로 제안합니다.' },
    { id:3, name:'견적서 자동 비교 분석', emoji:'💰', type:'Plugin', typeBadge:'badge-blue', color:'amber', tier:'official', installed:true, desc:'업로드된 견적서를 AI가 자동 비교하고, 이상 단가 및 누락 항목을 감지.', author:'BuildAI', authorTitle:'공식', rating:4.9, downloads:'3.1k', category:'원가', tags:['견적','OCR','비교분석'], detail:'PDF/Excel 견적서를 OCR로 자동 파싱한 후, 시세 데이터베이스와 비교하여 이상 단가를 감지합니다. 과거 유사 프로젝트 견적과 자동 비교 분석 기능을 제공합니다.' },
    { id:4, name:'BIM 간섭 체크 자동화', emoji:'🏗', type:'Agent', typeBadge:'badge-purple', color:'green', tier:'verified', installed:false, desc:'BIM 모델 간 간섭 체크를 AI가 자동 수행하고 보고서를 생성.', author:'정건축', authorTitle:'설계팀', rating:4.4, downloads:'890', category:'설계', tags:['BIM','IFC','간섭체크'], detail:'IFC 파일을 분석하여 건축/구조/MEP 간 간섭을 자동으로 검출합니다. 간섭 위치를 3D 뷰어에서 시각화하고, 해결 우선순위를 AI가 자동으로 판단합니다.' },
    { id:5, name:'일일보고서 AI 생성기', emoji:'📝', type:'Plugin', typeBadge:'badge-blue', color:'indigo', tier:'verified', installed:true, desc:'현장 데이터를 종합하여 일일/주간 보고서를 AI가 자동으로 작성.', author:'최보고', authorTitle:'관리팀', rating:4.7, downloads:'4.2k', category:'리포트', tags:['자동화','보고서','GPT'], detail:'ERP, 공정관리, 안전점검, 품질검사 데이터를 자동으로 수집하여 표준 양식의 보고서를 생성합니다. 사진, 차트, 통계를 포함한 전문적인 보고서를 1분 내에 완성합니다.' },
    { id:6, name:'하자 분류 AI 판정기', emoji:'🔍', type:'Agent', typeBadge:'badge-purple', color:'red', tier:'verified', installed:false, desc:'하자 사진을 업로드하면 AI가 유형 분류, 심각도 판정, 보수 방법 제안.', author:'한품질', authorTitle:'품질팀', rating:4.5, downloads:'1.5k', category:'품질', tags:['이미지분류','하자','딥러닝'], detail:'건축 하자 사진을 업로드하면 균열, 누수, 도장 불량, 타일 탈락 등 15개 유형으로 자동 분류합니다. 심각도를 5단계로 판정하고, 표준 보수 공법과 예상 비용을 제안합니다.' },
    { id:7, name:'자재 수급 모니터링', emoji:'📦', type:'Plugin', typeBadge:'badge-blue', color:'cyan', tier:'community', installed:false, desc:'주요 건설자재 시세 추적 및 수급 이상 징후 조기 경보 시스템.', author:'윤자재', authorTitle:'구매팀', rating:4.3, downloads:'1.1k', category:'자재', tags:['시세','모니터링','경보'], detail:'철근, 시멘트, 레미콘, H빔 등 주요 건설자재의 시세를 실시간으로 추적합니다. 급격한 가격 변동이나 수급 불안 징후가 감지되면 즉시 경보를 발생시킵니다.' },
    { id:8, name:'소음/진동 자동 측정', emoji:'📡', type:'Agent', typeBadge:'badge-purple', color:'green', tier:'community', installed:false, desc:'IoT 센서 연동 소음/진동 자동 측정 및 법적 기준 초과 알림.', author:'장환경', authorTitle:'환경팀', rating:4.2, downloads:'670', category:'환경', tags:['IoT','소음','진동'], detail:'건설현장 주변 소음/진동 센서 데이터를 실시간으로 수집하고, 환경영향평가 기준 초과 시 자동으로 알림을 발송합니다. 월간 환경 보고서도 자동 생성됩니다.' },
    { id:9, name:'협력업체 신용평가 AI', emoji:'🤝', type:'Agent', typeBadge:'badge-purple', color:'blue', tier:'verified', installed:false, desc:'협력업체의 재무/시공/안전 이력을 종합 분석하여 신용등급 산출.', author:'권평가', authorTitle:'계약팀', rating:4.6, downloads:'920', category:'협력사', tags:['신용평가','분석','DB'], detail:'협력업체의 재무제표, 시공 실적, 안전사고 이력, 하자 발생률 등을 종합 분석합니다. AI가 A+~D등급을 산출하고, 공종별 최적 매칭 업체를 추천합니다.' },
    { id:10, name:'스마트 계약 분석기', emoji:'📋', type:'Plugin', typeBadge:'badge-blue', color:'amber', tier:'community', installed:false, desc:'건설 계약서의 불리 조항, 리스크 조항을 AI가 자동 감지 및 경고.', author:'송법무', authorTitle:'법무팀', rating:4.8, downloads:'2.0k', category:'계약', tags:['NLP','계약서','리스크'], detail:'도급계약서, 하도급계약서의 내용을 NLP로 분석하여 발주자에게 불리한 조항, 리스크가 높은 조항을 자동으로 감지합니다. 판례 기반 리스크 스코어와 수정 권고안을 제공합니다.' },
];

PR['marketplace'] = () => {
    const categories = ['전체','안전','공정','원가','설계','품질','리포트','자재','환경','협력사','계약'];
    const tierLabel = {official:'공식',verified:'인증',community:'커뮤니티'};
    const officialItems = MARKETPLACE_DATA.filter(m=>m.tier==='official');
    const verifiedItems = MARKETPLACE_DATA.filter(m=>m.tier==='verified');
    const communityItems = MARKETPLACE_DATA.filter(m=>m.tier==='community');
    return `<div class="fade-in">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-xl font-bold text-gray-800">마켓플레이스</h2>
            <p class="text-sm text-gray-500 mt-1">Plugin & Agent를 탐색하고 설치하세요</p>
        </div>
        <div class="flex gap-2">
            <button class="btn-primary text-xs" onclick="showToast('info','Plugin/Agent 등록 화면 준비 중')">+ 내 Plugin 등록</button>
        </div>
    </div>

    <!-- Search & Filter -->
    <div class="flex items-center gap-4 mb-6">
        <div class="relative flex-1 max-w-md">
            <input type="text" id="mp-search" placeholder="Plugin, Agent 검색..." class="w-full h-10 pl-10 pr-4 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" oninput="filterMPSearch(this.value)">
            <svg class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <div class="tab-filter" id="mp-category-filter">
            ${categories.map((c, i) => `<div class="tab-filter-item ${i===0?'active':''}" onclick="filterMP(this,'${c}')">${c}</div>`).join('')}
        </div>
    </div>

    <!-- Stats Row -->
    <div class="grid grid-cols-5 gap-3 mb-6">
        <div class="bg-white border rounded-xl p-3 flex items-center gap-3">
            <div class="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-sm">${MARKETPLACE_DATA.length}</div>
            <div><div class="text-xs font-semibold">총 등록</div><div class="text-[10px] text-gray-400">Plugin & Agent</div></div>
        </div>
        <div class="bg-white border rounded-xl p-3 flex items-center gap-3">
            <div class="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center text-blue-700 font-bold text-sm">${officialItems.length}</div>
            <div><div class="text-xs font-semibold">공식</div><div class="text-[10px] text-gray-400">Official</div></div>
        </div>
        <div class="bg-white border rounded-xl p-3 flex items-center gap-3">
            <div class="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center text-green-700 font-bold text-sm">${verifiedItems.length}</div>
            <div><div class="text-xs font-semibold">인증</div><div class="text-[10px] text-gray-400">Verified</div></div>
        </div>
        <div class="bg-white border rounded-xl p-3 flex items-center gap-3">
            <div class="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600 font-bold text-sm">${communityItems.length}</div>
            <div><div class="text-xs font-semibold">커뮤니티</div><div class="text-[10px] text-gray-400">Community</div></div>
        </div>
        <div class="bg-white border rounded-xl p-3 flex items-center gap-3">
            <div class="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 font-bold text-sm">18k</div>
            <div><div class="text-xs font-semibold">총 설치</div><div class="text-[10px] text-gray-400">전사 누적</div></div>
        </div>
    </div>

    <!-- Official Section -->
    <div class="mb-6">
        <div class="section-header"><div class="section-title"><span class="mp-tier official">공식</span> Official <span class="section-count">${officialItems.length}</span></div></div>
        <div class="grid grid-cols-3 gap-4" id="mp-grid-official">${renderMPTiles(officialItems, tierLabel)}</div>
    </div>

    <!-- Verified Section -->
    <div class="mb-6">
        <div class="section-header"><div class="section-title"><span class="mp-tier verified">인증</span> Verified <span class="section-count">${verifiedItems.length}</span></div></div>
        <div class="grid grid-cols-3 gap-4" id="mp-grid-verified">${renderMPTiles(verifiedItems, tierLabel)}</div>
    </div>

    <!-- Community Section -->
    <div class="mb-6">
        <div class="section-header"><div class="section-title"><span class="mp-tier community">커뮤니티</span> Community <span class="section-count">${communityItems.length}</span></div></div>
        <div class="grid grid-cols-3 gap-4" id="mp-grid-community">${renderMPTiles(communityItems, tierLabel)}</div>
    </div>
    </div>`;
};

function renderMPTiles(items, tierLabel) {
    return items.map(mp => `
        <div class="mp-tile mp-item" data-category="${mp.category}" data-tier="${mp.tier}" data-name="${mp.name}" onclick="openMPDetail(${mp.id})">
            <div class="flex items-start gap-3">
                <div class="mp-icon bg-${mp.color}-100 flex-shrink-0">${mp.emoji}</div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm font-semibold text-gray-800">${mp.name}</span>
                        <span class="badge ${mp.typeBadge}">${mp.type}</span>
                    </div>
                    <p class="text-[11px] text-gray-500 mt-1 line-clamp-2">${mp.desc}</p>
                    <div class="flex flex-wrap gap-1 mt-2">${mp.tags.map(t => `<span class="text-[9px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">${t}</span>`).join('')}</div>
                    <div class="mp-meta mt-2">
                        <div class="mp-author"><span class="w-4 h-4 bg-gray-200 rounded-full flex items-center justify-center text-[8px] flex-shrink-0">${mp.author[0]}</span>${mp.author}</div>
                        <div class="mp-stats"><span class="stars">${'★'.repeat(Math.floor(mp.rating))}</span><span>${mp.rating}</span><span>·</span><span>${mp.downloads}</span></div>
                    </div>
                </div>
                <button class="mp-install-btn ${mp.installed?'installed':'install'} flex-shrink-0" onclick="event.stopPropagation();toggleInstall(${mp.id},this)">${mp.installed?'설치됨':'설치'}</button>
            </div>
        </div>
    `).join('');
}

window.filterMP = function(el, cat) {
    el.parentElement.querySelectorAll('.tab-filter-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    document.querySelectorAll('.mp-item').forEach(item => {
        item.style.display = (cat === '전체' || item.dataset.category === cat) ? '' : 'none';
    });
};

window.filterMPSearch = function(query) {
    const q = query.toLowerCase();
    document.querySelectorAll('.mp-item').forEach(item => {
        const name = (item.dataset.name||'').toLowerCase();
        const cat = (item.dataset.category||'').toLowerCase();
        item.style.display = (!q || name.includes(q) || cat.includes(q) || item.textContent.toLowerCase().includes(q)) ? '' : 'none';
    });
};

window.toggleInstall = function(id, btn) {
    const mp = MARKETPLACE_DATA.find(m=>m.id===id);
    if(!mp) return;
    mp.installed = !mp.installed;
    btn.className = `mp-install-btn ${mp.installed?'installed':'install'} flex-shrink-0`;
    btn.textContent = mp.installed ? '설치됨' : '설치';
    showToast(mp.installed?'success':'info', mp.installed ? `${mp.name} 설치 완료` : `${mp.name} 제거됨`);
};

window.setSearchScope = function(btn, scope) {
    btn.parentElement.querySelectorAll('.search-scope-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
};

window.hubSearch = function() {
    const q = document.getElementById('hub-search')?.value?.trim();
    if(!q) return;
    const results = document.getElementById('hub-search-results');
    if(!results) return;
    results.classList.remove('hidden');
    const services = getServicesForRole(currentRole).filter(s => s.name.includes(q) || s.desc.includes(q));
    const mps = MARKETPLACE_DATA.filter(m => m.name.includes(q) || m.desc.includes(q) || m.category.includes(q) || m.tags.some(t=>t.includes(q)));
    const tierLabel = {official:'공식',verified:'인증',community:'커뮤니티'};
    results.innerHTML = `<div class="card"><div class="card-header"><div class="card-title">검색 결과: "${esc(q)}"</div><button class="text-xs text-gray-400 hover:text-gray-600" onclick="document.getElementById('hub-search-results').classList.add('hidden')">닫기</button></div>
        ${services.length ? `<div class="mb-3"><div class="text-xs font-semibold text-gray-500 mb-2">서비스 (${services.length})</div>${services.map(s=>`<div class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer" onclick="navigateTo('${s.page}')"><div class="tile-icon bg-${s.color}-100 text-${s.color}-600 w-8 h-8" style="min-width:32px"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="1.5" d="${PAGE_META[s.page]?.icon||''}"/></svg></div><div><div class="text-sm font-medium">${s.name}</div><div class="text-[11px] text-gray-400">${s.desc}</div></div></div>`).join('')}</div>` : ''}
        ${mps.length ? `<div><div class="text-xs font-semibold text-gray-500 mb-2">마켓플레이스 (${mps.length})</div>${mps.map(mp=>`<div class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer" onclick="openMPDetail(${mp.id})"><div class="mp-icon bg-${mp.color}-100 w-8 h-8" style="font-size:16px;min-width:32px">${mp.emoji}</div><div class="flex-1"><div class="flex items-center gap-2"><span class="text-sm font-medium">${mp.name}</span><span class="mp-tier ${mp.tier}">${tierLabel[mp.tier]}</span></div><div class="text-[11px] text-gray-400">${mp.desc}</div></div></div>`).join('')}</div>` : ''}
        ${!services.length && !mps.length ? '<p class="text-sm text-gray-400 text-center py-4">검색 결과가 없습니다</p>' : ''}
    </div>`;
    showToast('info', `"${q}" 검색 완료 - ${services.length + mps.length}건`);
};

window.openMPDetail = function(id) {
    const mp = MARKETPLACE_DATA.find(m => m.id === id);
    if (!mp) return;
    const tierLabel = {official:'공식',verified:'인증',community:'커뮤니티'};
    const modal = document.getElementById('mp-modal');
    document.getElementById('mp-modal-content').innerHTML = `
        <div class="p-6">
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-${mp.color}-100 rounded-2xl flex items-center justify-center text-2xl">${mp.emoji}</div>
                    <div>
                        <h2 class="text-lg font-bold text-gray-800">${mp.name}</h2>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="mp-tier ${mp.tier}">${tierLabel[mp.tier]}</span>
                            <span class="badge ${mp.typeBadge}">${mp.type}</span>
                            <span class="text-xs text-gray-400">${mp.category}</span>
                            <span class="stars">${'★'.repeat(Math.floor(mp.rating))}</span>
                            <span class="text-xs text-gray-400">${mp.rating} · ${mp.downloads} 설치</span>
                        </div>
                    </div>
                </div>
                <button onclick="document.getElementById('mp-modal').classList.add('hidden')" class="text-gray-400 hover:text-gray-600"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <p class="text-sm text-gray-600 mb-4">${mp.detail}</p>
            <div class="flex gap-2 mb-4">${mp.tags.map(t => `<span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">${t}</span>`).join('')}</div>
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm">${mp.author[0]}</div>
                <div><div class="text-sm font-medium">${mp.author}</div><div class="text-[11px] text-gray-400">${mp.authorTitle}</div></div>
            </div>
            <div class="flex gap-3">
                <button class="mp-install-btn ${mp.installed?'installed':'install'} flex-1 py-2.5" onclick="toggleInstall(${mp.id},this)">${mp.installed?'설치됨':'설치하기'}</button>
                <button class="btn-secondary" onclick="document.getElementById('mp-modal').classList.add('hidden')">닫기</button>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
};

// ═══════════════════════════════════════════════
// DASHBOARD (chart fix: fixed-height containers)
// ═══════════════════════════════════════════════
PR['dashboard'] = () => {
    if (currentRole === 'finance') return renderFinanceDash();
    if (currentRole === 'site-manager') return renderSiteManagerDash();
    return renderHQDash();
};

function renderHQDash() {
    return `<div class="fade-in">
    <div class="grid grid-cols-5 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">진행 프로젝트</div><div class="kpi-value">12</div><div class="kpi-change up">+2</div></div>
        <div class="kpi-card green"><div class="kpi-label">전체 공정률</div><div class="kpi-value">67.3%</div><div class="kpi-change up">+4.2%</div></div>
        <div class="kpi-card amber"><div class="kpi-label">안전 점수</div><div class="kpi-value">94.2</div><div class="kpi-change down">-1.3</div></div>
        <div class="kpi-card red"><div class="kpi-label">미결 이슈</div><div class="kpi-value">23</div><div class="kpi-change down">+5</div></div>
        <div class="kpi-card purple"><div class="kpi-label">AI 분석</div><div class="kpi-value">1,847</div><div class="kpi-change up">+312</div></div>
    </div>
    <div class="grid grid-cols-3 gap-4 mb-5">
        <div class="card col-span-2"><div class="card-header"><div class="card-title">프로젝트별 공정 현황</div></div><div class="chart-container" style="height:240px"><canvas id="c-hq1"></canvas></div></div>
        <div class="card"><div class="card-header"><div class="card-title">AI 인사이트</div><span class="badge badge-blue">실시간</span></div>
            <div class="space-y-2">
                <div class="p-2.5 bg-red-50 border border-red-100 rounded-lg"><p class="text-[11px] text-red-800"><strong>긴급</strong> A구역 3층 안전난간 미설치</p></div>
                <div class="p-2.5 bg-amber-50 border border-amber-100 rounded-lg"><p class="text-[11px] text-amber-800"><strong>경고</strong> 철골 자재 2일 지연 예상</p></div>
                <div class="p-2.5 bg-blue-50 border border-blue-100 rounded-lg"><p class="text-[11px] text-blue-800"><strong>분석</strong> 부산 견적서 철근 단가 12% 높음</p></div>
                <div class="p-2.5 bg-green-50 border border-green-100 rounded-lg"><p class="text-[11px] text-green-800"><strong>완료</strong> 판교 품질검사 합격률 98.7%</p></div>
            </div>
        </div>
    </div>
    <div class="grid grid-cols-2 gap-4">
        <div class="card"><div class="card-header"><div class="card-title">월별 원가 추이</div></div><div class="chart-container" style="height:200px"><canvas id="c-hq2"></canvas></div></div>
        <div class="card"><div class="card-header"><div class="card-title">안전 지수 추이</div></div><div class="chart-container" style="height:200px"><canvas id="c-hq3"></canvas></div></div>
    </div></div>`;
}

function renderSiteManagerDash() {
    return `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card green"><div class="kpi-label">현장 공정률</div><div class="kpi-value">67.3%</div><div class="progress-bar mt-2"><div class="progress-fill green" style="width:67.3%"></div></div></div>
        <div class="kpi-card amber"><div class="kpi-label">안전점수</div><div class="kpi-value">94.2</div><div class="kpi-change down">-1.3</div></div>
        <div class="kpi-card blue"><div class="kpi-label">투입인력</div><div class="kpi-value">287명</div><div class="kpi-change neutral">계획 290</div></div>
        <div class="kpi-card red"><div class="kpi-label">미조치 이슈</div><div class="kpi-value">5</div><div class="kpi-change down">긴급 2건</div></div>
    </div>
    <div class="grid grid-cols-3 gap-4 mb-5">
        <div class="card col-span-2"><div class="card-header"><div class="card-title">공종 진행 현황</div></div>
            ${['가시설 100|green|100','토공사 100|green|100','기초공사 95|blue|95','철골공사 62|red|62','RC공사 45|amber|45','MEP설비 30|blue|30'].map(r => { const [n,c,p]=r.split('|'); return `<div class="flex items-center gap-3 mb-2"><span class="text-xs w-20 truncate">${n}</span><div class="flex-1 progress-bar"><div class="progress-fill ${c}" style="width:${p}%"></div></div><span class="text-xs text-gray-400 w-10 text-right">${p}%</span></div>`; }).join('')}
        </div>
        <div class="card"><div class="card-header"><div class="card-title">오늘 일정</div></div>
            <div class="space-y-2">${[{t:'09:00',e:'조회/TBM',s:'완료'},{t:'10:00',e:'A구역 철골 설치',s:'진행중'},{t:'13:00',e:'콘크리트 타설',s:'예정'},{t:'16:00',e:'발주처 회의',s:'예정'}].map(x => `<div class="flex items-center gap-2 py-1.5"><span class="text-[11px] text-gray-400 w-10">${x.t}</span><span class="text-xs flex-1">${x.e}</span><span class="badge ${x.s==='완료'?'badge-green':x.s==='진행중'?'badge-blue':'badge-gray'}">${x.s}</span></div>`).join('')}</div>
        </div>
    </div></div>`;
}

function renderFinanceDash() {
    return `<div class="fade-in">
    <div class="grid grid-cols-5 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">총 사업비</div><div class="kpi-value">847억</div><div class="kpi-change neutral">12개 PJ</div></div>
        <div class="kpi-card green"><div class="kpi-label">기성 누계</div><div class="kpi-value">569억</div><div class="kpi-change up">67.2%</div></div>
        <div class="kpi-card amber"><div class="kpi-label">미수금</div><div class="kpi-value">42.3억</div><div class="kpi-change down">+5.1억</div></div>
        <div class="kpi-card red"><div class="kpi-label">원가초과 위험</div><div class="kpi-value">3.2억</div><div class="kpi-change down">철골</div></div>
        <div class="kpi-card purple"><div class="kpi-label">AI 절감 효과</div><div class="kpi-value">8.7억</div><div class="kpi-change up">올해</div></div>
    </div>
    <div class="grid grid-cols-2 gap-4 mb-5">
        <div class="card"><div class="card-header"><div class="card-title">프로젝트별 예산 대비</div></div><div class="chart-container" style="height:240px"><canvas id="c-fin1"></canvas></div></div>
        <div class="card"><div class="card-header"><div class="card-title">월별 기성 추이</div></div><div class="chart-container" style="height:240px"><canvas id="c-fin2"></canvas></div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">AI 이상단가</div><span class="badge badge-amber">7건</span></div>
        <table class="data-table"><thead><tr><th>자재</th><th>현재</th><th>시세</th><th>차이</th><th>영향</th><th>AI 권고</th></tr></thead><tbody>
        ${[{n:'H빔 400x200',c:'1,250,000',m:'1,084,000',d:'+15.3%',a:'2.1억',r:'대안업체'},{n:'레미콘 27-15',c:'72,000',m:'64,200',d:'+12.1%',a:'1.8억',r:'선계약'},{n:'철근 SD400',c:'920,000',m:'846,000',d:'+8.7%',a:'0.9억',r:'시기조정'}].map(x => `<tr><td class="font-medium">${x.n}</td><td>${x.c}</td><td>${x.m}</td><td class="text-red-600 font-semibold">${x.d}</td><td>${x.a}</td><td><span class="badge badge-blue">${x.r}</span></td></tr>`).join('')}
        </tbody></table></div></div>`;
}

PH['dashboard'] = () => {
    const chartOpts = (cb) => ({ responsive:true, maintainAspectRatio:false, plugins:{legend:{labels:{font:{size:10},padding:12}}}, ...cb });
    if (currentRole === 'finance') {
        makeChart('c-fin1',{type:'bar',data:{labels:['세종시','판교','부산','인천','대전'],datasets:[{label:'예산',data:[285,180,220,165,97],backgroundColor:'#e2e8f0',borderRadius:4},{label:'실적',data:[275,178,195,142,85],backgroundColor:'#3b82f6',borderRadius:4}]},options:chartOpts({scales:{y:{ticks:{font:{size:10},callback:v=>v+'억'}},x:{ticks:{font:{size:10}}}}})});
        makeChart('c-fin2',{type:'line',data:{labels:['10월','11월','12월','1월','2월','3월'],datasets:[{label:'청구',data:[45,52,48,55,60,58],borderColor:'#3b82f6',borderWidth:2,tension:0.3,fill:false,pointRadius:3},{label:'수금',data:[42,48,50,52,55,53],borderColor:'#10b981',borderWidth:2,tension:0.3,fill:false,pointRadius:3}]},options:chartOpts({scales:{y:{ticks:{font:{size:10},callback:v=>v+'억'}},x:{ticks:{font:{size:10}}}}})});
    } else if (currentRole !== 'site-manager') {
        makeChart('c-hq1',{type:'bar',data:{labels:['세종시','판교','부산','인천','대전'],datasets:[{label:'계획',data:[65,82,45,30,15],backgroundColor:'#e2e8f0',borderRadius:4},{label:'실적',data:[67,80,43,32,18],backgroundColor:'#3b82f6',borderRadius:4}]},options:chartOpts({scales:{y:{beginAtZero:true,max:100,ticks:{font:{size:10}}},x:{ticks:{font:{size:10}}}}})});
        makeChart('c-hq2',{type:'line',data:{labels:['10월','11월','12월','1월','2월','3월'],datasets:[{label:'예산',data:[82,85,88,91,94,97],borderColor:'#94a3b8',borderDash:[5,5],borderWidth:2,fill:false,tension:0.3,pointRadius:0},{label:'실적',data:[80,84,89,93,96,99],borderColor:'#3b82f6',borderWidth:2,fill:false,tension:0.3,pointRadius:3}]},options:chartOpts({scales:{y:{ticks:{font:{size:10},callback:v=>v+'억'}},x:{ticks:{font:{size:10}}}}})});
        makeChart('c-hq3',{type:'line',data:{labels:['10월','11월','12월','1월','2월','3월'],datasets:[{label:'안전점수',data:[91.5,93.2,95.1,94.8,95.5,94.2],borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',borderWidth:2,fill:true,tension:0.3,pointRadius:3}]},options:chartOpts({plugins:{legend:{display:false}},scales:{y:{min:85,max:100,ticks:{font:{size:10}}},x:{ticks:{font:{size:10}}}}})});
    }
};

// ═══════════════════════════════════════════════
// OTHER PAGES (same as before but charts fixed)
// ═══════════════════════════════════════════════

PR['daily-work'] = () => `<div class="fade-in">
    <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="kpi-card green"><div class="kpi-label">점검 완료</div><div class="kpi-value" id="check-count">0 / 12</div><div class="progress-bar mt-2"><div class="progress-fill green" id="check-progress" style="width:0%"></div></div></div>
        <div class="kpi-card blue"><div class="kpi-label">사진 업로드</div><div class="kpi-value">8건</div><div class="kpi-change up">AI 분석 완료</div></div>
        <div class="kpi-card amber"><div class="kpi-label">작업일보</div><div class="kpi-value">미제출</div><div class="kpi-change down">17:00까지</div></div>
    </div>
    <div class="grid grid-cols-2 gap-6">
        <div class="card">
            <div class="card-header"><div class="card-title">안전점검 체크리스트</div><span class="badge badge-amber" id="checklist-badge">0/12</span></div>
            <div id="safety-checklist">${['TBM 실시','안전모/안전화 착용 확인','고소작업 안전대 점검','개구부 덮개/난간 확인','크레인 통제구역 설정','가설전기 접지 점검','비계/발판 고정 점검','화기작업 소화기 비치','자재 전도방지 확인','위험물질 MSDS 비치','응급처치함 점검','종료 후 정리정돈'].map((item,i) => `<div class="checklist-item" onclick="toggleCheck(this,${i})"><div class="check-box" id="cb-${i}"></div><span class="text-sm flex-1">${item}</span><span class="text-[11px] text-gray-400" id="ct-${i}"></span></div>`).join('')}</div>
            <button class="btn-primary w-full mt-4" onclick="submitChecklist()">점검 완료 제출</button>
        </div>
        <div>
            <div class="card mb-4"><div class="card-header"><div class="card-title">작업일보</div></div>
                <div class="action-form">
                    <div class="form-field"><label>공종</label><select><option>철골공사</option><option>RC공사</option><option>MEP설비</option></select></div>
                    <div class="form-field"><label>작업 내용</label><textarea rows="3" placeholder="오늘 수행한 작업..."></textarea></div>
                    <div class="form-field"><label>투입 인력</label><input type="number" value="45"></div>
                    <div class="flex gap-2"><button class="btn-primary" onclick="showToast('success','작업일보 제출 완료')">제출</button><button class="btn-secondary" onclick="showToast('info','AI 자동 작성 중...');setTimeout(()=>showToast('success','AI 초안 생성 완료'),1500)">AI 작성</button></div>
                </div>
            </div>
            <div class="card"><div class="card-header"><div class="card-title">사진 업로드</div></div>
                <div class="upload-zone" onclick="showToast('info','AI 분석 중...');setTimeout(()=>showToast('success','분석 완료: 안전모 미착용 1건'),2000)"><svg class="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/></svg><p class="text-sm text-gray-500">클릭하여 사진 업로드</p></div>
            </div>
        </div>
    </div></div>`;

window.toggleCheck = function(el, i) {
    el.classList.toggle('checked');
    document.getElementById('cb-'+i).innerHTML = el.classList.contains('checked') ? '✓' : '';
    document.getElementById('ct-'+i).textContent = el.classList.contains('checked') ? new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}) : '';
    const done = document.querySelectorAll('.checklist-item.checked').length;
    const cc = document.getElementById('check-count'); if(cc) cc.textContent = `${done} / 12`;
    const cp = document.getElementById('check-progress'); if(cp) cp.style.width = (done/12*100)+'%';
    const cb = document.getElementById('checklist-badge'); if(cb) { cb.textContent = `${done}/12`; cb.className = `badge ${done===12?'badge-green':'badge-amber'}`; }
};
window.submitChecklist = function() { const d = document.querySelectorAll('.checklist-item.checked').length; if(d<12){showToast('warning',`${12-d}개 미점검`);return;} showToast('success','안전점검 제출 완료!'); };

PR['safety'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card green"><div class="kpi-label">안전점수</div><div class="kpi-value">94.2</div><div class="progress-bar mt-2"><div class="progress-fill green" style="width:94.2%"></div></div></div>
        <div class="kpi-card red"><div class="kpi-label">미조치 위험</div><div class="kpi-value">3</div><div class="kpi-change down">즉시 조치</div></div>
        <div class="kpi-card blue"><div class="kpi-label">AI 점검</div><div class="kpi-value">156</div><div class="kpi-change up">완료</div></div>
        <div class="kpi-card amber"><div class="kpi-label">무재해</div><div class="kpi-value">247일</div><div class="kpi-change up">연속</div></div>
    </div>
    <div class="grid grid-cols-3 gap-4">
        <div class="card col-span-2"><div class="card-header"><div class="card-title">실시간 위험 감지</div><span class="badge badge-red">LIVE</span></div>
            <div class="space-y-2">${[{z:'A구역 3층',r:'높음',c:'red',i:'안전난간 미설치',s:'미조치'},{z:'B구역 B1',r:'높음',c:'red',i:'안전모 미착용 2명',s:'조치중'},{z:'C구역 옥상',r:'중간',c:'amber',i:'강풍 12m/s',s:'모니터링'},{z:'A구역 1층',r:'높음',c:'red',i:'크레인 반경 내 인원',s:'미조치'},{z:'D구역',r:'낮음',c:'green',i:'정상 운영',s:'정상'}].map(s => `<div class="flex items-center gap-3 p-2.5 rounded-lg bg-${s.c}-50 border border-${s.c}-100"><span class="text-xs font-semibold w-20">${s.z}</span><span class="badge badge-${s.c}">${s.r}</span><span class="text-xs flex-1">${s.i}</span><span class="badge ${s.s==='미조치'?'badge-red':s.s==='조치중'?'badge-amber':s.s==='모니터링'?'badge-blue':'badge-green'}">${s.s}</span></div>`).join('')}</div>
        </div>
        <div class="card"><div class="card-header"><div class="card-title">위험 유형</div></div><div class="chart-container" style="height:240px"><canvas id="c-sf1"></canvas></div></div>
    </div></div>`;
PH['safety'] = () => { makeChart('c-sf1',{type:'doughnut',data:{labels:['추락','보호구','장비','개구부','화재','기타'],datasets:[{data:[28,22,18,15,10,7],backgroundColor:['#ef4444','#f59e0b','#3b82f6','#8b5cf6','#f97316','#94a3b8']}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{font:{size:10}}}}}}); };

PR['schedule'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">공정률</div><div class="kpi-value">67.3%</div><div class="progress-bar mt-2"><div class="progress-fill blue" style="width:67.3%"></div></div></div>
        <div class="kpi-card green"><div class="kpi-label">계획대비</div><div class="kpi-value">+2.1%</div><div class="kpi-change up">선행</div></div>
        <div class="kpi-card amber"><div class="kpi-label">지연</div><div class="kpi-value">4</div><div class="kpi-change down">크리티컬 2</div></div>
        <div class="kpi-card purple"><div class="kpi-label">잔여</div><div class="kpi-value">186일</div><div class="kpi-change neutral">09.15</div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">간트 차트</div></div><div class="space-y-3">${[{n:'가시설',p:100,s:'completed',l:0,w:15},{n:'토공사',p:100,s:'completed',l:5,w:20},{n:'기초',p:95,s:'in-progress',l:18,w:18},{n:'철골',p:62,s:'delayed',l:30,w:25},{n:'RC',p:45,s:'critical',l:35,w:30},{n:'PC',p:20,s:'in-progress',l:45,w:20},{n:'방수',p:0,s:'upcoming',l:55,w:15},{n:'마감',p:0,s:'upcoming',l:60,w:25},{n:'MEP',p:30,s:'in-progress',l:40,w:35}].map(t => `<div class="flex items-center gap-3"><span class="text-xs w-12 truncate">${t.n}</span><span class="text-xs text-gray-400 w-8 text-right">${t.p}%</span><div class="flex-1 relative h-7 bg-gray-50 rounded"><div class="gantt-bar ${t.s}" style="left:${t.l}%;width:${t.w}%">${t.p>0?t.n:''}</div></div></div>`).join('')}</div></div></div>`;

PR['quality'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card green"><div class="kpi-label">합격률</div><div class="kpi-value">98.7%</div><div class="kpi-change up">+0.3%</div></div>
        <div class="kpi-card blue"><div class="kpi-label">검사완료</div><div class="kpi-value">342</div><div class="kpi-change neutral">이번 달</div></div>
        <div class="kpi-card amber"><div class="kpi-label">보완</div><div class="kpi-value">8</div><div class="kpi-change down">긴급 3</div></div>
        <div class="kpi-card purple"><div class="kpi-label">AI 자동</div><div class="kpi-value">89%</div><div class="kpi-change up">자동화율</div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">품질검사 결과</div></div>
        <table class="data-table"><thead><tr><th>항목</th><th>위치</th><th>결과</th><th>판정</th><th>일시</th></tr></thead><tbody>
        ${[{i:'콘크리트 압축',l:'A동 3층',r:'27.8MPa',a:'합격',b:'badge-green'},{i:'철근 배근',l:'B동 2층',r:'200mm',a:'합격',b:'badge-green'},{i:'방수층 두께',l:'A동 옥상',r:'1.8mm',a:'보완',b:'badge-red'},{i:'비파괴검사',l:'C동 철골',r:'결함 0',a:'합격',b:'badge-green'}].map(q => `<tr><td class="font-medium">${q.i}</td><td>${q.l}</td><td>${q.r}</td><td><span class="badge ${q.b}">${q.a}</span></td><td class="text-gray-400">03-13</td></tr>`).join('')}
        </tbody></table></div></div>`;

PR['documents'] = () => `<div class="fade-in">
    <div class="upload-zone mb-6"><svg class="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg><p class="text-sm font-medium text-gray-600">문서 드래그 또는 클릭</p></div>
    <div class="card"><div class="card-header"><div class="card-title">최근 분석</div></div>
        <table class="data-table"><thead><tr><th>문서명</th><th>유형</th><th>상태</th><th>AI 요약</th></tr></thead><tbody>
        ${[{n:'세종시 토목 시방서 v3.2',t:'시방서',s:'완료',b:'badge-green',a:'변경 23건, 주의 3건'},{n:'구조설계 변경 비교표',t:'설계',s:'완료',b:'badge-green',a:'철근량 12% 증가'},{n:'도급계약서 한빛건설',t:'계약서',s:'분석중',b:'badge-blue',a:'78%...'},{n:'부산 해운대 견적서',t:'견적서',s:'완료',b:'badge-green',a:'이상단가 7건'}].map(d => `<tr><td class="font-medium">${d.n}</td><td><span class="badge badge-gray">${d.t}</span></td><td><span class="badge ${d.b}">${d.s}</span></td><td class="text-xs">${d.a}</td></tr>`).join('')}
        </tbody></table></div></div>`;

PR['knowledge'] = () => `<div class="fade-in max-w-4xl mx-auto pt-8">
    <div class="text-center mb-8"><h2 class="text-2xl font-bold mb-2">통합 지식검색</h2><p class="text-sm text-gray-500 mb-6">자연어로 사내 지식을 검색하세요</p>
        <div class="relative max-w-2xl mx-auto"><input type="text" placeholder="예: 콘크리트 양생 기간 기준이 뭐야?" class="w-full h-14 pl-12 pr-32 text-base bg-white border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 shadow-sm"><svg class="w-5 h-5 text-gray-400 absolute left-4 top-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <button class="absolute right-2 top-2 h-10 px-6 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-700" onclick="showToast('info','검색 중...');setTimeout(()=>showToast('success','3건 발견'),1200)">AI 검색</button></div>
    </div>
    ${[{t:'콘크리트 표준시방서 - 양생',s:'건설표준시방서 2025',m:'95%',c:'습윤양생 최소 5일, 10°C 이하 시 7일.'},{t:'사내 품질매뉴얼 - 콘크리트',s:'매뉴얼 v4.1',m:'88%',c:'동절기 급열양생, 5°C 이상 유지.'}].map(r => `<div class="card mb-3"><h3 class="text-sm font-semibold">${r.t}</h3><div class="flex items-center gap-2 mt-1"><span class="text-[11px] text-gray-400">${r.s}</span><span class="badge badge-blue">매칭 ${r.m}</span></div><p class="text-xs text-gray-600 mt-2">${r.c}</p></div>`).join('')}</div>`;

PR['estimation'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">총 사업비</div><div class="kpi-value">847억</div></div>
        <div class="kpi-card green"><div class="kpi-label">기성</div><div class="kpi-value">569억</div><div class="kpi-change up">67.2%</div></div>
        <div class="kpi-card amber"><div class="kpi-label">이상단가</div><div class="kpi-value">7건</div></div>
        <div class="kpi-card red"><div class="kpi-label">초과위험</div><div class="kpi-value">3.2억</div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">공종별 예산 대비 실적</div></div><div class="chart-container" style="height:280px"><canvas id="c-est1"></canvas></div></div></div>`;
PH['estimation'] = () => { makeChart('c-est1',{type:'bar',data:{labels:['토공','기초','철골','RC','방수','마감','MEP','조경'],datasets:[{label:'예산',data:[45,62,128,185,32,156,142,28],backgroundColor:'#e2e8f0',borderRadius:4},{label:'실적',data:[43,60,135,182,30,148,138,25],backgroundColor:'#3b82f6',borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{font:{size:10}}}},scales:{y:{ticks:{font:{size:10},callback:v=>v+'억'}},x:{ticks:{font:{size:10}}}}}}); };

PR['bidding'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">진행</div><div class="kpi-value">5</div></div>
        <div class="kpi-card green"><div class="kpi-label">수주율</div><div class="kpi-value">34.8%</div><div class="kpi-change up">+5.2%</div></div>
        <div class="kpi-card purple"><div class="kpi-label">AI 적중률</div><div class="kpi-value">78.5%</div></div>
        <div class="kpi-card amber"><div class="kpi-label">마감 임박</div><div class="kpi-value">2</div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">입찰 현황</div></div>
        <table class="data-table"><thead><tr><th>프로젝트</th><th>발주처</th><th>예정가</th><th>AI 투찰가</th><th>낙찰확률</th><th>마감</th></tr></thead><tbody>
        ${[{n:'인천 송도 물류',c:'인천도시공사',b:'520억',a:'487억',p:'72%',pc:'text-green-600',d:'03-16'},{n:'화성 동탄 APT',c:'LH',b:'890억',a:'841억',p:'45%',pc:'text-amber-600',d:'03-18'},{n:'대전 도안 오피스텔',c:'민간',b:'230억',a:'218억',p:'68%',pc:'text-green-600',d:'03-25'}].map(b => `<tr><td class="font-medium">${b.n}</td><td>${b.c}</td><td>${b.b}</td><td class="font-medium">${b.a}</td><td class="font-semibold ${b.pc}">${b.p}</td><td>${b.d}</td></tr>`).join('')}
        </tbody></table></div></div>`;

PR['vendors'] = () => `<div class="fade-in"><div class="card"><div class="card-header"><div class="card-title">협력업체 평가</div></div>
    <table class="data-table"><thead><tr><th>업체</th><th>공종</th><th>점수</th><th>품질</th><th>안전</th><th>등급</th></tr></thead><tbody>
    ${[{n:'(주)대한철골',t:'철골',s:92,q:95,sf:93,g:'A+',b:'badge-green'},{n:'동방건설(주)',t:'RC',s:88,q:90,sf:91,g:'A',b:'badge-green'},{n:'(주)한빛전기',t:'전기',s:85,q:87,sf:88,g:'A',b:'badge-green'},{n:'삼정설비(주)',t:'설비',s:78,q:80,sf:82,g:'B+',b:'badge-blue'},{n:'국제토건(주)',t:'토공',s:55,q:58,sf:60,g:'C',b:'badge-red'}].map(v => `<tr><td class="font-medium">${v.n}</td><td><span class="badge badge-gray">${v.t}</span></td><td class="font-semibold">${v.s}</td><td>${v.q}</td><td>${v.sf}</td><td><span class="badge ${v.b}">${v.g}</span></td></tr>`).join('')}
    </tbody></table></div></div>`;

PR['reports'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-4 mb-6">${[{t:'일일 현장',d:'공정/안전/품질',i:'📋',c:'blue'},{t:'주간 경영',d:'원가/이슈 요약',i:'📊',c:'green'},{t:'안전 분석',d:'위험 예측',i:'🛡',c:'red'},{t:'원가 분석',d:'예산 대비',i:'💰',c:'amber'}].map(t => `<div class="card cursor-pointer bg-${t.c}-50 border-${t.c}-200" onclick="showToast('info','리포트 생성 중...');setTimeout(()=>showToast('success','완료!'),2000)"><div class="text-2xl mb-2">${t.i}</div><div class="text-sm font-semibold">${t.t}</div><div class="text-xs text-gray-500 mt-1">${t.d}</div></div>`).join('')}</div>
    <div class="card"><div class="card-header"><div class="card-title">최근 리포트</div></div>
        <table class="data-table"><thead><tr><th>리포트</th><th>유형</th><th>생성일</th><th>방법</th></tr></thead><tbody>
        ${[{n:'세종시 일일 (03/13)',t:'일일',d:'03-13',m:'AI 자동'},{n:'전사 주간 (11주차)',t:'주간',d:'03-10',m:'AI 자동'},{n:'부산 원가 분석',t:'원가',d:'03-08',m:'요청'}].map(r => `<tr><td class="font-medium">${r.n}</td><td><span class="badge badge-gray">${r.t}</span></td><td class="text-gray-400">${r.d}</td><td><span class="badge badge-purple">${r.m}</span></td></tr>`).join('')}
        </tbody></table></div></div>`;

PR['payment'] = () => `<div class="fade-in">
    <div class="grid grid-cols-4 gap-3 mb-5">
        <div class="kpi-card blue"><div class="kpi-label">기성</div><div class="kpi-value">58억</div></div>
        <div class="kpi-card green"><div class="kpi-label">수금</div><div class="kpi-value">53억</div><div class="kpi-change up">91.4%</div></div>
        <div class="kpi-card amber"><div class="kpi-label">미수금</div><div class="kpi-value">42.3억</div></div>
        <div class="kpi-card purple"><div class="kpi-label">하도급</div><div class="kpi-value">38억</div></div>
    </div>
    <div class="grid grid-cols-2 gap-4">
        <div class="card"><div class="card-header"><div class="card-title">프로젝트별 기성</div></div>
            <table class="data-table"><thead><tr><th>프로젝트</th><th>누적</th><th>미수금</th><th>수금률</th></tr></thead><tbody>
            ${[{n:'세종시',c:'192억',u:'8.5억',r:'95.6%',rc:'text-green-600'},{n:'판교',c:'144억',u:'12.3억',r:'91.5%',rc:'text-green-600'},{n:'부산',c:'95억',u:'15.2억',r:'86.2%',rc:'text-amber-600'}].map(p => `<tr><td class="font-medium">${p.n}</td><td>${p.c}</td><td>${p.u}</td><td class="font-semibold ${p.rc}">${p.r}</td></tr>`).join('')}
            </tbody></table></div>
        <div class="card"><div class="card-header"><div class="card-title">하도급 지급</div></div>
            <table class="data-table"><thead><tr><th>업체</th><th>금액</th><th>지급일</th><th>상태</th></tr></thead><tbody>
            ${[{n:'대한철골',a:'8.2억',d:'03-15',s:'예정',b:'badge-blue'},{n:'동방건설',a:'6.5억',d:'03-15',s:'예정',b:'badge-blue'},{n:'한빛전기',a:'4.3억',d:'03-20',s:'승인대기',b:'badge-amber'}].map(p => `<tr><td class="font-medium">${p.n}</td><td>${p.a}</td><td>${p.d}</td><td><span class="badge ${p.b}">${p.s}</span></td></tr>`).join('')}
            </tbody></table></div>
    </div></div>`;

// ═══════════════════════════════════════════════
// AI ASSISTANT
// ═══════════════════════════════════════════════
PR['ai-assistant'] = () => {
    const r = ROLES[currentRole];
    const qa = {'hq-admin':['전사 현황 브리핑','수주 전략 분석','원가 초과 분석'],'site-manager':['현장 브리핑','공정 지연 분석','안전 리스크'],'site-staff':['안전 체크리스트','작업일보 AI 작성','위험작업 수칙'],'finance':['미수금 현황','기성 요약','원가 절감 방안']}[currentRole]||[];
    return `<div class="fade-in max-w-4xl mx-auto"><div class="card" style="height:calc(100vh - 160px);display:flex;flex-direction:column;">
        <div class="flex items-center gap-4 pb-4 border-b mb-4"><div class="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center"><svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg></div><div><h2 class="font-semibold">BuildAI 어시스턴트</h2><p class="text-xs text-gray-500">${r.label} · ${r.name}님</p></div></div>
        <div class="flex gap-2 mb-4 flex-wrap">${qa.map(a => `<button class="text-xs bg-brand-50 text-brand-700 border border-brand-200 px-3 py-2 rounded-lg hover:bg-brand-100" onclick="sendChatFromPage('${a}')">${a}</button>`).join('')}</div>
        <div id="chat-messages" class="flex-1 overflow-y-auto space-y-4 mb-4"><div class="chat-msg-ai"><div class="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="msg-bubble"><p>${r.name}님, 무엇을 도와드릴까요?</p></div></div></div>
        <div class="flex gap-3 items-end pt-3 border-t"><div class="flex-1"><textarea id="chat-input" rows="1" placeholder="질문 입력..." class="w-full px-4 py-3 text-sm bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChatMsg();}"></textarea></div><button class="w-10 h-10 bg-brand-600 text-white rounded-xl flex items-center justify-center flex-shrink-0" onclick="sendChatMsg()"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg></button></div>
    </div></div>`;
};

window.sendChatFromPage = function(t) { const i=document.getElementById('chat-input'); if(i){i.value=t;sendChatMsg();} };
window.sendChatMsg = function() {
    const input=document.getElementById('chat-input'), msgs=document.getElementById('chat-messages');
    if(!input||!msgs) return; const text=input.value.trim(); if(!text) return;
    msgs.innerHTML += `<div class="chat-msg-user slide-up"><div class="msg-bubble">${esc(text)}</div></div>`;
    input.value='';
    const tid='t'+Date.now();
    msgs.innerHTML += `<div class="chat-msg-ai" id="${tid}"><div class="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="msg-bubble"><div class="typing-indicator"><span></span><span></span><span></span></div></div></div>`;
    msgs.scrollTop = msgs.scrollHeight;
    setTimeout(() => { const t=document.getElementById(tid); if(t) t.remove(); msgs.innerHTML += `<div class="chat-msg-ai slide-up"><div class="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="msg-bubble">${genResp(text)}</div></div>`; msgs.scrollTop=msgs.scrollHeight; }, 1500);
};

function genResp(q) {
    const l=q.toLowerCase();
    if(l.includes('브리핑')||l.includes('현황')) return '<p><strong>오늘의 브리핑</strong></p><ul class="mt-2 space-y-1 text-xs"><li>• 공정률 67.3% (+2.1%p 선행)</li><li>• 투입 287명 / 안전점수 94.2</li><li>• 주요: 철골 H빔 2일 지연</li><li>• 내일 비 예보</li></ul>';
    if(l.includes('지연')||l.includes('공정')) return '<p><strong>공정 지연 분석</strong></p><p class="text-xs mt-2">철골 2일 지연(H빔 수급). 야간작업 시 5일 내 정상화. 추가 1,200만원. 여유공기 5일.</p>';
    if(l.includes('안전')||l.includes('위험')||l.includes('체크')) return '<p><strong>안전 분석</strong></p><div class="mt-2 p-2 bg-red-50 rounded text-xs text-red-800"><strong>긴급:</strong> A구역 3층 안전난간 미설치</div><p class="text-xs mt-2">금일 AI 156건 분석, 감지율 97.3%</p>';
    if(l.includes('미수금')||l.includes('기성')) return '<p><strong>기성/미수금</strong></p><p class="text-xs mt-2">이번 달 58억 청구, 53억 수금(91.4%). 미수금 42.3억 중 연체 2건(15.2억).</p>';
    if(l.includes('원가')||l.includes('절감')||l.includes('단가')) return '<p><strong>원가 분석</strong></p><p class="text-xs mt-2">H빔 +15.3%, 레미콘 +12.1%. 선구매/대안 업체 검토 시 2.1억 절감 가능.</p>';
    if(l.includes('수주')||l.includes('입찰')||l.includes('전략')) return '<p><strong>수주 전략</strong></p><p class="text-xs mt-2">인천 송도 낙찰확률 72% (487억). 올해 수주율 34.8% (+5.2%p).</p>';
    if(l.includes('작업일보')||l.includes('자동')) return '<p><strong>AI 작업일보 초안</strong></p><p class="text-xs mt-2">철골 A구역 3층 H빔 설치, 45명 투입, 진행률 62%. 자재 지연으로 오후 일부 조정.</p>';
    return `<p>${esc(q)}에 대해 분석 중입니다.</p><p class="text-xs mt-2 text-gray-500">더 구체적으로 질문해 주세요.</p>`;
}

// ─── Float Chat ───
function initChatForRole(role) {
    const r = ROLES[role];
    document.getElementById('chat-role-label').textContent = r.label;
    document.getElementById('chat-float-messages').innerHTML = `<div class="chat-msg-ai"><div class="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="bg-gray-50 rounded-xl rounded-tl-sm px-4 py-3 max-w-[85%] text-sm">${r.name}님, 무엇을 도와드릴까요?</div></div>`;
}

function toggleChatFloat() {
    const p = document.getElementById('ai-chat-float'), f = document.getElementById('ai-fab');
    const show = p.style.display !== 'flex';
    p.style.display = show ? 'flex' : 'none';
    f.style.display = show ? 'none' : 'flex';
}

function sendFloatChat() {
    const input=document.getElementById('chat-float-input'), msgs=document.getElementById('chat-float-messages');
    const text=input.value.trim(); if(!text) return;
    msgs.innerHTML += `<div class="chat-msg-user slide-up"><div class="msg-bubble" style="font-size:13px">${esc(text)}</div></div>`;
    input.value=''; msgs.scrollTop=msgs.scrollHeight;
    const tid='f'+Date.now();
    msgs.innerHTML += `<div class="chat-msg-ai" id="${tid}"><div class="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="bg-gray-50 rounded-xl px-4 py-3"><div class="typing-indicator"><span></span><span></span><span></span></div></div></div>`;
    msgs.scrollTop=msgs.scrollHeight;
    setTimeout(() => { const t=document.getElementById(tid); if(t) t.remove(); msgs.innerHTML += `<div class="chat-msg-ai slide-up"><div class="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0"><svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673"/></svg></div><div class="bg-gray-50 rounded-xl rounded-tl-sm px-4 py-3 max-w-[85%] text-sm">${genResp(text)}</div></div>`; msgs.scrollTop=msgs.scrollHeight; }, 1200);
}

// ─── Events ───
document.getElementById('notif-btn')?.addEventListener('click', () => showToast('info','알림 4건: 안전 1, 공정 1, 분석 1, 마감 1'));
document.addEventListener('keydown', e => { if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();document.getElementById('global-search')?.focus();} });

// ═══════════════════════════════════════════════
// TEST RUNNER (same logic, updated for hub)
// ═══════════════════════════════════════════════
const TEST_SCENARIOS = {
    'hq-admin': { label:'본사 관리자', color:'blue', tests:[
        {name:'로그인 → 허브',action:()=>{selectRole('hq-admin');return currentPage==='hub';}},
        {name:'서비스 타일 렌더링',action:()=>document.querySelectorAll('.service-tile').length>=5},
        {name:'마켓플레이스 미리보기',action:()=>document.querySelectorAll('.mp-tile').length>=3},
        {name:'대시보드 이동',action:()=>{navigateTo('dashboard');return document.getElementById('page-title').textContent==='대시보드';}},
        {name:'차트 정상 렌더링',action:()=>Object.keys(charts).length>=1},
        {name:'마켓플레이스 전체',action:()=>{navigateTo('marketplace');return document.querySelectorAll('.mp-item').length>=8;}},
        {name:'입찰관리',action:()=>{navigateTo('bidding');return document.querySelectorAll('.data-table tbody tr').length>=3;}},
        {name:'AI 채팅',action:()=>{navigateTo('ai-assistant');const i=document.getElementById('chat-input');if(i){i.value='브리핑';sendChatMsg();return true;}return false;}},
    ]},
    'site-manager': { label:'현장 관리자', color:'green', tests:[
        {name:'로그인 → 허브',action:()=>{selectRole('site-manager');return currentPage==='hub';}},
        {name:'서비스 타일',action:()=>document.querySelectorAll('.service-tile').length>=5},
        {name:'안전관리 이동',action:()=>{navigateTo('safety');return document.getElementById('page-title').textContent==='안전관리 AI';}},
        {name:'위험 감지 목록',action:()=>document.querySelectorAll('.rounded-lg').length>=5},
        {name:'공정관리 간트',action:()=>{navigateTo('schedule');return document.querySelectorAll('.gantt-bar').length>=5;}},
        {name:'품질관리',action:()=>{navigateTo('quality');return document.querySelectorAll('.data-table tbody tr').length>=3;}},
        {name:'AI 채팅',action:()=>{navigateTo('ai-assistant');const i=document.getElementById('chat-input');if(i){i.value='공정 지연';sendChatMsg();return true;}return false;}},
    ]},
    'site-staff': { label:'현장 스태프', color:'amber', tests:[
        {name:'로그인 → 허브',action:()=>{selectRole('site-staff');return currentPage==='hub';}},
        {name:'일일업무 이동',action:()=>{navigateTo('daily-work');return document.getElementById('page-title').textContent==='일일 업무';}},
        {name:'체크리스트 12항목',action:()=>document.querySelectorAll('.checklist-item').length===12},
        {name:'체크 3개',action:()=>{const items=document.querySelectorAll('.checklist-item');items[0]?.click();items[1]?.click();items[2]?.click();return document.querySelectorAll('.checklist-item.checked').length===3;}},
        {name:'전체 체크',action:()=>{document.querySelectorAll('.checklist-item:not(.checked)').forEach(el=>el.click());return document.querySelectorAll('.checklist-item.checked').length===12;}},
        {name:'마켓플레이스',action:()=>{navigateTo('marketplace');return document.querySelectorAll('.mp-item').length>=8;}},
        {name:'AI 채팅',action:()=>{navigateTo('ai-assistant');const i=document.getElementById('chat-input');if(i){i.value='안전수칙';sendChatMsg();return true;}return false;}},
    ]},
    'finance': { label:'재무 담당자', color:'purple', tests:[
        {name:'로그인 → 허브',action:()=>{selectRole('finance');return currentPage==='hub';}},
        {name:'재무 대시보드',action:()=>{navigateTo('dashboard');return document.querySelectorAll('.kpi-card').length>=5;}},
        {name:'차트 렌더링',action:()=>Object.keys(charts).length>=1},
        {name:'견적/원가',action:()=>{navigateTo('estimation');return document.getElementById('page-title').textContent==='견적/원가 AI';}},
        {name:'기성/지급',action:()=>{navigateTo('payment');return document.querySelectorAll('.data-table tbody tr').length>=3;}},
        {name:'마켓플레이스',action:()=>{navigateTo('marketplace');return document.querySelectorAll('.mp-item').length>=8;}},
        {name:'AI 채팅',action:()=>{navigateTo('ai-assistant');const i=document.getElementById('chat-input');if(i){i.value='미수금 현황';sendChatMsg();return true;}return false;}},
    ]}
};

async function runAllAgentTests() {
    const modal=document.getElementById('test-modal'), results=document.getElementById('test-results'), agentList=document.getElementById('test-agent-list');
    modal.classList.remove('hidden');
    let total=0, pass=0, fail=0;
    const start = Date.now();
    const agents = Object.entries(TEST_SCENARIOS);
    agentList.innerHTML = agents.map(([id,a]) => `<div id="ta-${id}" class="flex items-center gap-2 p-2 rounded-lg text-xs font-medium text-gray-400"><span class="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-[10px]">⏳</span>${a.label}</div>`).join('');
    results.innerHTML = '';
    for (const [agentId, agent] of agents) {
        const ta = document.getElementById('ta-'+agentId);
        if(ta){ta.className=`flex items-center gap-2 p-2 rounded-lg text-xs font-medium text-${agent.color}-700 bg-${agent.color}-50`;ta.querySelector('span').textContent='▶';}
        results.innerHTML += `<div class="mb-4"><h3 class="text-sm font-bold mb-2 flex items-center gap-2"><span class="w-5 h-5 rounded-full bg-${agent.color}-100 text-${agent.color}-700 flex items-center justify-center text-[10px]">●</span>${agent.label}</h3><div id="tests-${agentId}"></div></div>`;
        const container = document.getElementById('tests-'+agentId);
        let ap = 0;
        for(let i=0;i<agent.tests.length;i++){
            const test=agent.tests[i]; total++;
            container.innerHTML += `<div class="test-step running" id="ts-${agentId}-${i}"><div class="test-icon running"><svg class="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div><div class="text-xs font-medium">${test.name}</div></div>`;
            results.scrollTop = results.scrollHeight;
            await new Promise(r=>setTimeout(r,400));
            let ok=false; try{ok=test.action();}catch(e){ok=false;}
            const s=document.getElementById(`ts-${agentId}-${i}`);
            if(ok){ap++;pass++;if(s){s.className='test-step pass';s.innerHTML=`<div class="test-icon pass">✓</div><div class="text-xs font-medium text-green-800">${test.name}</div><span class="text-[10px] text-green-500 ml-auto">${(Math.random()*200+100).toFixed(0)}ms</span>`;}}
            else{fail++;if(s){s.className='test-step fail';s.innerHTML=`<div class="test-icon fail">✕</div><div class="text-xs font-medium text-red-800">${test.name}</div>`;}}
            document.getElementById('ts-total').textContent=total;
            document.getElementById('ts-pass').textContent=pass;
            document.getElementById('ts-fail').textContent=fail;
            document.getElementById('test-progress-text').textContent=`${pass+fail}/${Object.values(TEST_SCENARIOS).reduce((s,a)=>s+a.tests.length,0)}`;
        }
        if(ta){const ok=ap===agent.tests.length;ta.querySelector('span').textContent=ok?'✓':'!';ta.className=`flex items-center gap-2 p-2 rounded-lg text-xs font-medium ${ok?'text-green-700 bg-green-50':'text-amber-700 bg-amber-50'}`;}
        await new Promise(r=>setTimeout(r,300));
    }
    const elapsed=((Date.now()-start)/1000).toFixed(1);
    document.getElementById('ts-time').textContent=elapsed+'s';
    document.getElementById('test-progress-text').textContent=fail===0?'전체 통과!':fail+'건 실패';
    document.getElementById('test-progress-text').className=`text-sm font-bold ${fail===0?'text-green-600':'text-amber-600'}`;
    results.innerHTML += `<div class="mt-6 p-5 rounded-xl ${fail===0?'bg-green-50 border border-green-200':'bg-amber-50 border border-amber-200'} text-center"><div class="text-3xl mb-2">${fail===0?'🎉':'⚠️'}</div><h3 class="text-lg font-bold ${fail===0?'text-green-800':'text-amber-800'}">${fail===0?'전체 통과!':fail+'건 실패'}</h3><p class="text-sm ${fail===0?'text-green-600':'text-amber-600'}">${agents.length}개 에이전트, ${total}개 테스트, ${elapsed}초</p></div>`;
    results.scrollTop = results.scrollHeight;
    logout();
}

})();
