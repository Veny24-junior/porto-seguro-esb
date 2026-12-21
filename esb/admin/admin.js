// Porto Seguro ESB — Painel de Administração (/esb/admin)

const STORAGE_KEY = 'porto_seguro_esb_v2';

const ADMIN_ACCOUNTS = [
  { username: 'admin', password: 'admin123', name: 'Direção / Administração ESB' },
  { username: 'psicologo', password: 'esb2026', name: 'Psicólogo Escolar ESB' }
];

const INITIAL_CASES = [
  {
    code: 'ESB-4821',
    pin: '1234',
    cycle: '2.º Ciclo (10.ª - 12.ª classe)',
    topic: 'Bullying e Pressão Social',
    risk: 'Alto',
    status: 'Aberto',
    createdAt: 'Hoje, 09:15',
    unreadForStudent: 1,
    unreadForPsych: 0,
    messages: [
      {
        sender: 'student',
        text: 'Olá. Tenho sofrido muitas provocações no intervalo e alguns colegas chamam-me de "Matreco" por causa da minha timidez. Já não quero ir às aulas.',
        time: '09:15'
      },
      {
        sender: 'psych',
        text: 'Olá! Obrigado por confiares neste espaço. O que estás a passar não é culpa tua e ninguém merece ser tratado assim. Queres contar-me se isso acontece numa turma específica, sem precisares de dar o teu nome?',
        time: '09:24'
      }
    ]
  },
  {
    code: 'ESB-9034',
    pin: '5678',
    cycle: '1.º Ciclo (7.ª - 9.ª classe)',
    topic: 'Crise ou Ideação Suicida',
    risk: 'Crítico',
    status: 'Aberto',
    createdAt: 'Hoje, 11:40',
    unreadForStudent: 0,
    unreadForPsych: 1,
    messages: [
      {
        sender: 'student',
        text: 'Sinto que ninguém me entende em casa nem na escola. Às vezes penso em desaparecer ou magoar-me para acabar com esta dor.',
        time: '11:40'
      }
    ]
  },
  {
    code: 'ESB-2190',
    pin: '4321',
    cycle: '2.º Ciclo (10.ª - 12.ª classe)',
    topic: 'Ansiedade e Stress Escolar',
    risk: 'Moderado',
    status: 'Resolvido',
    createdAt: 'Ontem, 15:10',
    unreadForStudent: 0,
    unreadForPsych: 0,
    messages: [
      {
        sender: 'student',
        text: 'Estou com muito medo de reprovar na 12.ª classe, não consigo dormir bem antes dos testes.',
        time: 'Ontem, 15:10'
      },
      {
        sender: 'psych',
        text: 'É normal sentir pressão na 12.ª classe. Experimenta a técnica de respiração 4-4-4 na aba de Recursos e vamos organizar um plano de estudo leve para reduzires essa ansiedade.',
        time: 'Ontem, 15:30'
      },
      {
        sender: 'student',
        text: 'Obrigado, já me sinto bem mais calmo(a) depois de conversar.',
        time: 'Ontem, 16:05'
      }
    ]
  }
];

const INITIAL_REPORTS = [
  {
    protocol: 'DEN-3041',
    ownerCode: 'ESB-4821',
    category: 'Bullying / Intimidação',
    urgency: 'Alto',
    location: 'Pátio junto ao Bloco B',
    description: 'Um grupo de alunos do período da tarde tem esperado colegas mais novos no intervalo para intimidar, tirar o lanche e insultar.',
    status: 'Em Análise',
    adminResponse: 'Obrigado pelo relato anónimo. A equipa de orientação escolar já solicitou maior vigilância discreta nos intervalos junto ao Bloco B.',
    createdAt: 'Hoje, 08:30'
  },
  {
    protocol: 'DEN-7192',
    ownerCode: 'ESB-9034',
    category: 'Álcool ou Substâncias',
    urgency: 'Crítico',
    location: 'Atrás do muro dos fundos da escola',
    description: 'Foram vistos alunos mais velhos a consumir bebidas alcoólicas e a pressionar colegas da 9.ª classe a experimentar antes da entrada das aulas.',
    status: 'Recebida',
    adminResponse: '',
    createdAt: 'Hoje, 10:12'
  },
  {
    protocol: 'DEN-5508',
    ownerCode: 'ESB-2190',
    category: 'Discriminação / Estigma',
    urgency: 'Moderado',
    location: 'Sala 14',
    description: 'Colegas têm feito troça de um estudante que faltou para ir ao psicólogo, causando grande constrangimento em sala.',
    status: 'Resolvida',
    adminResponse: 'Foi realizada uma palestra geral de sensibilização sobre saúde mental e respeito mútuo com a turma, sem expor nenhum aluno.',
    createdAt: 'Ontem, 14:20'
  }
];

let appState = {
  adminSession: null, // { username, name }
  adminTab: 'reports',
  selectedPsychCode: 'ESB-9034',
  selectedReportProtocol: 'DEN-7192',
  cases: JSON.parse(JSON.stringify(INITIAL_CASES)),
  reports: JSON.parse(JSON.stringify(INITIAL_REPORTS)),
  checkins: []
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.cases) && Array.isArray(parsed.reports)) {
        appState = { ...appState, ...parsed };
      }
    }
  } catch (e) {
    // Ignorar erros de armazenamento local
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    // Ignorar erros de armazenamento local
  }
}

function getCurrentTime() {
  return new Date().toTimeString().slice(0, 5);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getRiskBadgeClass(risk) {
  switch (risk) {
    case 'Crítico': return 'bg-rose-100 text-rose-800';
    case 'Alto': return 'bg-amber-100 text-amber-800';
    case 'Moderado': return 'bg-sky-100 text-sky-800';
    default: return 'bg-emerald-100 text-emerald-800';
  }
}

function getReportStatusBadgeClass(status) {
  switch (status) {
    case 'Recebida': return 'bg-slate-200 text-slate-800';
    case 'Em Análise': return 'bg-amber-100 text-amber-800';
    case 'Ação Tomada': return 'bg-indigo-100 text-indigo-800';
    case 'Resolvida': return 'bg-emerald-100 text-emerald-800';
    default: return 'bg-slate-100 text-slate-700';
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const colors = {
    info: 'bg-slate-900 text-white',
    success: 'bg-teal-700 text-white',
    warning: 'bg-amber-600 text-white',
    danger: 'bg-rose-700 text-white'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

let chartTopicsInstance = null;
let chartReportStatusInstance = null;
let chartRiskInstance = null;

function renderAll() {
  const loggedIn = Boolean(appState.adminSession);
  document.getElementById('adminLoginScreen').classList.toggle('hidden', loggedIn);
  document.getElementById('adminShell').classList.toggle('hidden', !loggedIn);

  if (loggedIn) {
    document.getElementById('adminHeaderSubtitle').textContent = `${appState.adminSession.name} • Monitorização & Triagem (/esb/admin)`;
    renderAdminDashboard();
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

function renderAdminDashboard() {
  const totalCases = appState.cases.length;
  const criticalCases = appState.cases.filter(c => c.risk === 'Crítico' && c.status !== 'Resolvido').length
    + appState.reports.filter(r => r.urgency === 'Crítico' && r.status !== 'Resolvida').length;
  const openReports = appState.reports.filter(r => r.status !== 'Resolvida').length;
  const resolvedTotal = appState.cases.filter(c => c.status === 'Resolvido').length
    + appState.reports.filter(r => r.status === 'Resolvida').length;

  document.getElementById('kpiTotalCases').textContent = totalCases;
  document.getElementById('kpiCriticalCases').textContent = criticalCases;
  document.getElementById('kpiOpenReports').textContent = openReports;
  document.getElementById('kpiResolvedTotal').textContent = resolvedTotal;

  const repBadge = document.getElementById('adminReportsBadge');
  repBadge.textContent = openReports;
  repBadge.classList.toggle('hidden', openReports === 0);

  const unreadChatCount = appState.cases.filter(c => c.unreadForPsych > 0).length;
  const chatBadge = document.getElementById('adminChatBadge');
  chatBadge.textContent = unreadChatCount;
  chatBadge.classList.toggle('hidden', unreadChatCount === 0);

  document.querySelectorAll('.ptab-btn').forEach(btn => {
    const active = btn.dataset.ptab === appState.adminTab;
    btn.className = active
      ? 'ptab-btn px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white flex items-center gap-2'
      : 'ptab-btn px-3.5 py-2 rounded-lg text-sm font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 flex items-center gap-2';
  });

  document.getElementById('ptab-reports').classList.toggle('hidden', appState.adminTab !== 'reports');
  document.getElementById('ptab-inbox').classList.toggle('hidden', appState.adminTab !== 'inbox');
  document.getElementById('ptab-analytics').classList.toggle('hidden', appState.adminTab !== 'analytics');

  renderAdminReports();
  renderAdminInbox();

  if (appState.adminTab === 'analytics') {
    renderAnalyticsCharts();
  }
}

function renderAdminReports() {
  const query = document.getElementById('searchReportInput').value.trim().toLowerCase();
  const statusFilter = document.getElementById('filterReportStatus').value;
  const urgencyFilter = document.getElementById('filterReportUrgency').value;
  const urgencyOrder = { 'Crítico': 0, 'Alto': 1, 'Moderado': 2, 'Baixo': 3 };

  const filtered = appState.reports
    .filter(r => statusFilter === 'all' || r.status === statusFilter)
    .filter(r => urgencyFilter === 'all' || r.urgency === urgencyFilter)
    .filter(r => !query || r.protocol.toLowerCase().includes(query) || r.category.toLowerCase().includes(query) || r.description.toLowerCase().includes(query))
    .sort((a, b) => {
      if (a.status === 'Resolvida' && b.status !== 'Resolvida') return 1;
      if (a.status !== 'Resolvida' && b.status === 'Resolvida') return -1;
      return (urgencyOrder[a.urgency] ?? 9) - (urgencyOrder[b.urgency] ?? 9);
    });

  const tbody = document.getElementById('adminReportsTableBody');
  tbody.innerHTML = filtered.length === 0
    ? '<tr><td colspan="5" class="px-4 py-10 text-center text-slate-400">Nenhuma denúncia encontrada com os filtros atuais.</td></tr>'
    : filtered.map(r => {
        const selected = r.protocol === appState.selectedReportProtocol;
        return `
          <tr data-protocol="${escapeHtml(r.protocol)}" class="admin-report-row cursor-pointer transition ${selected ? 'bg-teal-50/70' : 'hover:bg-slate-50'}">
            <td class="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">${escapeHtml(r.protocol)}</td>
            <td class="px-4 py-3 text-slate-700">${escapeHtml(r.category)}</td>
            <td class="px-4 py-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${getRiskBadgeClass(r.urgency)}">${escapeHtml(r.urgency)}</span></td>
            <td class="px-4 py-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${getReportStatusBadgeClass(r.status)}">${escapeHtml(r.status)}</span></td>
            <td class="px-4 py-3 text-right text-slate-400 whitespace-nowrap">${escapeHtml(r.createdAt)}</td>
          </tr>
        `;
      }).join('');

  const detail = appState.reports.find(r => r.protocol === appState.selectedReportProtocol);
  if (detail) {
    document.getElementById('adminNoReportSelected').classList.add('hidden');
    document.getElementById('adminReportDetail').classList.remove('hidden');
    document.getElementById('detailReportProtocol').textContent = detail.protocol;
    const badge = document.getElementById('detailReportUrgencyBadge');
    badge.textContent = detail.urgency;
    badge.className = `px-2 py-0.5 rounded-full text-[10px] font-bold ${getRiskBadgeClass(detail.urgency)}`;
    document.getElementById('detailReportCategory').textContent = detail.category;
    document.getElementById('detailReportDate').textContent = detail.createdAt;
    document.getElementById('detailReportLocation').textContent = detail.location || 'Não especificado';
    document.getElementById('detailReportDesc').textContent = detail.description;
    document.getElementById('adminReportStatusSelect').value = detail.status;
    document.getElementById('adminReportResponseInput').value = detail.adminResponse || '';
  } else {
    document.getElementById('adminNoReportSelected').classList.remove('hidden');
    document.getElementById('adminReportDetail').classList.add('hidden');
  }
}

function renderAdminInbox() {
  const riskFilter = document.getElementById('filterRisk').value;
  const query = document.getElementById('searchCaseInput').value.trim().toLowerCase();
  const riskOrder = { 'Crítico': 0, 'Alto': 1, 'Moderado': 2, 'Baixo': 3 };

  const filtered = appState.cases
    .filter(c => riskFilter === 'all' || c.risk === riskFilter)
    .filter(c => !query || c.code.toLowerCase().includes(query) || c.topic.toLowerCase().includes(query))
    .sort((a, b) => {
      if (a.status === 'Resolvido' && b.status !== 'Resolvido') return 1;
      if (a.status !== 'Resolvido' && b.status === 'Resolvido') return -1;
      return (riskOrder[a.risk] ?? 9) - (riskOrder[b.risk] ?? 9);
    });

  const listEl = document.getElementById('psychCaseList');
  listEl.innerHTML = filtered.length === 0
    ? '<p class="p-6 text-center text-xs text-slate-400">Nenhum caso encontrado com estes filtros.</p>'
    : filtered.map(c => {
        const isSelected = c.code === appState.selectedPsychCode;
        const lastMsg = c.messages[c.messages.length - 1];
        return `
          <button type="button" data-case-code="${escapeHtml(c.code)}" class="psych-case-item w-full text-left p-3.5 hover:bg-slate-50 transition ${isSelected ? 'bg-teal-50/70 border-l-4 border-teal-600' : ''}">
            <div class="flex items-center justify-between gap-2 mb-1">
              <div class="flex items-center gap-2">
                <span class="font-mono font-bold text-xs text-slate-900">${escapeHtml(c.code)}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${getRiskBadgeClass(c.risk)}">${escapeHtml(c.risk)}</span>
              </div>
              <span class="text-[10px] font-medium ${c.status === 'Resolvido' ? 'text-emerald-700' : 'text-slate-400'}">${escapeHtml(c.status)}</span>
            </div>
            <p class="text-xs font-semibold text-slate-700 truncate">${escapeHtml(c.topic)}</p>
            <p class="text-xs text-slate-500 truncate mt-0.5">${lastMsg ? escapeHtml(lastMsg.text) : ''}</p>
          </button>
        `;
      }).join('');

  const selected = appState.cases.find(c => c.code === appState.selectedPsychCode);
  if (selected) {
    document.getElementById('psychNoCaseSelected').classList.add('hidden');
    document.getElementById('psychActiveCasePanel').classList.remove('hidden');
    document.getElementById('psychCaseCode').textContent = selected.code;
    const badge = document.getElementById('psychCaseRiskBadge');
    badge.textContent = selected.risk;
    badge.className = `px-2 py-0.5 rounded-full text-[11px] font-bold ${getRiskBadgeClass(selected.risk)}`;
    document.getElementById('psychCaseTopic').textContent = selected.topic;
    document.getElementById('psychCaseCycle').textContent = selected.cycle;
    document.getElementById('psychRiskOverride').value = selected.risk;
    document.getElementById('btnToggleResolve').textContent = selected.status === 'Resolvido' ? 'Reabrir Caso' : 'Marcar Resolvido';

    const feed = document.getElementById('psychChatMessages');
    feed.innerHTML = selected.messages.map(m => {
      const isPsych = m.sender === 'psych';
      return `
        <div class="flex ${isPsych ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${isPsych ? 'bg-slate-900 text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'}">
            <p class="leading-relaxed whitespace-pre-wrap">${escapeHtml(m.text)}</p>
            <p class="text-[10px] mt-1 ${isPsych ? 'text-slate-300 text-right' : 'text-slate-400'}">${escapeHtml(m.time)}</p>
          </div>
        </div>
      `;
    }).join('');
    feed.scrollTop = feed.scrollHeight;
  } else {
    document.getElementById('psychNoCaseSelected').classList.remove('hidden');
    document.getElementById('psychActiveCasePanel').classList.add('hidden');
  }
}

function renderAnalyticsCharts() {
  const topicCounts = {};
  const statusCounts = { 'Recebida': 0, 'Em Análise': 0, 'Ação Tomada': 0, 'Resolvida': 0 };
  const riskCounts = { 'Crítico': 0, 'Alto': 0, 'Moderado': 0, 'Baixo': 0 };

  appState.cases.forEach(c => {
    topicCounts[c.topic] = (topicCounts[c.topic] || 0) + 1;
    if (riskCounts[c.risk] !== undefined) riskCounts[c.risk]++;
  });

  appState.reports.forEach(r => {
    if (statusCounts[r.status] !== undefined) statusCounts[r.status]++;
    if (riskCounts[r.urgency] !== undefined) riskCounts[r.urgency]++;
  });

  const ctxTopics = document.getElementById('chartTopics').getContext('2d');
  if (chartTopicsInstance) chartTopicsInstance.destroy();
  chartTopicsInstance = new Chart(ctxTopics, {
    type: 'bar',
    data: {
      labels: Object.keys(topicCounts),
      datasets: [{
        label: 'N.º de Casos',
        data: Object.values(topicCounts),
        backgroundColor: '#0d9488',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  const ctxStatus = document.getElementById('chartReportStatus').getContext('2d');
  if (chartReportStatusInstance) chartReportStatusInstance.destroy();
  chartReportStatusInstance = new Chart(ctxStatus, {
    type: 'bar',
    data: {
      labels: Object.keys(statusCounts),
      datasets: [{
        label: 'Denúncias',
        data: Object.values(statusCounts),
        backgroundColor: ['#64748b', '#f59e0b', '#4f46e5', '#10b981'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  const ctxRisk = document.getElementById('chartRisk').getContext('2d');
  if (chartRiskInstance) chartRiskInstance.destroy();
  chartRiskInstance = new Chart(ctxRisk, {
    type: 'doughnut',
    data: {
      labels: Object.keys(riskCounts),
      datasets: [{
        data: Object.values(riskCounts),
        backgroundColor: ['#e11d48', '#f59e0b', '#0284c7', '#10b981']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function exportAggregatedCsv() {
  const rows = [['Tipo', 'Referência', 'Categoria / Tema', 'Risco / Urgência', 'Estado', 'Data']];
  appState.reports.forEach(r => rows.push(['Denúncia', r.protocol, r.category, r.urgency, r.status, r.createdAt]));
  appState.cases.forEach(c => rows.push(['Chat Anónimo', c.code, c.topic, c.risk, c.status, c.createdAt]));

  const csvContent = rows
    .map(row => row.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `relatorio_anonimo_esb_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Relatório CSV anónimo exportado com sucesso.', 'success');
}

// ==================== EVENTOS ====================
document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('loginAdminUser').value.trim().toLowerCase();
  const pass = document.getElementById('loginAdminPass').value;
  const account = ADMIN_ACCOUNTS.find(a => a.username === user && a.password === pass);
  if (!account) {
    showToast('Credenciais de administração incorretas.', 'danger');
    return;
  }
  appState.adminSession = { username: account.username, name: account.name };
  appState.adminTab = 'reports';
  saveState();
  renderAll();
  showToast(`Sessão iniciada como ${account.name}.`, 'success');
});

document.querySelectorAll('.demo-admin-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('loginAdminUser').value = btn.dataset.demoAdmin;
    document.getElementById('loginAdminPass').value = btn.dataset.demoPass;
    document.getElementById('adminLoginForm').dispatchEvent(new Event('submit'));
  });
});

document.getElementById('btnAdminLogout').addEventListener('click', () => {
  appState.adminSession = null;
  document.getElementById('loginAdminPass').value = '';
  saveState();
  renderAll();
  showToast('Sessão de administração terminada.', 'info');
});

document.querySelectorAll('.ptab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    appState.adminTab = btn.dataset.ptab;
    saveState();
    renderAll();
  });
});

document.getElementById('btnExportCsv').addEventListener('click', exportAggregatedCsv);

document.getElementById('searchReportInput').addEventListener('input', renderAdminReports);
document.getElementById('filterReportStatus').addEventListener('change', renderAdminReports);
document.getElementById('filterReportUrgency').addEventListener('change', renderAdminReports);

document.getElementById('adminReportsTableBody').addEventListener('click', (e) => {
  const row = e.target.closest('.admin-report-row');
  if (!row) return;
  appState.selectedReportProtocol = row.dataset.protocol;
  saveState();
  renderAdminReports();
});

document.getElementById('adminUpdateReportForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const report = appState.reports.find(r => r.protocol === appState.selectedReportProtocol);
  if (!report) return;
  report.status = document.getElementById('adminReportStatusSelect').value;
  report.adminResponse = document.getElementById('adminReportResponseInput').value.trim();
  saveState();
  renderAll();
  showToast(`Denúncia ${report.protocol} atualizada para "${report.status}".`, 'success');
});

document.getElementById('btnDeleteReport').addEventListener('click', () => {
  const prot = appState.selectedReportProtocol;
  if (!prot) return;
  appState.reports = appState.reports.filter(r => r.protocol !== prot);
  appState.selectedReportProtocol = appState.reports[0]?.protocol || null;
  saveState();
  renderAll();
  showToast(`Registo ${prot} removido.`, 'info');
});

document.getElementById('filterRisk').addEventListener('change', renderAdminInbox);
document.getElementById('searchCaseInput').addEventListener('input', renderAdminInbox);

document.getElementById('psychCaseList').addEventListener('click', (e) => {
  const btn = e.target.closest('.psych-case-item');
  if (!btn) return;
  appState.selectedPsychCode = btn.dataset.caseCode;
  const c = appState.cases.find(x => x.code === appState.selectedPsychCode);
  if (c) c.unreadForPsych = 0;
  saveState();
  renderAll();
});

document.getElementById('psychRiskOverride').addEventListener('change', (e) => {
  const c = appState.cases.find(x => x.code === appState.selectedPsychCode);
  if (!c) return;
  c.risk = e.target.value;
  saveState();
  renderAll();
  showToast(`Nível de risco de ${c.code} atualizado para ${c.risk}.`, 'info');
});

document.getElementById('btnToggleResolve').addEventListener('click', () => {
  const c = appState.cases.find(x => x.code === appState.selectedPsychCode);
  if (!c) return;
  c.status = c.status === 'Resolvido' ? 'Aberto' : 'Resolvido';
  saveState();
  renderAll();
  showToast(`Caso ${c.code} marcado como ${c.status}.`, 'success');
});

document.getElementById('psychReplyForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('psychReplyInput');
  const text = input.value.trim();
  if (!text) return;
  const c = appState.cases.find(x => x.code === appState.selectedPsychCode);
  if (!c) return;

  c.messages.push({ sender: 'psych', text, time: getCurrentTime() });
  c.unreadForStudent++;
  input.value = '';
  saveState();
  renderAll();
  showToast(`Resposta enviada para ${c.code}.`, 'success');
});

loadState();
renderAll();
