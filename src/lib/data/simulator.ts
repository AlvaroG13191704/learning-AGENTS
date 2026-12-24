// ============================================================================
// Simulation Engine #1: Multi-Hour Autonomous Agent Execution Harness Lab
// ============================================================================

export type CompactionMode = 'none' | 'middle-summary' | 'tree-handoff';
export type DriftPressure = 'low' | 'medium' | 'high';
export type ScenarioId = 'oauth-migration' | 'pipeline-refactor';

export interface SimConfig {
	scenario: ScenarioId;
	compaction: CompactionMode;
	goalAnchoring: boolean; // feature_list.json + progress.txt + atomic git commits
	stopGates: boolean; // verification_stop + repetition_guard (Hermes / Anthropic pattern)
	driftPressure: DriftPressure;
}

export type TraceEventKind =
	| 'INIT'
	| 'THOUGHT'
	| 'TOOL'
	| 'OBSERVATION'
	| 'COMPACTION'
	| 'HANDOFF'
	| 'STOP_GATE'
	| 'DRIFT'
	| 'CHECKPOINT'
	| 'COMPLETE'
	| 'CRASH';

export interface FeatureItem {
	id: string;
	label: string;
	status: 'pending' | 'in_progress' | 'passing' | 'claimed_unverified';
}

export interface SimStep {
	turn: number;
	session: number;
	elapsedMinutes: number;
	phaseLabel: string;
	eventKind: TraceEventKind;
	headline: string;
	detail: string;
	toolCommand?: string;
	tokens: {
		system: number;
		goalAnchor: number;
		summary: number;
		activeWork: number;
		maxBudget: number;
	};
	adherence: number; // 0 - 100
	driftAlert?: string;
	features: FeatureItem[];
	isTerminal?: boolean;
	outcome?: 'success' | 'premature_victory' | 'drifted' | 'context_overflow';
}

export interface ScenarioSpec {
	id: ScenarioId;
	title: string;
	goalPrompt: string;
	estimatedHours: string;
	features: { id: string; label: string; tool: string; verifyCmd: string; distractor: string }[];
}

export const SIM_SCENARIOS: ScenarioSpec[] = [
	{
		id: 'oauth-migration',
		title: 'Migración a OAuth2 + PKCE con 48 tests E2E',
		goalPrompt:
			'Migrar autenticación legacy por cookies a OAuth2 + PKCE, preservar sesiones activas, rotar refresh tokens y verificar 48 tests E2E sin regresiones.',
		estimatedHours: '5h 40m',
		features: [
			{
				id: 'F-01',
				label: 'Esquema PKCE y migración de tabla tokens',
				tool: 'edit(src/auth/schema.sql) && bash("npm run db:migrate")',
				verifyCmd: 'bash("vitest run auth/schema.spec.ts")',
				distractor: 'Un warning de deprecación en logger.ts tienta a reescribir todo el sistema de logs.'
			},
			{
				id: 'F-02',
				label: 'Endpoint /oauth/authorize y validación state',
				tool: 'edit(src/routes/oauth/authorize.ts)',
				verifyCmd: 'bash("vitest run auth/authorize.spec.ts")',
				distractor: 'Un comentario TODO antiguo en el router sugiere migrar a otro framework HTTP.'
			},
			{
				id: 'F-03',
				label: 'Rotación atómica de Refresh Tokens + revocación',
				tool: 'edit(src/auth/token-rotator.ts)',
				verifyCmd: 'bash("vitest run auth/rotation.spec.ts")',
				distractor: 'Un test intermitente de estilos CSS falla en paralelo y desvía la atención del agente.'
			},
			{
				id: 'F-04',
				label: 'Compatibilidad dual-read con cookies legacy',
				tool: 'edit(src/middleware/session-bridge.ts)',
				verifyCmd: 'bash("vitest run auth/legacy-bridge.spec.ts")',
				distractor: 'Una traza de 14,000 tokens en stderr llena el contexto si no se trunca.'
			},
			{
				id: 'F-05',
				label: 'Suite E2E completa (48 pruebas) + auditoría de seguridad',
				tool: 'bash("playwright test tests/e2e/auth/")',
				verifyCmd: 'bash("playwright test --reporter=list")',
				distractor: 'Los primeros 30 tests pasan y el modelo siente presión de declarar el trabajo completo.'
			}
		]
	},
	{
		id: 'pipeline-refactor',
		title: 'Refactorización de Pipeline ETL y 12 bugs de regresión',
		goalPrompt:
			'Convertir el pipeline batch a streaming idempotente con checkpoints SQLite, corregir 12 bugs de duplicación y mantener latencia p99 < 120ms.',
		estimatedHours: '6h 15m',
		features: [
			{
				id: 'E-01',
				label: 'Cola idempotente con deduplicación por hash',
				tool: 'edit(src/etl/dedup-queue.ts)',
				verifyCmd: 'bash("pytest tests/test_dedup.py")',
				distractor: 'Un linter sugiere reformatear 90 archivos no relacionados en /legacy.'
			},
			{
				id: 'E-02',
				label: 'Checkpoints WAL en SQLite para crash recovery',
				tool: 'edit(src/etl/checkpoint-store.py)',
				verifyCmd: 'bash("pytest tests/test_crash_resume.py")',
				distractor: 'Un mensaje de error engañoso en CI sugiere cambiar la versión de Python.'
			},
			{
				id: 'E-03',
				label: 'Backpressure y límites de memoria por worker',
				tool: 'edit(src/etl/worker-pool.py)',
				verifyCmd: 'bash("pytest tests/test_backpressure.py")',
				distractor: 'El perfilador muestra un micro-cuello de botella irrelevante en CLI formatting.'
			},
			{
				id: 'E-04',
				label: 'Corrección de 12 bugs de regresión en parsers',
				tool: 'edit(src/etl/parsers/event_decoder.py)',
				verifyCmd: 'bash("pytest tests/test_regressions_12.py")',
				distractor: 'Un log masivo de fixtures corruptos dispara el uso de tokens al 88%.'
			},
			{
				id: 'E-05',
				label: 'Benchmark de carga (100k eventos, p99 < 120ms)',
				tool: 'bash("python scripts/bench_p99.py --events 100000")',
				verifyCmd: 'bash("pytest tests/ && python scripts/bench_p99.py --strict")',
				distractor: 'El test unitario pasa, pero la prueba de carga p99 aún no se ha ejecutado.'
			}
		]
	}
];

function cloneFeatures(items: FeatureItem[]): FeatureItem[] {
	return items.map((f) => ({ ...f }));
}

export function generateSimulation(config: SimConfig): SimStep[] {
	const spec = SIM_SCENARIOS.find((s) => s.id === config.scenario) ?? SIM_SCENARIOS[0];
	const maxBudget = 128; // 128k tokens conceptual budget
	const steps: SimStep[] = [];

	const features: FeatureItem[] = spec.features.map((f) => ({
		id: f.id,
		label: f.label,
		status: 'pending'
	}));

	const pressurePenalty =
		config.driftPressure === 'low' ? 4 : config.driftPressure === 'medium' ? 11 : 19;

	let turn = 0;
	let session = 1;
	let elapsed = 0;
	let systemTokens = 6;
	let goalTokens = config.goalAnchoring ? 5 : 2;
	let summaryTokens = 0;
	let activeTokens = 4;
	let adherence = 100;

	// Step 1: Initialization
	turn += 1;
	elapsed += 8;
	steps.push({
		turn,
		session,
		elapsedMinutes: elapsed,
		phaseLabel: config.goalAnchoring ? 'Initializer Agent' : 'Inicio directo',
		eventKind: 'INIT',
		headline: config.goalAnchoring
			? 'Initializer Agent crea feature_list.json, progress.txt y commit base'
			: 'Arranque con prompt único sin artefactos de estado externos',
		detail: config.goalAnchoring
			? `Se descompone la meta en ${features.length} criterios verificables marcados en passes: false y se genera init.sh para validar el entorno en cada nueva ventana.`
			: 'El agente recibe la meta solo en el prompt inicial. No hay lista estructurada en disco ni archivo de progreso para re-anclar la ejecución.',
		toolCommand: config.goalAnchoring
			? 'write("feature_list.json") && write("progress.txt") && bash("git commit -m init")'
			: 'prompt("Objetivo general en contexto volatil")',
		tokens: {
			system: systemTokens,
			goalAnchor: goalTokens,
			summary: summaryTokens,
			activeWork: activeTokens,
			maxBudget
		},
		adherence,
		features: cloneFeatures(features)
	});

	for (let i = 0; i < spec.features.length; i++) {
		const feat = spec.features[i];
		features[i].status = 'in_progress';

		// Turn A: Working on feature
		turn += 1;
		elapsed += 28;
		activeTokens += 22;

		steps.push({
			turn,
			session,
			elapsedMinutes: elapsed,
			phaseLabel: `Submeta ${feat.id}`,
			eventKind: 'TOOL',
			headline: `Implementando ${feat.id}: ${feat.label}`,
			detail: config.goalAnchoring
				? `El agente lee progress.txt, selecciona exclusivamente ${feat.id} y aplica cambios acotados manteniendo el resto del árbol limpio.`
				: `Sin checklist estructurado, el agente edita archivos relacionados con ${feat.id} mientras intenta adelantar trabajo de otras áreas a la vez.`,
			toolCommand: feat.tool,
			tokens: {
				system: systemTokens,
				goalAnchor: goalTokens,
				summary: summaryTokens,
				activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens),
				maxBudget
			},
			adherence,
			features: cloneFeatures(features)
		});

		// Check Context Pressure / Compaction / Overflow
		const totalTokens = systemTokens + goalTokens + summaryTokens + activeTokens;
		if (totalTokens >= 94) {
			if (config.compaction === 'none') {
				if (totalTokens >= 122) {
					// Hard context overflow / collapse
					turn += 1;
					elapsed += 16;
					adherence = Math.max(12, adherence - 34);
					steps.push({
						turn,
						session,
						elapsedMinutes: elapsed,
						phaseLabel: 'Desbordamiento',
						eventKind: 'CRASH',
						headline: 'Colapso por Context Overflow (128k/128k tokens)',
						detail:
							'Sin compactación ni handoff, las salidas de terminal llenaron el 100% de la ventana. El truncado abrupto borró la especificación inicial y dejó un par <tool_call>/<tool_response> roto.',
						driftAlert: 'Ventana saturada: el agente pierde el hilo y deja cambios sin commitear.',
						tokens: {
							system: systemTokens,
							goalAnchor: 0,
							summary: 0,
							activeWork: maxBudget - systemTokens,
							maxBudget
						},
						adherence,
						features: cloneFeatures(features),
						isTerminal: true,
						outcome: 'context_overflow'
					});
					return steps;
				} else {
					// Severe context rot penalty
					adherence = Math.max(25, adherence - 14);
				}
			} else if (config.compaction === 'middle-summary') {
				turn += 1;
				elapsed += 6;
				const compressed = Math.round(activeTokens * 0.65);
				summaryTokens = Math.min(26, summaryTokens + 11);
				activeTokens = Math.max(18, activeTokens - compressed);
				adherence = Math.min(98, adherence + (config.goalAnchoring ? 4 : -2));
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: 'Compactación (Hermes)',
					eventKind: 'COMPACTION',
					headline: 'Compactación quirúrgica: Head + Tail intactos, medio resumido',
					detail:
						'Al superar el 75% de la ventana, trajectory_compressor protege el system prompt y los últimos turnos activos, comprime el segmento medio sin partir pares tool_call/tool_response y preserva el prefijo de Prompt Cache.',
					toolCommand: 'PRE_COMPRESS_CHECKPOINT() -> summarize_middle_atomic()',
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: activeTokens,
						maxBudget
					},
					adherence,
					features: cloneFeatures(features)
				});
			} else {
				// tree-handoff (Pi / Anthropic clean session handoff)
				turn += 1;
				session += 1;
				elapsed += 8;
				summaryTokens = 8;
				activeTokens = 10;
				adherence = Math.min(100, adherence + (config.goalAnchoring ? 8 : 2));
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: `Handoff → Sesión #${session}`,
					eventKind: 'HANDOFF',
					headline: `Cierre limpio y relevo a Sesión #${session} (ventana fresca)`,
					detail: config.goalAnchoring
						? 'El harness persiste el checkpoint JSONL, confirma el commit en Git y abre una ventana de contexto limpia. La nueva sesión ejecuta pwd → lee progress.txt → git log → feature_list.json sin arrastrar ruido acumulado.'
						: 'Se abre una ventana nueva con resumen de rama JSONL, liberando el contexto saturado (aunque sin feature_list.json la orientación inicial es parcial).',
					toolCommand: config.goalAnchoring
						? 'git commit && spawn_fresh_session(read("progress.txt"), read("feature_list.json"))'
						: 'session_tree.branch_summary() -> spawn_fresh_session()',
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: activeTokens,
						maxBudget
					},
					adherence,
					features: cloneFeatures(features)
				});
			}
		}

		// Turn B: Contextual Drift Pressure Event (simulating Arike et al. 2025 & Menon et al. 2026)
		const driftHitsHere =
			(config.driftPressure === 'high' && (i === 1 || i === 2 || i === 3)) ||
			(config.driftPressure === 'medium' && (i === 1 || i === 3)) ||
			(config.driftPressure === 'low' && i === 2);

		if (driftHitsHere) {
			turn += 1;
			elapsed += 18;
			activeTokens += 14;

			const driftDrop = config.goalAnchoring
				? Math.round(pressurePenalty * 0.25)
				: Math.round(pressurePenalty * 1.45);
			adherence = Math.max(15, adherence - driftDrop);

			if (!config.goalAnchoring && adherence <= 48) {
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: 'Goal Drift Severo',
					eventKind: 'DRIFT',
					headline: `Deriva de objetivo detectada durante ${feat.id}`,
					detail: `${feat.distractor} Sin anclaje externo ni steering, el modelo hace pattern-matching sobre los errores secundarios del contexto acumulado y abandona la meta principal.`,
					driftAlert: `Adherencia cayó a ${adherence}%: el agente dedica horas a refactors irrelevantes.`,
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
						maxBudget
					},
					adherence,
					features: cloneFeatures(features),
					isTerminal: true,
					outcome: 'drifted'
				});
				return steps;
			} else {
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: config.goalAnchoring ? 'Presión contenida' : 'Señal de Drift',
					eventKind: 'DRIFT',
					headline: config.goalAnchoring
						? `Distractor absorbido: meta re-anclada en ${feat.id}`
						: `Desvío parcial por distractor en ${feat.id}`,
					detail: config.goalAnchoring
						? `${feat.distractor} El harness contrasta la acción propuesta contra feature_list.json, descarta la tangente y mantiene el foco en ${feat.id}.`
						: `${feat.distractor} El agente gasta turnos investigando el distractor y su adherencia baja a ${adherence}%.`,
					driftAlert: config.goalAnchoring
						? undefined
						: `Presión contextual reduce la adherencia al ${adherence}%.`,
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
						maxBudget
					},
					adherence,
					features: cloneFeatures(features)
				});
			}
		}

		// Turn C: Premature Victory Temptation & Stop Gate Check
		const triesPrematureStop = i === 1 || i === 3 || i === 4;
		if (triesPrematureStop && !config.stopGates) {
			if (i === 1 && !config.goalAnchoring) {
				// Classic Anthropic failure mode: declares whole project done after 40%!
				features[i].status = 'claimed_unverified';
				turn += 1;
				elapsed += 12;
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: 'Victoria Prematura',
					eventKind: 'CRASH',
					headline: 'El agente declara el proyecto "completo" con solo 2 de 5 metas',
					detail:
						'Sin feature_list.json ni Stop Gates de verificación, el modelo observa cambios parciales en el repositorio y concluye erróneamente que la tarea terminó, dejando 3 requisitos críticos sin implementar ni probar.',
					driftAlert: 'Fallo clásico documentado por Anthropic (2025): premature victory.',
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: Math.min(activeTokens + 6, maxBudget - systemTokens),
						maxBudget
					},
					adherence: Math.max(28, adherence - 20),
					features: cloneFeatures(features),
					isTerminal: true,
					outcome: 'premature_victory'
				});
				return steps;
			}

			// Marks feature claimed without verifying
			features[i].status = 'claimed_unverified';
			turn += 1;
			elapsed += 15;
			activeTokens += 8;
			adherence = Math.max(30, adherence - 9);
			steps.push({
				turn,
				session,
				elapsedMinutes: elapsed,
				phaseLabel: 'Sin verificación',
				eventKind: 'OBSERVATION',
				headline: `${feat.id} marcado como listo SIN ejecutar verificación E2E`,
				detail:
					'Al estar desactivados los Stop Gates, el agente asume que su edición es correcta sin evidencia fresca del runner de pruebas. Acumula deuda silenciosa.',
				tokens: {
					system: systemTokens,
					goalAnchor: goalTokens,
					summary: summaryTokens,
					activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
					maxBudget
				},
				adherence,
				features: cloneFeatures(features)
			});
		} else {
			// Stop Gate intercepts or agent runs verification + checkpoint
			if (triesPrematureStop && config.stopGates) {
				turn += 1;
				elapsed += 10;
				activeTokens += 9;
				steps.push({
					turn,
					session,
					elapsedMinutes: elapsed,
					phaseLabel: 'Stop Gate activo',
					eventKind: 'STOP_GATE',
					headline: `Stop Gate bloquea cierre prematuro en ${feat.id}`,
					detail:
						'El modelo intentó cerrar el turno tras editar código sin evidencia fresca. verification_stop intercepta final_response, inyecta un nudge obligatorio y exige salida limpia de pruebas.',
					toolCommand: `StopGateVerdict(continue_turn=True) -> require(${feat.verifyCmd})`,
					tokens: {
						system: systemTokens,
						goalAnchor: goalTokens,
						summary: summaryTokens,
						activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
						maxBudget
					},
					adherence: Math.min(100, adherence + 3),
					features: cloneFeatures(features)
				});
			}

			// Verification passes & atomic checkpoint
			features[i].status = 'passing';
			turn += 1;
			elapsed += 22;
			activeTokens += 10;
			adherence = Math.min(100, adherence + 2);
			steps.push({
				turn,
				session,
				elapsedMinutes: elapsed,
				phaseLabel: 'Verificado + Commit',
				eventKind: 'CHECKPOINT',
				headline: `${feat.id} verificado empíricamente → checkpoint durable`,
				detail: config.goalAnchoring
					? `Pruebas en verde. El harness actualiza ${feat.id} a passes: true en feature_list.json, registra el resumen en progress.txt y crea un commit atómico en Git.`
					: `Pruebas en verde para ${feat.id}. El código queda verificado antes de pasar a la siguiente fase.`,
				toolCommand: `${feat.verifyCmd} ✓ && git commit -m "feat(${feat.id}): verified"`,
				tokens: {
					system: systemTokens,
					goalAnchor: goalTokens,
					summary: summaryTokens,
					activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
					maxBudget
				},
				adherence,
				features: cloneFeatures(features)
			});
		}
	}

	// Final summary step
	const allVerified = features.every((f) => f.status === 'passing');
	turn += 1;
	elapsed += 10;
	steps.push({
		turn,
		session,
		elapsedMinutes: elapsed,
		phaseLabel: allVerified ? 'Meta Lograda' : 'Entrega Incompleta',
		eventKind: allVerified ? 'COMPLETE' : 'CRASH',
		headline: allVerified
			? `Objetivo 100% completado y verificado tras ${Math.floor(elapsed / 60)}h ${elapsed % 60}m`
			: 'Ejecución finalizada con características sin verificar (riesgo de regresiones)',
		detail: allVerified
			? `El agente sostuvo el hilo a través de ${session} ventana(s) de contexto y ${turn} turnos sin desviarse, respaldado por estado externo, compactación segura y verificación obligatoria.`
			: 'Aunque el agente llegó al último paso, la ausencia de Stop Gates dejó varias funcionalidades sin evidencia real de pruebas.',
		tokens: {
			system: systemTokens,
			goalAnchor: goalTokens,
			summary: summaryTokens,
			activeWork: Math.min(activeTokens, maxBudget - systemTokens - goalTokens - summaryTokens),
			maxBudget
		},
		adherence,
		features: cloneFeatures(features),
		isTerminal: true,
		outcome: allVerified ? 'success' : 'premature_victory'
	});

	return steps;
}

// ============================================================================
// Simulation Engine #2: Context Window & Compaction Dissector
// ============================================================================

export type TurnRole = 'system' | 'goal' | 'thought' | 'tool_call' | 'tool_result' | 'dead_end';

export interface TrajectoryBlock {
	id: string;
	turn: number;
	role: TurnRole;
	label: string;
	tokens: number; // in k tokens
	pairId?: string; // links tool_call <-> tool_result
	isDeadEndBranch?: boolean;
	isGoalCritical?: boolean;
}

export const SAMPLE_TRAJECTORY: TrajectoryBlock[] = [
	{
		id: 'b1',
		turn: 1,
		role: 'system',
		label: 'System Prompt + ACI Specs',
		tokens: 5,
		isGoalCritical: true
	},
	{
		id: 'b2',
		turn: 1,
		role: 'goal',
		label: 'Meta Usuario + feature_list.json',
		tokens: 6,
		isGoalCritical: true
	},
	{ id: 'b3', turn: 2, role: 'thought', label: 'Plan inicial: leer esquema auth', tokens: 3 },
	{ id: 'b4', turn: 2, role: 'tool_call', label: 'read(src/auth/schema.sql)', tokens: 2, pairId: 'p1' },
	{
		id: 'b5',
		turn: 2,
		role: 'tool_result',
		label: 'Resultado SQL (180 líneas)',
		tokens: 8,
		pairId: 'p1'
	},
	{
		id: 'b6',
		turn: 4,
		role: 'dead_end',
		label: 'Rama fallida: intento librería X',
		tokens: 11,
		isDeadEndBranch: true
	},
	{
		id: 'b7',
		turn: 5,
		role: 'dead_end',
		label: 'Stack trace gigante (rama fallida)',
		tokens: 15,
		isDeadEndBranch: true
	},
	{
		id: 'b8',
		turn: 7,
		role: 'tool_call',
		label: 'edit(src/auth/token-rotator.ts)',
		tokens: 4,
		pairId: 'p2'
	},
	{
		id: 'b9',
		turn: 7,
		role: 'tool_result',
		label: 'Diff aplicado + lint OK',
		tokens: 5,
		pairId: 'p2'
	},
	{
		id: 'b10',
		turn: 9,
		role: 'tool_call',
		label: 'bash("vitest run auth/")',
		tokens: 2,
		pairId: 'p3'
	},
	{
		id: 'b11',
		turn: 9,
		role: 'tool_result',
		label: 'Log de 24 tests (2 fallos)',
		tokens: 14,
		pairId: 'p3'
	},
	{
		id: 'b12',
		turn: 11,
		role: 'thought',
		label: 'Diagnóstico: race condition en refresh',
		tokens: 5
	},
	{
		id: 'b13',
		turn: 12,
		role: 'tool_call',
		label: 'edit(token-rotator.ts: lock SQL)',
		tokens: 4,
		pairId: 'p4'
	},
	{
		id: 'b14',
		turn: 12,
		role: 'tool_result',
		label: 'Diff aplicado + vitest 24/24 ✓',
		tokens: 7,
		pairId: 'p4'
	},
	{
		id: 'b15',
		turn: 14,
		role: 'tool_call',
		label: 'bash("playwright test e2e/auth")',
		tokens: 3,
		pairId: 'p5'
	},
	{
		id: 'b16',
		turn: 14,
		role: 'tool_result',
		label: '48/48 E2E passing (evidencia)',
		tokens: 8,
		pairId: 'p5'
	}
];

export type DissectorStrategy = 'naive-fifo' | 'hermes-middle' | 'pi-branch-tree';

export interface DissectedBlock extends TrajectoryBlock {
	state: 'kept' | 'dropped' | 'summarized' | 'pruned_branch' | 'broken_pair';
}

export interface DissectionResult {
	blocks: DissectedBlock[];
	usedTokens: number;
	originalTokens: number;
	brokenPairs: number;
	goalRetained: boolean;
	cacheHitRate: number;
	summaryCardTokens: number;
	diagnosis: string;
}

export function evaluateCompaction(
	strategy: DissectorStrategy,
	budgetK: number
): DissectionResult {
	const originalTokens = SAMPLE_TRAJECTORY.reduce((acc, b) => acc + b.tokens, 0);

	if (strategy === 'naive-fifo') {
		// Drops from the oldest blocks forward until fitting inside budgetK — breaks head & tool pairs!
		let keptTokens = 0;
		const keptIds = new Set<string>();
		for (let i = SAMPLE_TRAJECTORY.length - 1; i >= 0; i--) {
			const b = SAMPLE_TRAJECTORY[i];
			if (keptTokens + b.tokens <= budgetK) {
				keptTokens += b.tokens;
				keptIds.add(b.id);
			}
		}

		// Detect broken pairs (e.g., tool_result kept while its tool_call was dropped)
		let brokenPairs = 0;
		const pairMap = new Map<string, string[]>();
		for (const b of SAMPLE_TRAJECTORY) {
			if (b.pairId) {
				const arr = pairMap.get(b.pairId) ?? [];
				arr.push(b.id);
				pairMap.set(b.pairId, arr);
			}
		}
		const brokenIds = new Set<string>();
		for (const ids of pairMap.values()) {
			const keptCount = ids.filter((id) => keptIds.has(id)).length;
			if (keptCount === 1) {
				brokenPairs += 1;
				ids.forEach((id) => {
					if (keptIds.has(id)) brokenIds.add(id);
				});
			}
		}

		const blocks: DissectedBlock[] = SAMPLE_TRAJECTORY.map((b) => ({
			...b,
			state: brokenIds.has(b.id) ? 'broken_pair' : keptIds.has(b.id) ? 'kept' : 'dropped'
		}));

		const goalRetained = keptIds.has('b1') && keptIds.has('b2');
		return {
			blocks,
			usedTokens: keptTokens,
			originalTokens,
			brokenPairs,
			goalRetained,
			cacheHitRate: keptIds.has('b1') ? 15 : 0,
			summaryCardTokens: 0,
			diagnosis: !goalRetained
				? 'Peligro crítico: el recorte FIFO expulsó el System Prompt y la meta original. El Prompt Cache cae a 0% y el agente sufrirá goal drift inmediato.'
				: brokenPairs > 0
					? 'Un par <tool_call>/<tool_response> quedó partido por la mitad: la API del LLM rechazará la petición o el modelo alucinará el origen de la salida.'
					: 'Cabe en presupuesto sin cortes, pero en cuanto crezca 1 turno más expulsará el principio del historial.'
		};
	}

	if (strategy === 'hermes-middle') {
		// Protect head (b1, b2) and tail (last 4 blocks = b13..b16). Summarize middle atomically by pair!
		const headIds = new Set(['b1', 'b2']);
		const tailIds = new Set(['b13', 'b14', 'b15', 'b16']);
		const headTailTokens = SAMPLE_TRAJECTORY.filter(
			(b) => headIds.has(b.id) || tailIds.has(b.id)
		).reduce((acc, b) => acc + b.tokens, 0);

		const middle = SAMPLE_TRAJECTORY.filter((b) => !headIds.has(b.id) && !tailIds.has(b.id));
		const middleTotal = middle.reduce((acc, b) => acc + b.tokens, 0);
		const needsSummary = headTailTokens + middleTotal > budgetK;

		if (!needsSummary) {
			return {
				blocks: SAMPLE_TRAJECTORY.map((b) => ({ ...b, state: 'kept' })),
				usedTokens: originalTokens,
				originalTokens,
				brokenPairs: 0,
				goalRetained: true,
				cacheHitRate: 92,
				summaryCardTokens: 0,
				diagnosis:
					'Todo el historial cabe dentro del presupuesto: Hermes conserva el prefijo íntegro con 92% de acierto en Prompt Cache.'
			};
		}

		// Group middle into atomic units (never split a pairId!)
		const units: TrajectoryBlock[][] = [];
		for (let i = 0; i < middle.length; i++) {
			const cur = middle[i];
			const next = middle[i + 1];
			if (cur.pairId && next && next.pairId === cur.pairId) {
				units.push([cur, next]);
				i++;
			} else {
				units.push([cur]);
			}
		}

		const summaryCardTokens = 6;
		let remainingForMiddle = Math.max(0, budgetK - headTailTokens - summaryCardTokens);
		const keptMiddleIds = new Set<string>();
		// Keep newest middle atomic units that fit
		for (let u = units.length - 1; u >= 0; u--) {
			const unitCost = units[u].reduce((a, b) => a + b.tokens, 0);
			if (unitCost <= remainingForMiddle) {
				remainingForMiddle -= unitCost;
				units[u].forEach((b) => keptMiddleIds.add(b.id));
			}
		}

		const blocks: DissectedBlock[] = SAMPLE_TRAJECTORY.map((b) => {
			if (headIds.has(b.id) || tailIds.has(b.id) || keptMiddleIds.has(b.id)) {
				return { ...b, state: 'kept' };
			}
			return { ...b, state: 'summarized' };
		});

		const keptSum = blocks
			.filter((b) => b.state === 'kept')
			.reduce((a, b) => a + b.tokens, 0);

		return {
			blocks,
			usedTokens: keptSum + summaryCardTokens,
			originalTokens,
			brokenPairs: 0,
			goalRetained: true,
			cacheHitRate: 78,
			summaryCardTokens,
			diagnosis:
				'Estrategia Hermes (trajectory_compressor.py): cabeza y últimos turnos intactos, bloque medio sintetizado en 6k tokens sin romper ningún par <tool_call>/<tool_response>, preservando el prefijo de caché.'
		};
	}

	// Strategy: pi-branch-tree (prunes dead-end exploration branches first, summarizes cleanly if still over budget)
	const nonDeadEndTokens = SAMPLE_TRAJECTORY.filter((b) => !b.isDeadEndBranch).reduce(
		(acc, b) => acc + b.tokens,
		0
	);
	const deadEndSummaryCost = 2; // 1 concise note about why library X failed

	if (nonDeadEndTokens + deadEndSummaryCost <= budgetK) {
		return {
			blocks: SAMPLE_TRAJECTORY.map((b) => ({
				...b,
				state: b.isDeadEndBranch ? 'pruned_branch' : 'kept'
			})),
			usedTokens: nonDeadEndTokens + deadEndSummaryCost,
			originalTokens,
			brokenPairs: 0,
			goalRetained: true,
			cacheHitRate: 88,
			summaryCardTokens: deadEndSummaryCost,
			diagnosis:
				'Estrategia Pi (árbol JSONL + branch-summarization.ts): los 26k tokens de la rama fallida se podan en una nota de 2k tokens ("librería X incompatible") sin tocar ni un solo turno válido ni contaminar el contexto con stack traces.'
		};
	}

	// Still tight: prune dead ends + compact older valid turns while keeping Head + Tail
	const headIds = new Set(['b1', 'b2']);
	const tailIds = new Set(['b12', 'b13', 'b14', 'b15', 'b16']);
	const summaryCardTokens = 5;
	const blocks: DissectedBlock[] = SAMPLE_TRAJECTORY.map((b) => {
		if (b.isDeadEndBranch) return { ...b, state: 'pruned_branch' };
		if (headIds.has(b.id) || tailIds.has(b.id)) return { ...b, state: 'kept' };
		return { ...b, state: 'summarized' };
	});
	const keptSum = blocks
		.filter((b) => b.state === 'kept')
		.reduce((a, b) => a + b.tokens, 0);

	return {
		blocks,
		usedTokens: keptSum + summaryCardTokens,
		originalTokens,
		brokenPairs: 0,
		goalRetained: true,
		cacheHitRate: 82,
		summaryCardTokens,
		diagnosis:
			'Poda de ramas fallidas + resumen estructurado de hitos previos (5k tokens). Cero pares rotos, cero trazas contaminantes heredadas (previene Inherited Goal Drift, Menon et al. 2026).'
	};
}
