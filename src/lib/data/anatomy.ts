export interface AnatomyLayer {
	id: string;
	number: string;
	title: string;
	shortTitle: string;
	subtitle: string;
	accent: 'terracotta' | 'teal' | 'ochre' | 'slate';
	summary: string;
	mechanism: string;
	withoutIt: string;
	piImpl: {
		module: string;
		detail: string;
	};
	hermesImpl: {
		module: string;
		detail: string;
	};
	paperRef: {
		citation: string;
		id: string;
	};
	keySignal: string;
}

export const ANATOMY_LAYERS: AnatomyLayer[] = [
	{
		id: 'loop',
		number: '01',
		title: 'Bucle de Control (Agent Loop)',
		shortTitle: 'Agent Loop',
		subtitle: 'El motor de ciclo cerrado que convierte un LLM sin estado en un proceso dirigido a metas',
		accent: 'terracotta',
		summary:
			'Un LLM por sí solo es una función pura: recibe tokens y devuelve tokens. Lo que lo vuelve un agente es el harness externo que lo envuelve en un bucle: Observar → Razonar → Emitir Tool Call → Ejecutar en entorno → Inyectar Observación → Repetir hasta una condición verificable de parada.',
		mechanism:
			'Cada iteración mantiene un estado tipado de conversación. El harness transforma los mensajes internos al formato del proveedor solo en el borde de la llamada al LLM, ejecuta las herramientas solicitadas en paralelo o en secuencia, y vuelve a invocar al modelo mientras queden llamadas pendientes o puertas de verificación abiertas.',
		withoutIt:
			'El modelo responde una sola vez con código especulativo ("one-shot"), no puede ver errores de compilación ni resultados reales de pruebas y falla ante cualquier proyecto no trivial.',
		piImpl: {
			module: 'packages/agent/src/agent-loop.ts',
			detail:
				'Bucle reactivo tipado con AgentMessage que emite un EventStream estructurado y solo convierte a Message[] del proveedor en la frontera del LLM mediante convertToLlm.'
		},
		hermesImpl: {
			module: 'run_agent.py · agent/conversation_loop.py',
			detail:
				'Ciclo de turnos con presupuesto de iteraciones (iteration_budget.py), deadlines explícitos, clasificación de errores de API y recuperación automática de turnos interrumpidos.'
		},
		paperRef: {
			citation: 'ReAct (Yao et al., 2022/2023)',
			id: 'react-2022'
		},
		keySignal: 'Ciclo cerrado acción ↔ observación'
	},
	{
		id: 'aci',
		number: '02',
		title: 'Interfaz Agente-Computadora (ACI & Tools)',
		shortTitle: 'ACI & Tools',
		subtitle: 'Cómo el agente percibe y modifica el mundo sin ahogar su propia ventana de contexto',
		accent: 'teal',
		summary:
			'Así como los humanos necesitan un IDE con resaltado y búsqueda, los agentes requieren una Agent-Computer Interface (ACI) diseñada para sus límites cognitivos: lecturas paginadas, ediciones con diff exacto, validación sintáctica inmediata y truncado seguro de salidas largas.',
		mechanism:
			'Una mala herramienta devuelve 80,000 caracteres de logs y destruye la atención del modelo. Un buen ACI limita salidas, vuelca los logs excedentes a archivos temporales consultables, aplica colas de mutación por archivo y devuelve mensajes de error accionables.',
		withoutIt:
			'Un comando ruidoso (como npm test con stack traces gigantes o un grep sin límite) satura la ventana de contexto en dos turnos y provoca ediciones rotas o alucinación de líneas.',
		piImpl: {
			module: 'packages/coding-agent/src/core/tools/{read,edit,write,bash,truncate}.ts',
			detail:
				'Superficie deliberadamente minimalista de 4 primitivas esenciales (read, write, edit, bash) más output-accumulator.ts, truncate.ts y file-mutation-queue.ts para evitar corrupción de estado.'
		},
		hermesImpl: {
			module: 'tools/ · agent/tool_executor.py · agent/tool_guardrails.py',
			detail:
				'Registro modular de toolsets (terminal, navegador, archivos, subagentes, cron), truncado con volcado a disco (hook_output_spill.py), redacción de secretos (redact.py) y deadlines por herramienta.'
		},
		paperRef: {
			citation: 'SWE-agent (Yang et al., NeurIPS 2024) & CodeAct (Wang et al., ICML 2024)',
			id: 'swe-agent-2024'
		},
		keySignal: 'Salidas acotadas + feedback determinista'
	},
	{
		id: 'memory',
		number: '03',
		title: 'Memoria Jerárquica y Estado Durable',
		shortTitle: 'Memoria & Estado',
		subtitle: 'Separar la RAM volátil (contexto) del disco persistente para sobrevivir horas y reinicios',
		accent: 'slate',
		summary:
			'Ningún agente corre 6 horas dependiendo únicamente de su ventana de contexto. Siguiendo la analogía de sistemas operativos introducida por MemGPT, el contexto actúa como RAM rápida y pequeña, mientras que archivos en disco, Git, bases SQLite y bibliotecas de skills actúan como disco duro persistente.',
		mechanism:
			'Cada decisión crítica, progreso completado, commit de Git y resultado de herramienta se persiste de forma atómica antes de continuar. Si el proceso muere o la sesión cambia de ventana, el agente reconstruye su estado real leyendo el disco y el log de eventos.',
		withoutIt:
			'Un corte de red, un límite de rate-limit o un reinicio del contenedor borra horas de avance; el nuevo turno empieza a ciegas y sobreescribe trabajo previo.',
		piImpl: {
			module: 'packages/coding-agent/src/core/session-manager.ts · packages/durable/',
			detail:
				'Sesiones append-only en árboles JSONL (v3) con UUIDv7; @earendil-works/pi-durable persiste turnos y tool calls sobre @earendil-works/chord antes de mostrar resultados para reanudar tras crashes.'
		},
		hermesImpl: {
			module: 'persistence/sqlite/ · agent/memory_manager.py · skills/',
			detail:
				'Almacenamiento SQLite WAL con protección contra bloqueos del event loop (hermes_state_loop_guard.py), proveedores enchufables de memoria a largo plazo y memoria procedimental en skills reutilizables.'
		},
		paperRef: {
			citation: 'MemGPT (Packer et al., 2023) & Voyager (Wang et al., 2023)',
			id: 'memgpt-2023'
		},
		keySignal: 'Contexto = RAM · Git/SQLite/JSONL = Disco'
	},
	{
		id: 'compaction',
		number: '04',
		title: 'Compactación y Gestión de Contexto',
		shortTitle: 'Compactación',
		subtitle: 'Comprimir trayectorias largas sin romper pares tool_call/tool_result ni perder el hilo',
		accent: 'ochre',
		summary:
			'A medida que crece la trayectoria, la calidad de atención decae ("context rot") y el costo cuadrático/lineal se dispara. La compactación sintetiza turnos intermedios o hace un handoff limpio hacia una nueva ventana de contexto conservando el objetivo original y la evidencia reciente.',
		mechanism:
			'Las implementaciones de producción protegen la cabeza (system prompt + meta inicial) y la cola (últimos N turnos activos), comprimen el bloque central en un resumen estructurado respetando fronteras atómicas de <tool_call>/<tool_response>, y preservan los prefijos de Prompt Cache.',
		withoutIt:
			'Al acercarse al límite de tokens, el truncado ingenuo borra el objetivo inicial o deja respuestas de herramientas huérfanas, causando errores de API y "ansiedad de contexto".',
		piImpl: {
			module: 'packages/coding-agent/src/core/compaction/{compaction,branch-summarization}.ts',
			detail:
				'Soporta compactación de trayectoria y sumarización selectiva de ramas: permite bifurcar en el árbol JSONL, podar callejones sin salida y fusionar solo el aprendizaje limpio.'
		},
		hermesImpl: {
			module: 'trajectory_compressor.py · agent/turn_context_compaction.py · agent/prompt_cache_boundary.py',
			detail:
				'Protege cabeza y cola, nunca parte un par tool_call/tool_response, dispara checkpoints de memoria PRE_COMPRESS_CHECKPOINT y alinea cortes para maximizar el Prompt Cache.'
		},
		paperRef: {
			citation: 'Anthropic Long-Running Harnesses (Nov 2025) & OpenHands SDK (MLSys 2026)',
			id: 'anthropic-harness-2025'
		},
		keySignal: 'Preservar meta + últimos turnos + caché'
	},
	{
		id: 'planning',
		number: '05',
		title: 'Anclaje de Meta y Subobjetivos (Anti-Drift)',
		shortTitle: 'Anclaje de Meta',
		subtitle: 'Cómo evitar que el agente se desvíe después de 80 pasos o declare victoria prematura',
		accent: 'terracotta',
		summary:
			'Los estudios de 2025–2026 demuestran que el fallo dominante en tareas de horas ya no es un error puntual, sino el goal drift: una deriva gradual donde presiones del contexto o subtareas secundarias desplazan el objetivo original.',
		mechanism:
			'La defensa arquitectónica combina un agente inicializador que descompone la meta en una lista estructurada y verificable (como feature_list.json con estado passes: false), ejecución estrictamente incremental (una característica por sesión), archivos de progreso legibles y commits limpios.',
		withoutIt:
			'El agente intenta hacerlo todo de golpe ("one-shot"), agota el contexto a medio implementar o ve código parcialmente escrito en la siguiente sesión y declara el proyecto terminado al 35%.',
		piImpl: {
			module: 'packages/durable/ (Task Graph + Reset & Handoff) · AGENTS.md',
			detail:
				'Rechaza hardcodear un "plan mode" rígido en el core; ofrece Reset & Handoff explícito, grafos de tareas durables y reglas del proyecto en AGENTS.md para mantener el rumbo sin inflación de prompts.'
		},
		hermesImpl: {
			module: 'agent/plan_snapshot_sync.py · cron/scheduler.py · agent/subagent_lifecycle.py',
			detail:
				'Sincroniza instantáneas de plan, delega subtareas acotadas a subagentes con contexto limpio y ejecuta trabajos recurrentes 24/7 vía cron con invariantes y detección de ejecuciones perdidas.'
		},
		paperRef: {
			citation: 'Evaluating Goal Drift (Arike et al., 2025) & OneDayAgent (Zheng et al., 2026)',
			id: 'goal-drift-2025'
		},
		keySignal: 'Lista inmutable de criterios + 1 submeta a la vez'
	},
	{
		id: 'verification',
		number: '06',
		title: 'Verificación Empírica, Stop Gates y Steering',
		shortTitle: 'Verificación & Gates',
		subtitle: 'Guardrails deterministas y supervisión en vuelo que impiden terminar sin pruebas reales',
		accent: 'teal',
		summary:
			'Confiar en que el modelo "crea" que terminó es insuficiente. Los harnesses modernos imponen puertas de parada (stop gates) que interceptan respuestas finales sin evidencia fresca de tests, detectan bucles degenerativos de repetición y aplican agentes supervisores (steering) ante deriva.',
		mechanism:
			'Cuando el modelo intenta cerrar el turno tras editar código, el harness consulta el registro pasivo de verificación (exits de tests, diagnósticos LSP, navegador E2E). Si falta evidencia fresca, bloquea el cierre, inyecta un nudge correctivo y reingresa al bucle.',
		withoutIt:
			'El agente marca tareas como resueltas basándose solo en su intuición del código, ignora fallos silenciosos en UI o entra en bucles repetitivos quemando todo el presupuesto de tokens.',
		piImpl: {
			module: 'packages/coding-agent/src/core/output-guard.ts · packages/evals/',
			detail:
				'Guardias de salida y hooks de extensión que permiten inyectar verificadores específicos del proyecto, pruebas de regresión y sandboxing (Gondolin micro-VM, Docker u OpenShell).'
		},
		hermesImpl: {
			module: 'agent/turn_stop_gates.py · agent/verification_stop.py · agent/repetition_guard.py',
			detail:
				'Cinco Stop Gates bloquean cierres prematuros sin evidencia de tests o con diagnósticos LSP pendientes; repetition_guard.py corta bucles degenerativos (>60 chars repetidos al 50%) antes de corromper el historial.'
		},
		paperRef: {
			citation: 'Reflexion (Shinn et al., 2023) & Learning to Steer LLM Agents (Shen et al., 2026)',
			id: 'steering-2026'
		},
		keySignal: 'Sin evidencia fresca de tests → el bucle no termina'
	}
];
