export interface AgentProfile {
	id: 'pi' | 'hermes' | 'openhands' | 'swe-agent';
	name: string;
	tagline: string;
	repo: string;
	url: string;
	starsLabel: string;
	language: string;
	creator: string;
	philosophy: string;
	philosophyAxis: number; // 0 = Radical Minimalism, 100 = Full Batteries-Included Platform
	autonomyHorizon: string;
	summary: string;
	coreLoop: string;
	toolSurface: string;
	contextStrategy: string;
	persistenceAndRecovery: string;
	antiDriftAndGuards: string;
	longRunningPattern: string;
	keyFiles: { path: string; role: string }[];
	codeExcerptTitle: string;
	codeExcerptLang: string;
	codeExcerpt: string;
	tradeoffs: { strengths: string[]; limits: string[] };
}

export const OPEN_SOURCE_AGENTS: AgentProfile[] = [
	{
		id: 'pi',
		name: 'Pi',
		tagline: 'Harness minimalista, componible y extensible que se adapta a tu flujo',
		repo: 'earendil-works/pi',
		url: 'https://github.com/earendil-works/pi',
		starsLabel: '~129k ★',
		language: 'TypeScript (Monorepo)',
		creator: 'Mario Zechner · Earendil Works',
		philosophy: 'Minimalismo radical y extensibilidad',
		philosophyAxis: 14,
		autonomyHorizon: 'Sesiones largas con árboles JSONL + runtime durable (@earendil-works/pi-durable)',
		summary:
			'Pi (antes badlogic/pi-mono, motor detrás de OpenClaw) nace como respuesta a agentes sobrecargados que imponen flujos rígidos. Envía uno de los system prompts más breves del ecosistema, omite deliberadamente modos de plan o subagentes en el CLI base y apuesta por 4 herramientas fundamentales + paquetes composables.',
		coreLoop:
			'packages/agent/src/agent-loop.ts mantiene el estado en tipos AgentMessage y emite eventos por un EventStream. La conversión a Message[] específicos del proveedor ocurre una sola vez por turno en la frontera del LLM (convertToLlm), aislando el motor de particularidades de cada API.',
		toolSurface:
			'4 primitivas centrales (read, write, edit, bash) complementadas con grep, find y ls. Incorpora output-accumulator.ts, truncate.ts y file-mutation-queue.ts para evitar ediciones concurrentes o explosión de tokens.',
		contextStrategy:
			'Sesiones en árboles JSONL append-only (session-manager.ts, versión v3) con compactación y sumarización por ramas (branch-summarization.ts). Puedes bifurcar una exploración fallida y continuar la rama principal solo con el resumen del hallazgo.',
		persistenceAndRecovery:
			'El paquete @earendil-works/pi-durable (sobre @earendil-works/chord) persiste conversaciones, turnos y llamadas de herramientas antes de mostrar nada. Si el proceso cae a mitad de un turno, reabrir el almacenamiento retoma el trabajo exacto y contabiliza intentos fallidos.',
		antiDriftAndGuards:
			'Evita la degradación por prompts inflados manteniendo un contexto limpio y corto. Delega políticas específicas (sandboxing vía Gondolin micro-VM, Docker u OpenShell, y verificadores) a extensiones y paquetes TypeScript.',
		longRunningPattern:
			'Combinación de modo headless/RPC, árboles JSONL con Reset & Handoff explícito y pi-durable con Task Graph y Child Tasks para trabajos desatendidos.',
		keyFiles: [
			{
				path: 'packages/agent/src/agent-loop.ts',
				role: 'Bucle principal EventStream y frontera convertToLlm'
			},
			{
				path: 'packages/coding-agent/src/core/session-manager.ts',
				role: 'Árboles de sesión append-only en JSONL con UUIDv7'
			},
			{
				path: 'packages/coding-agent/src/core/compaction/branch-summarization.ts',
				role: 'Compactación y resumen selectivo de ramas de exploración'
			},
			{
				path: 'packages/coding-agent/src/core/tools/file-mutation-queue.ts',
				role: 'Serialización segura de mutaciones y truncado de salidas'
			},
			{
				path: 'packages/durable/',
				role: 'Runtime durable: persist-and-resume, forks, handoff y task graph'
			}
		],
		codeExcerptTitle: 'Patrón real en Pi: Frontera limpia y ejecución durable',
		codeExcerptLang: 'typescript',
		codeExcerpt: `// 1. packages/agent/src/agent-loop.ts
// El bucle opera sobre AgentMessage internos y solo traduce al LLM en el borde:
export function agentLoop(
  prompts: AgentMessage[],
  context: AgentContext,
  config: AgentLoopConfig,
  signal: AbortSignal | undefined,
  streamFn: StreamFn
): EventStream<AgentEvent, AgentMessage[]> {
  const stream = createAgentStream();
  void runAgentLoop(prompts, context, config, (ev) => stream.push(ev), signal, streamFn)
    .then((messages) => stream.end(messages));
  return stream;
}

// 2. @earendil-works/pi-durable
// Cada entrada y tool call se confirma en almacenamiento ANTES de exponerse:
const harness = await Harness.open(storage, { models, registry }, ctx);
const root = await harness.root(ctx, { agent: { model } });
const submission = await root.submit({ type: 'input', content: goal }, ctx);
const settled = await submission.wait(ctx); // Sobrevive caídas del proceso`,
		tradeoffs: {
			strengths: [
				'System prompt diminuto: menor costo de tokens y menor confusión atencional',
				'Arquitectura modular en paquetes (pi-ai, pi-agent-core, pi-durable, pi-tui)',
				'Árboles JSONL permiten experimentar y podar callejones sin salida sin ensuciar la memoria'
			],
			limits: [
				'Sin sistema de permisos integrado por defecto (exige contenedor o micro-VM para aislamiento)',
				'Requiere instalar o escribir extensiones para flujos multi-agente o cron integrados'
			]
		}
	},
	{
		id: 'hermes',
		name: 'Hermes Agent',
		tagline: 'Agente autónomo persistente 24/7 con memoria evolutiva, skills y stop gates',
		repo: 'NousResearch/hermes-agent',
		url: 'https://github.com/NousResearch/hermes-agent',
		starsLabel: '~276k ★',
		language: 'Python + TypeScript TUI',
		creator: 'Nous Research',
		philosophy: 'Harness completo y auto-evolutivo ("The agent that grows with you")',
		philosophyAxis: 92,
		autonomyHorizon: 'Operación continua 24/7 con cron scheduler, memoria entre sesiones y rescate automático',
		summary:
			'Hermes Agent representa el extremo opuesto a Pi: un harness de producción extremadamente completo diseñado para correr en tu servidor 24/7, recordar preferencias y aprendizajes entre semanas, construir skills reutilizables y defenderse activamente contra casi todos los modos de fallo conocidos en ejecución larga.',
		coreLoop:
			'run_agent.py y agent/conversation_loop.py orquestan un ciclo de turnos con preflight gates, presupuestos de iteración, manejo de respuestas vacías, fallbacks de proveedor con cooldowns y un sistema explícito de 5 Stop Gates antes de aceptar una respuesta final.',
		toolSurface:
			'Toolsets extensos configurables (terminal multi-backend, navegador, búsqueda, memoria, subagentes, cron, MCP) con validación estricta, volcado a disco de salidas gigantes (hook_output_spill.py) y más de una docena de redactores de secretos en agent/redact_*.py.',
		contextStrategy:
			'trajectory_compressor.py + agent/turn_context_compaction.py aplican compresión quirúrgica: protegen cabeza (system + primer turno) y cola (últimos N turnos), resumen solo el medio sin jamás dividir un par <tool_call>/<tool_response> y respetan prompt_cache_boundary.py.',
		persistenceAndRecovery:
			'Persistencia SQLite WAL (persistence/sqlite/), vigilancia contra bloqueo del event loop asyncio (hermes_state_loop_guard.py), recibos persistidos por turno (persisted_turn_receipt.py) y recuperación de sesiones corruptas (session_rescue.py).',
		antiDriftAndGuards:
			'Destaca por dos defensas ejemplares: agent/verification_stop.py + turn_stop_gates.py (impide cerrar un turno tras editar código sin evidencia fresca de tests) y agent/repetition_guard.py (detecta bucles degenerativos de 60+ caracteres cubriendo ≥50% y reemplaza el fragmento para no re-sembrar el bucle al reintentar).',
		longRunningPattern:
			'Scheduler cron completo (cron/scheduler.py) con ownership, liveness, missed_runs, worktrees por sesión (session_worktrees.py), memoria entre ejecuciones (memory_cron_retention.py) y subagentes delegados.',
		keyFiles: [
			{
				path: 'agent/turn_stop_gates.py & agent/verification_stop.py',
				role: '5 puertas que bloquean victorias prematuras sin evidencia fresca de pruebas'
			},
			{
				path: 'agent/repetition_guard.py',
				role: 'Detector lineal de bucles degenerativos en streaming y stop-path'
			},
			{
				path: 'trajectory_compressor.py & agent/prompt_cache_boundary.py',
				role: 'Compresión Head+Tail intactos sin romper pares tool_call/response'
			},
			{
				path: 'agent/memory_manager.py & skills/',
				role: 'Memoria persistente con PRE_COMPRESS_CHECKPOINT y skills procedimentales'
			},
			{
				path: 'cron/scheduler.py & hermes_state_loop_guard.py',
				role: 'Ejecución autónoma 24/7 con rescate, liveness y protección SQLite WAL'
			}
		],
		codeExcerptTitle: 'Patrón real en Hermes: Stop Gates y Compresión Segura',
		codeExcerptLang: 'python',
		codeExcerpt: `# 1. agent/turn_stop_gates.py (esquema simplificado)
# Cuando el modelo intenta terminar con texto tras editar código:
@dataclass
class StopGateVerdict:
    continue_turn: bool   # True -> inyecta nudge y reingresa al bucle
    final_response: Any
    pending_verification_response: Any

# Si verification_stop detecta archivos de código editados sin evidencia
# fresca de tests (o diagnósticos LSP tardíos), limpia final_response
# y fuerza al agente a verificar antes de declarar victoria.

# 2. trajectory_compressor.py
# Estrategia: proteger cabeza (system, human, primer turno) + últimos N turnos;
# resumir solo el segmento medio SIN partir jamás un par <tool_call>/<tool_response>.`,
		tradeoffs: {
			strengths: [
				'Defensas endurecidas en producción contra victorias prematuras, bucles y corrupción de sesiones',
				'Memoria persistente + skills + cron nativos para autonomía continua multi-día',
				'Redacción exhaustiva de credenciales y manejo resiliente de proveedores/rate-limits'
			],
			limits: [
				'Base de código muy extensa y mayor complejidad operativa frente a harnesses minimalistas',
				'Mayor superficie de configuración si solo necesitas un bucle ligero embebido'
			]
		}
	},
	{
		id: 'openhands',
		name: 'OpenHands',
		tagline: 'Plataforma event-sourced con CodeAct y ejecución aislada en sandboxes',
		repo: 'OpenHands/OpenHands',
		url: 'https://github.com/OpenHands/OpenHands',
		starsLabel: '~96k ★',
		language: 'Python (SDK V1 · MLSys 2026)',
		creator: 'All Hands AI / Comunidad OpenHands',
		philosophy: 'Arquitectura Event-Sourced + CodeAct + Sandbox aislado',
		philosophyAxis: 78,
		autonomyHorizon: 'Tareas complejas de ingeniería de software en contenedores remotos reproducibles',
		summary:
			'Evolución de OpenDevin respaldada por el paper OpenHands Software Agent SDK (MLSys 2026). Trata toda interacción del agente como un flujo inmutable de eventos (Actions y Observations), unifica acciones mediante ejecución de código (CodeAct) y desacopla el razonamiento del entorno aislado.',
		coreLoop:
			'Un controlador consume y publica eventos sobre un EventStream inmutable. Cada paso transforma el historial de eventos en una vista para el LLM a través de un Condenser configurable y despacha la acción resultante al Runtime.',
		toolSurface:
			'Inspirado en CodeAct (arXiv:2402.01030): en lugar de docenas de herramientas JSON rígidas, consolida acciones en ejecución directa de terminal/Python + editor de archivos + navegador web dentro del sandbox.',
		contextStrategy:
			'Condenser componible (resumen amortizado, ventana deslizante o condensadores basados en LLM) que opera sobre el log de eventos sin mutar la fuente de verdad inmutable.',
		persistenceAndRecovery:
			'Event sourcing completo: el estado completo de la sesión puede reconstruirse, auditarse o reanudarse localmente o en un contenedor remoto con sobrecarga mínima.',
		antiDriftAndGuards:
			'Incluye un analizador de seguridad de acciones (Security Analyzer), detección de bucles atascados (StuckDetector) y separación estricta entre agente y sandbox.',
		longRunningPattern:
			'Portabilidad local-a-remoto con contenedores Docker/Kubernetes, API REST/WebSocket, workspace visual (VSCode/VNC/browser) y evaluación sistemática en SWE-bench.',
		keyFiles: [
			{
				path: 'EventStream (Actions & Observations)',
				role: 'Registro inmutable event-sourced de cada decisión y observación'
			},
			{
				path: 'Condenser Pipeline',
				role: 'Compresión modular de historia antes de cada invocación al LLM'
			},
			{
				path: 'CodeActAgent',
				role: 'Espacio de acciones unificado vía ejecución de código e intérprete'
			},
			{
				path: 'Sandboxed Runtime & Security Analyzer',
				role: 'Ejecución aislada reproducible con políticas de riesgo por acción'
			}
		],
		codeExcerptTitle: 'Patrón arquitectónico en OpenHands: Event Sourcing + Condenser',
		codeExcerptLang: 'python',
		codeExcerpt: `# El EventStream es inmutable; el Condenser proyecta la ventana visible al LLM:
events = conversation.event_stream.get_events()      # Fuente de verdad completa
view = condenser.condense(events)                    # Proyección acotada en tokens
action = llm_agent.step(view)                        # CodeAct: bash / python / edit

if security_analyzer.risk(action) == Risk.HIGH:
    require_confirmation(action)

observation = sandbox_runtime.execute(action)        # Aislado en contenedor
conversation.event_stream.append(action, observation)`,
		tradeoffs: {
			strengths: [
				'Trazabilidad perfecta y reproducibilidad gracias al event sourcing inmutable',
				'Aislamiento nativo en contenedores y evaluación validada en benchmarks académicos',
				'CodeAct permite componer herramientas dinámicamente con bucles y variables reales'
			],
			limits: [
				'Mayor latencia y sobrecarga de infraestructura al levantar entornos sandbox completos',
				'Menos orientado a ser un asistente personal ligero de terminal que Pi'
			]
		}
	},
	{
		id: 'swe-agent',
		name: 'SWE-agent',
		tagline: 'Pionero académico de la Agent-Computer Interface (ACI) para ingeniería de software',
		repo: 'SWE-agent/SWE-agent',
		url: 'https://github.com/SWE-agent/SWE-agent',
		starsLabel: '~21k ★',
		language: 'Python (Princeton NLP · NeurIPS 2024)',
		creator: 'Princeton NLP (Yang et al.)',
		philosophy: 'Diseño ergonómico de la interfaz Agente-Computadora (ACI)',
		philosophyAxis: 44,
		autonomyHorizon: 'Resolución autónoma acotada de issues de GitHub y ciberseguridad',
		summary:
			'SWE-agent demostró empíricamente en NeurIPS 2024 una lección fundamental que transformó todo el campo: mejorar la interfaz que usa el agente (ACI) tiene un impacto tan decisivo como mejorar el modelo base. Reemplazó comandos raw de Unix por comandos ergonómicos con guardrails.',
		coreLoop:
			'Bucle ReAct estructurado Thought → Command con límites de costo/pasos, procesador de historial (HistoryProcessor) que colapsa observaciones antiguas y ejecución dentro de contenedores Docker efímeros.',
		toolSurface:
			'ACI especializado: visor de archivos con ventana fija de 100 líneas y números de línea explícitos, búsqueda acotada a máximo 50 resultados y comando edit que ejecuta un linter sintáctico automático y rechaza ediciones con errores de sintaxis.',
		contextStrategy:
			'HistoryProcessor colapsa salidas de observaciones pasadas (dejando solo las últimas N completas) para mantener la ventana enfocada sin perder la secuencia de acciones ejecutadas.',
		persistenceAndRecovery:
			'Guarda trayectorias completas (.traj) y parches git para auditoría, replay y evaluación reproducible en SWE-bench.',
		antiDriftAndGuards:
			'Feedback inmediato y determinista: si una edición rompe la sintaxis de Python/JS, el comando rechaza el cambio al instante y muestra el error exacto, evitando cascadas de bugs.',
		longRunningPattern:
			'Ejecución por lotes reproducible sobre repositorios aislados, con presupuesto estricto de llamadas y criterio binario de salida (submit del parche).',
		keyFiles: [
			{
				path: 'sweagent/agent/agents.py',
				role: 'Bucle principal, presupuestos y control de reintentos'
			},
			{
				path: 'sweagent/agent/history_processors.py',
				role: 'Colapso selectivo de observaciones históricas para controlar tokens'
			},
			{
				path: 'tools/edit_anthropic / window viewer',
				role: 'Visor de 100 líneas y editor con auto-linting antes de confirmar'
			},
			{
				path: 'sweagent/environment/',
				role: 'Entorno reproducible Docker/SWE-ReX para evaluar cambios reales'
			}
		],
		codeExcerptTitle: 'Patrón pionero de SWE-agent: Edición con Auto-Linting (ACI)',
		codeExcerptLang: 'python',
		codeExcerpt: `# En vez de permitir sed/echo ciegos que corrompen archivos:
def edit_file(path, start_line, end_line, replacement):
    candidate = apply_range_edit(read(path), start_line, end_line, replacement)
    lint_error = run_syntax_linter(candidate, lang=detect_lang(path))
    if lint_error:
        # Rechaza la edición antes de escribirla: evita cascadas de errores
        return f"EDIT REJECTED (syntax error): {lint_error}. File unchanged."
    write(path, candidate)
    return render_window_with_line_numbers(candidate, center=start_line, lines=100)`,
		tradeoffs: {
			strengths: [
				'Demostró con ablaciones científicas el impacto directo de diseñar herramientas para LLMs',
				'Simple de auditar, reproducir y usar como línea base de investigación'
			],
			limits: [
				'Diseñado para tareas episódicas por issue, no como demonio persistente 24/7',
				'Menor foco en memoria entre sesiones o flujos multi-día que Hermes o Pi Durable'
			]
		}
	}
];

export interface ComparisonDimension {
	key: keyof Pick<
		AgentProfile,
		| 'philosophy'
		| 'coreLoop'
		| 'toolSurface'
		| 'contextStrategy'
		| 'persistenceAndRecovery'
		| 'antiDriftAndGuards'
		| 'longRunningPattern'
	>;
	label: string;
}

export const COMPARISON_DIMENSIONS: ComparisonDimension[] = [
	{ key: 'philosophy', label: 'Filosofía de diseño' },
	{ key: 'coreLoop', label: 'Bucle principal (Agent Loop)' },
	{ key: 'toolSurface', label: 'Herramientas e Interfaz (ACI)' },
	{ key: 'contextStrategy', label: 'Contexto y Compactación' },
	{ key: 'persistenceAndRecovery', label: 'Persistencia y Crash Recovery' },
	{ key: 'antiDriftAndGuards', label: 'Anti-Drift, Bucles y Stop Gates' },
	{ key: 'longRunningPattern', label: 'Patrón para Horas / 24-7' }
];
