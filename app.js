// Porto Seguro ESB — Portal do Aluno (Ecrã Principal)

const STORAGE_KEY = 'porto_seguro_esb_v2';

// Redirecionamento silencioso se alguém usar o hash #/esb/admin na tela principal
if (window.location.hash === '#/esb/admin' || window.location.hash === '#esb/admin') {
  window.location.replace('esb/admin/index.html');
}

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
  studentSession: null, // { code: string }
  studentTab: 'home',
  lowData: false,
  selectedPsychCode: 'ESB-9034',
  selectedReportProtocol: 'DEN-7192',
  cases: JSON.parse(JSON.stringify(INITIAL_CASES)),
  reports: JSON.parse(JSON.stringify(INITIAL_REPORTS)),
  checkins: [
    { id: 1, mood: 3, emoji: '😐', label: 'Normal', note: 'Dia tranquilo na escola.', date: 'Ontem, 18:00' }
  ]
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

// ==================== UTILITÁRIOS ====================
const CRISIS_KEYWORDS = ['suicidio', 'suicídio', 'matar', 'morrer', 'desaparecer', 'magoar-me', 'cortar-me', 'sem saída', 'acabar com tudo'];
const HIGH_KEYWORDS = ['bullying', 'matreco', 'droga', 'álcool', 'bebida', 'violência', 'espancado', 'abuso', 'ameaça', 'assédio'];

function analyzeRisk(text, topic) {
  const lower = (text || '').toLowerCase();
  if (topic === 'Crise ou Ideação Suicida' || CRISIS_KEYWORDS.some(k => lower.includes(k))) {
    return 'Crítico';
  }
  if (topic === 'Bullying e Pressão Social' || topic === 'Álcool ou Substâncias' || HIGH_KEYWORDS.some(k => lower.includes(k))) {
    return 'Alto';
  }
  return 'Moderado';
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

// ==================== RENDERIZAÇÃO ====================
function renderAll() {
  document.body.classList.toggle('low-data', appState.lowData);

  const lowDataHtml = appState.lowData
    ? '<i data-lucide="zap-off" class="w-3.5 h-3.5 text-amber-600"></i><span class="hidden sm:inline">Baixo Consumo</span>'
    : '<i data-lucide="wifi" class="w-3.5 h-3.5 text-teal-600"></i><span class="hidden sm:inline">Dados Normais</span>';

  document.getElementById('btnLowData').innerHTML = lowDataHtml;
  document.getElementById('loginLowDataBtn').innerHTML = lowDataHtml;

  const isLoggedIn = Boolean(appState.studentSession && appState.studentSession.code);
  document.getElementById('loginScreen').classList.toggle('hidden', isLoggedIn);
  document.getElementById('appShell').classList.toggle('hidden', !isLoggedIn);

  if (isLoggedIn) {
    document.getElementById('headerSubtitle').textContent = `Escola Secundária de Boane • Código ${appState.studentSession.code}`;
    renderStudentView();
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

function renderStudentView() {
  document.querySelectorAll('.stab-btn').forEach(btn => {
    const active = btn.dataset.stab === appState.studentTab;
    btn.className = active
      ? 'stab-btn px-3.5 py-2 rounded-lg text-sm font-medium bg-teal-600 text-white flex items-center gap-2'
      : 'stab-btn px-3.5 py-2 rounded-lg text-sm font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 flex items-center gap-2';
  });

  document.querySelectorAll('.stab-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `stab-${appState.studentTab}`);
  });

  const activeCase = appState.cases.find(c => c.code === appState.studentSession.code);
  const unreadBadge = document.getElementById('studentUnreadBadge');

  if (activeCase) {
    document.getElementById('displayAnonCode').textContent = activeCase.code;
    document.getElementById('displayAnonPin').textContent = activeCase.pin;
    document.getElementById('displaySessionCycle').textContent = activeCase.cycle;

    if (activeCase.unreadForStudent > 0) {
      unreadBadge.textContent = activeCase.unreadForStudent;
      unreadBadge.classList.remove('hidden');
    } else {
      unreadBadge.classList.add('hidden');
    }

    document.getElementById('chatHeaderCode').textContent = activeCase.code;
    document.getElementById('chatHeaderTopic').textContent = activeCase.topic;
    document.getElementById('studentCrisisBanner').classList.toggle('hidden', activeCase.risk !== 'Crítico');

    const feed = document.getElementById('studentChatMessages');
    feed.innerHTML = activeCase.messages.map(m => {
      const isMe = m.sender === 'student';
      return `
        <div class="flex ${isMe ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${isMe ? 'bg-teal-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'}">
            <p class="leading-relaxed whitespace-pre-wrap">${escapeHtml(m.text)}</p>
            <p class="text-[10px] mt-1 ${isMe ? 'text-teal-100 text-right' : 'text-slate-400'}">${escapeHtml(m.time)}</p>
          </div>
        </div>
      `;
    }).join('');
    feed.scrollTop = feed.scrollHeight;
  }

  const myReports = appState.reports.filter(r => r.ownerCode === appState.studentSession.code);
  document.getElementById('studentReportsCount').textContent = `${myReports.length} registo(s)`;
  const reportsListEl = document.getElementById('studentReportsList');
  reportsListEl.innerHTML = myReports.length === 0
    ? '<div class="p-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">Ainda não submeteste nenhuma denúncia anónima.</div>'
    : myReports.map(r => `
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-xs text-slate-900">${escapeHtml(r.protocol)}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${getRiskBadgeClass(r.urgency)}">${escapeHtml(r.urgency)}</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${getReportStatusBadgeClass(r.status)}">${escapeHtml(r.status)}</span>
        </div>
        <p class="text-xs font-semibold text-slate-800">${escapeHtml(r.category)} ${r.location ? `• ${escapeHtml(r.location)}` : ''}</p>
        <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(r.description)}</p>
        ${r.adminResponse ? `
          <div class="mt-2 p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900">
            <p class="font-bold text-[11px] uppercase tracking-wider text-teal-700 mb-0.5">Resposta da Administração / Psicólogo:</p>
            <p>${escapeHtml(r.adminResponse)}</p>
          </div>
        ` : `<p class="text-[11px] text-slate-400 italic">Aguardando análise da equipa responsável.</p>`}
      </div>
    `).join('');

  document.getElementById('checkinCountBadge').textContent = `${appState.checkins.length} registo(s)`;
  const listEl = document.getElementById('checkinHistoryList');
  listEl.innerHTML = appState.checkins.map(item => `
    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
      <span class="text-2xl">${item.emoji}</span>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-semibold text-slate-900">${escapeHtml(item.label)}</span>
          <span class="text-[11px] text-slate-400">${escapeHtml(item.date)}</span>
        </div>
        ${item.note ? `<p class="text-xs text-slate-600 mt-1">${escapeHtml(item.note)}</p>` : ''}
      </div>
    </div>
  `).join('');
}

// ==================== EVENTOS ====================
document.getElementById('studentLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const code = document.getElementById('loginStudentCode').value.trim().toUpperCase();
  const pin = document.getElementById('loginStudentPin').value.trim();
  const found = appState.cases.find(c => c.code === code && c.pin === pin);
  if (!found) {
    showToast('Código anónimo ou PIN inválidos. Tenta novamente.', 'danger');
    return;
  }
  appState.studentSession = { code: found.code };
  appState.studentTab = 'home';
  saveState();
  renderAll();
  showToast(`Bem-vindo(a)! Sessão ${found.code} iniciada em sigilo.`, 'success');
});

document.querySelectorAll('.demo-student-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('loginStudentCode').value = btn.dataset.demoStudent;
    document.getElementById('loginStudentPin').value = btn.dataset.demoPin;
    document.getElementById('studentLoginForm').dispatchEvent(new Event('submit'));
  });
});

document.getElementById('btnOpenNewAnonModal').addEventListener('click', () => {
  document.getElementById('newAnonModal').classList.remove('hidden');
});
document.getElementById('btnCloseNewAnonModal').addEventListener('click', () => {
  document.getElementById('newAnonModal').classList.add('hidden');
});

document.getElementById('modalNewSessionForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const cycle = document.getElementById('modalSelectCycle').value;
  const topic = document.getElementById('modalSelectTopic').value;
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const pin = String(Math.floor(1000 + Math.random() * 9000));
  const code = `ESB-${randNum}`;
  const initialRisk = analyzeRisk('', topic);

  appState.cases.unshift({
    code,
    pin,
    cycle,
    topic,
    risk: initialRisk,
    status: 'Aberto',
    createdAt: `Hoje, ${getCurrentTime()}`,
    unreadForStudent: 0,
    unreadForPsych: 1,
    messages: [
      {
        sender: 'psych',
        text: `Olá! O teu código anónimo é ${code}. Podes escrever aqui o que estás a sentir. Ninguém saberá a tua identidade.`,
        time: getCurrentTime()
      }
    ]
  });

  appState.studentSession = { code };
  appState.selectedPsychCode = code;
  appState.studentTab = 'home';
  document.getElementById('newAnonModal').classList.add('hidden');
  saveState();
  renderAll();
  showToast(`Código ${code} criado! Guarda o teu PIN: ${pin}`, 'success');
});

document.getElementById('btnLogout').addEventListener('click', () => {
  appState.studentSession = null;
  document.getElementById('loginStudentPin').value = '';
  saveState();
  renderAll();
  showToast('Sessão terminada com segurança.', 'info');
});

function toggleLowData() {
  appState.lowData = !appState.lowData;
  saveState();
  renderAll();
  showToast(appState.lowData ? 'Modo de baixo consumo ativado.' : 'Modo normal ativado.', 'info');
}
document.getElementById('btnLowData').addEventListener('click', toggleLowData);
document.getElementById('loginLowDataBtn').addEventListener('click', toggleLowData);

function openQuickExit() {
  document.getElementById('quickExitOverlay').classList.remove('hidden');
}
document.getElementById('btnQuickExit').addEventListener('click', openQuickExit);
document.getElementById('loginQuickExitBtn').addEventListener('click', openQuickExit);
document.getElementById('btnReturnFromExit').addEventListener('click', () => {
  document.getElementById('quickExitOverlay').classList.add('hidden');
});

document.querySelectorAll('.stab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    appState.studentTab = btn.dataset.stab;
    if (appState.studentTab === 'chat' && appState.studentSession?.code) {
      const c = appState.cases.find(x => x.code === appState.studentSession.code);
      if (c) c.unreadForStudent = 0;
    }
    saveState();
    renderAll();
  });
});

document.querySelectorAll('[data-quick-nav]').forEach(btn => {
  btn.addEventListener('click', () => {
    appState.studentTab = btn.dataset.quickNav;
    saveState();
    renderAll();
  });
});

document.getElementById('btnCopyCode').addEventListener('click', () => {
  const code = document.getElementById('displayAnonCode').textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  } else {
    const tmp = document.createElement('textarea');
    tmp.value = code;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
  }
  showToast(`Código ${code} copiado!`, 'success');
});

document.querySelectorAll('.quick-msg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById('studentChatInput');
    input.value = btn.textContent;
    input.focus();
  });
});

document.getElementById('btnRequestPresencial').addEventListener('click', () => {
  const c = appState.cases.find(x => x.code === appState.studentSession?.code);
  if (!c) return;
  c.messages.push({
    sender: 'student',
    text: '[Pedido Automático] Gostaria de agendar um atendimento presencial discreto no Gabinete de Orientação Escolar.',
    time: getCurrentTime()
  });
  c.unreadForPsych++;
  saveState();
  renderAll();
  showToast('Pedido de encontro discreto enviado ao Psicólogo.', 'success');
});

document.getElementById('studentChatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('studentChatInput');
  const text = input.value.trim();
  if (!text) return;
  const c = appState.cases.find(x => x.code === appState.studentSession?.code);
  if (!c) return;

  c.messages.push({ sender: 'student', text, time: getCurrentTime() });
  const detectedRisk = analyzeRisk(text, c.topic);
  if (detectedRisk === 'Crítico' || (detectedRisk === 'Alto' && c.risk !== 'Crítico')) {
    c.risk = detectedRisk;
  }
  c.status = 'Aberto';
  c.unreadForPsych++;
  input.value = '';
  saveState();
  renderAll();

  if (c.risk === 'Crítico') {
    showToast('Alerta de prioridade máxima ativado para o Psicólogo.', 'danger');
  }
});

document.getElementById('studentReportForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const category = document.getElementById('reportCategory').value;
  let urgency = document.getElementById('reportUrgency').value;
  const location = document.getElementById('reportLocation').value.trim();
  const description = document.getElementById('reportDescription').value.trim();
  if (!description) return;

  const autoRisk = analyzeRisk(description, category);
  if (autoRisk === 'Crítico') urgency = 'Crítico';

  const protocol = `DEN-${Math.floor(1000 + Math.random() * 9000)}`;
  appState.reports.unshift({
    protocol,
    ownerCode: appState.studentSession.code,
    category,
    urgency,
    location,
    description,
    status: 'Recebida',
    adminResponse: '',
    createdAt: `Hoje, ${getCurrentTime()}`
  });

  appState.selectedReportProtocol = protocol;
  document.getElementById('reportLocation').value = '';
  document.getElementById('reportDescription').value = '';
  saveState();
  renderAll();
  showToast(`Denúncia enviada! Protocolo para acompanhamento: ${protocol}`, 'success');
});

document.getElementById('btnTrackProtocol').addEventListener('click', () => {
  const prot = document.getElementById('inputTrackProtocol').value.trim().toUpperCase();
  if (!prot) return;
  const found = appState.reports.find(r => r.protocol === prot);
  if (!found) {
    showToast(`Protocolo ${prot} não encontrado.`, 'warning');
    return;
  }
  showToast(`Protocolo ${found.protocol}: Estado "${found.status}" (${found.category}).`, 'info');
});

let selectedMood = null;
document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectedMood = Number(btn.dataset.mood);
    document.querySelectorAll('.mood-btn').forEach(b => {
      b.classList.remove('border-teal-600', 'bg-teal-50', 'ring-2', 'ring-teal-500');
    });
    btn.classList.add('border-teal-600', 'bg-teal-50', 'ring-2', 'ring-teal-500');
  });
});

document.getElementById('checkinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!selectedMood) {
    showToast('Escolhe primeiro um estado emocional.', 'warning');
    return;
  }
  const moodMeta = {
    1: { emoji: '😢', label: 'Muito Mal' },
    2: { emoji: '😟', label: 'Triste' },
    3: { emoji: '😐', label: 'Normal' },
    4: { emoji: '🙂', label: 'Bem' },
    5: { emoji: '😄', label: 'Ótimo' }
  }[selectedMood];

  const note = document.getElementById('checkinNote').value.trim();
  appState.checkins.unshift({
    id: Date.now(),
    mood: selectedMood,
    emoji: moodMeta.emoji,
    label: moodMeta.label,
    note,
    date: `Hoje, ${getCurrentTime()}`
  });
  document.getElementById('checkinNote').value = '';
  selectedMood = null;
  document.querySelectorAll('.mood-btn').forEach(b => {
    b.classList.remove('border-teal-600', 'bg-teal-50', 'ring-2', 'ring-teal-500');
  });
  saveState();
  renderAll();
  showToast('Check-in emocional guardado!', 'success');
});

let breathTimer = null;
let breathStep = 0;
const breathSteps = [
  { text: 'Inspira...', instr: 'Puxa o ar devagar pelo nariz (4s)', scale: 'scale-125 bg-teal-600/30' },
  { text: 'Segura...', instr: 'Mantém o ar nos pulmões (4s)', scale: 'scale-125 bg-teal-600/40' },
  { text: 'Expira...', instr: 'Solta o ar lentamente pela boca (4s)', scale: 'scale-95 bg-teal-600/15' }
];

document.getElementById('btnToggleBreath').addEventListener('click', () => {
  const btn = document.getElementById('btnToggleBreath');
  const circle = document.getElementById('breathCircle');
  const textEl = document.getElementById('breathText');
  const instrEl = document.getElementById('breathInstruction');

  if (breathTimer) {
    clearInterval(breathTimer);
    breathTimer = null;
    btn.textContent = 'Iniciar Exercício';
    circle.className = 'w-24 h-24 rounded-full bg-teal-600/20 border-4 border-teal-600 flex items-center justify-center transition-all duration-1000';
    textEl.textContent = 'Pronto';
    instrEl.textContent = 'Clica em Iniciar para começar';
    return;
  }

  btn.textContent = 'Parar Exercício';
  const runStep = () => {
    const s = breathSteps[breathStep % breathSteps.length];
    textEl.textContent = s.text;
    instrEl.textContent = s.instr;
    circle.className = `w-24 h-24 rounded-full border-4 border-teal-600 flex items-center justify-center transition-all duration-1000 ${s.scale}`;
    breathStep++;
  };
  runStep();
  breathTimer = setInterval(runStep, 4000);
});

loadState();
renderAll();
