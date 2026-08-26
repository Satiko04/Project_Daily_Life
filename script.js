// Configurações iniciais
const DB_NAME = 'AgendaDiariaDB';
const DB_VERSION = 1;
const STORAGE_KEY = 'agenda-diaria-tarefas';
let db;
let usarIndexedDB = true;
const pomodoros = {};
let intervaloPomodoro;

// Abrir banco de dados IndexedDB
function openDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('IndexedDB não está disponível neste navegador.'));
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = function(event) {
            db = event.target.result;
            if (!db.objectStoreNames.contains('tarefas')) {
                db.createObjectStore('tarefas', { keyPath: 'key' });
            }
        };
        request.onsuccess = function(event) {
            db = event.target.result;
            resolve(db);
        };
        request.onerror = function(event) {
            reject(event.target.error);
        };
    });
}

// Usar armazenamento local quando o navegador bloquear o IndexedDB, como pode ocorrer em file://.
async function garantirArmazenamento() {
    try {
        await openDB();
    } catch (erro) {
        usarIndexedDB = false;
        try {
            localStorage.getItem(STORAGE_KEY);
        } catch (erroLocal) {
            throw new Error('Nenhum armazenamento disponível neste navegador.');
        }
    }
}

// Atualizar data atual
function atualizarData() {
    const opcoes = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const dataAtual = new Date().toLocaleDateString('pt-BR', opcoes);
    document.getElementById('data-atual').textContent = 
        dataAtual.charAt(0).toUpperCase() + dataAtual.slice(1);
}

// Obter tarefas do IndexedDB
async function obterTarefas() {
    if (!usarIndexedDB) {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        } catch (erro) {
            throw new Error('Não foi possível ler as tarefas salvas.');
        }
    }

    if (!db) await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['tarefas'], 'readonly');
        const store = transaction.objectStore('tarefas');
        const request = store.get('agenda');
        request.onsuccess = () => {
            resolve(request.result ? request.result.data : {});
        };
        request.onerror = () => reject(request.error);
    });
}

// Salvar tarefas no IndexedDB
async function salvarTarefas(tarefas) {
    if (!usarIndexedDB) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));
            return;
        } catch (erro) {
            throw new Error('Não foi possível salvar as tarefas no navegador.');
        }
    }

    if (!db) await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['tarefas'], 'readwrite');
        const store = transaction.objectStore('tarefas');
        const request = store.put({key: 'agenda', data: tarefas});
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// Adicionar nova tarefa
async function adicionarTarefa() {
    const horarioInput = document.getElementById('horario-input');
    const fimInput = document.getElementById('fim-input');
    const tarefaInput = document.getElementById('tarefa-input');

    const horario = horarioInput.value;
    const fim = fimInput.value;
    const tarefa = tarefaInput.value.trim();

    if (!horario || !fim || !tarefa) {
        alert('⚠️ Por favor, preencha o início, o fim e a atividade!');
        return;
    }

    if (fim <= horario) {
        alert('⚠️ O horário final deve ser posterior ao horário inicial!');
        return;
    }

    let tarefas = await obterTarefas();

    if (!tarefas[horario]) {
        tarefas[horario] = [];
    }

    const novaId = Date.now();
    tarefas[horario].push({
        id: novaId,
        inicio: horario,
        fim,
        texto: tarefa,
        concluida: false
    });

    await salvarTarefas(tarefas);
    
    // Limpar inputs
    horarioInput.value = '';
    fimInput.value = '';
    tarefaInput.value = '';
    horarioInput.focus();

    // Atualizar visualização
    await renderizarAgenda();
}

// Deletar tarefa
async function deletarTarefa(horario, id) {
    if (!confirm('Tem certeza que deseja deletar esta tarefa?')) {
        return;
    }

    let tarefas = await obterTarefas();

    if (tarefas[horario]) {
        tarefas[horario] = tarefas[horario].filter(t => t.id !== id);

        if (tarefas[horario].length === 0) {
            delete tarefas[horario];
        }

        await salvarTarefas(tarefas);
        await renderizarAgenda();
    }
}

// Marcar tarefa como concluída
async function marcarConcluida(horario, id) {
    let tarefas = await obterTarefas();

    if (tarefas[horario]) {
        const tarefa = tarefas[horario].find(t => t.id === id);
        if (tarefa) {
            tarefa.concluida = !tarefa.concluida;
            if (tarefa.concluida && pomodoros[id]) {
                pomodoros[id].executando = false;
            }
            await salvarTarefas(tarefas);
            await renderizarAgenda();
        }
    }
}

function obterPomodoro(id) {
    if (!pomodoros[id]) {
        pomodoros[id] = {
            restante: 25 * 60,
            fase: 'Foco',
            executando: false
        };
    }
    return pomodoros[id];
}

function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    return `${String(minutos).padStart(2, '0')}:${String(segundosRestantes).padStart(2, '0')}`;
}

function atualizarTimers() {
    Object.entries(pomodoros).forEach(([id, pomodoro]) => {
        if (!pomodoro.executando) return;

        pomodoro.restante -= 1;
        if (pomodoro.restante <= 0) {
            pomodoro.fase = pomodoro.fase === 'Foco' ? 'Pausa' : 'Foco';
            pomodoro.restante = pomodoro.fase === 'Foco' ? 25 * 60 : 5 * 60;
            alert(`Ciclo concluído. Hora da ${pomodoro.fase.toLowerCase()}!`);
        }

        const visor = document.querySelector(`[data-pomodoro="${id}"]`);
        const fase = document.querySelector(`[data-fase="${id}"]`);
        if (visor) visor.textContent = formatarTempo(pomodoro.restante);
        if (fase) fase.textContent = pomodoro.fase;
    });
}

function iniciarPomodoro(id) {
    const pomodoro = obterPomodoro(id);
    pomodoro.executando = true;
    if (!intervaloPomodoro) intervaloPomodoro = setInterval(atualizarTimers, 1000);
    renderizarAgenda();
}

function pausarPomodoro(id) {
    obterPomodoro(id).executando = false;
    renderizarAgenda();
}

function reiniciarPomodoro(id) {
    pomodoros[id] = {
        restante: 25 * 60,
        fase: 'Foco',
        executando: false
    };
    renderizarAgenda();
}

// Gerar horas do dia (de 00:00 a 23:00)
function gerarHorasDia() {
    const horas = [];
    for (let i = 0; i < 24; i++) {
        const horario = String(i).padStart(2, '0') + ':00';
        horas.push(horario);
    }
    return horas;
}

// Renderizar agenda
async function renderizarAgenda() {
    const agendaList = document.getElementById('agenda-list');
    const tarefas = await obterTarefas();
    const horas = gerarHorasDia();

    agendaList.innerHTML = '';

    const horasComTarefas = Object.keys(tarefas).length > 0;

    if (!horasComTarefas) {
        agendaList.innerHTML = `
            <div class="empty-message">
                <p>📭 Nenhuma tarefa agendada!</p>
                <p style="font-size: 0.9em;">Adicione uma tarefa usando o formulário acima</p>
            </div>
        `;
        return;
    }

    // Renderizar apenas horas que têm tarefas
    for (const horario of horas) {
        if (tarefas[horario]) {
            const blocoHora = document.createElement('div');
            blocoHora.className = 'hora-bloco';

            blocoHora.innerHTML = `
                <div class="hora-header">
                    <span>🕐 ${horario}</span>
                </div>
                <div class="tarefas-lista">
                    ${tarefas[horario].map(tarefa => `
                        <div class="tarefa-item ${tarefa.concluida ? 'concluida' : ''}">
                            <div class="tarefa-detalhes">
                                <span class="tarefa-horario">${escaparHTML(tarefa.inicio || horario)} - ${escaparHTML(tarefa.fim || 'não definido')}</span>
                                <span class="tarefa-texto">${escaparHTML(tarefa.texto)}</span>
                                <div class="pomodoro">
                                    <span class="pomodoro-fase" data-fase="${tarefa.id}">${obterPomodoro(tarefa.id).fase}</span>
                                    <strong data-pomodoro="${tarefa.id}">${formatarTempo(obterPomodoro(tarefa.id).restante)}</strong>
                                    ${obterPomodoro(tarefa.id).executando
                                        ? `<button class="btn-timer" onclick="pausarPomodoro(${tarefa.id})" title="Pausar Pomodoro">Pausar</button>`
                                        : `<button class="btn-timer" onclick="iniciarPomodoro(${tarefa.id})" title="Iniciar Pomodoro">Iniciar</button>`}
                                    <button class="btn-reset" onclick="reiniciarPomodoro(${tarefa.id})" title="Reiniciar Pomodoro">↻</button>
                                </div>
                            </div>
                            <div class="tarefa-actions">
                                <button class="btn-check" onclick="marcarConcluida('${horario}', ${tarefa.id})" title="Marcar como concluída">
                                    ✓
                                </button>
                                <button class="btn-delete" onclick="deletarTarefa('${horario}', ${tarefa.id})" title="Deletar tarefa">
                                    ✕
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;

            agendaList.appendChild(blocoHora);
        }
    }
}

// Escapar HTML para evitar injeção
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

// Limpar todas as tarefas
async function limparTodas() {
    if (!confirm('⚠️ Tem certeza que deseja deletar TODAS as tarefas? Esta ação não pode ser desfeita!')) {
        return;
    }
    await salvarTarefas({});
    await renderizarAgenda();
}

// Exportar dados como JSON
async function exportarDados() {
    const tarefas = await obterTarefas();
    const dataExportacao = new Date().toLocaleDateString('pt-BR');
    const dados = {
        dataExportacao,
        tarefas
    };

    const dataStr = JSON.stringify(dados, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agenda-${dataExportacao.replace(/\//g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Inicialização
document.addEventListener('DOMContentLoaded', async function() {
    try {
        await garantirArmazenamento();
        atualizarData();
        await renderizarAgenda();
    } catch (erro) {
        document.getElementById('agenda-list').innerHTML = `
            <div class="empty-message">
                <p>Não foi possível carregar suas tarefas.</p>
                <p style="font-size: 0.9em;">Abra a aplicação em outro navegador ou permita o armazenamento local.</p>
            </div>
        `;
        console.error(erro);
    }

    document.getElementById('tarefa-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            adicionarTarefa();
        }
    });

    document.getElementById('horario-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('tarefa-input').focus();
        }
    });
});
