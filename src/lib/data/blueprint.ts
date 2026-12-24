export interface BlueprintStage {
	level: number;
	codeName: string;
	title: string;
	durationCap: string;
	solvesFailure: string;
	inspiredBy: string;
	explanation: string;
	keyAdditions: string[];
	scores: {
		horizon: number; // 0-100
		recovery: number;
		antiDrift: number;
		verification: number;
		costControl: number;
	};
	code: { line: string; added?: boolean }[];
}

export const BLUEPRINT_STAGES: BlueprintStage[] = [
	{
		level: 1,
		codeName: 'Nivel 01 · ReAct Mínimo',
		title: 'El bucle base de 20 líneas',
		durationCap: '2 – 5 minutos',
		solvesFailure: 'Supera las respuestas de un solo turno (one-shot) permitiendo interactuar con herramientas.',
		inspiredBy: 'ReAct (Yao et al., 2022)',
		explanation:
			'Todo agente autónomo nace con un simple bucle while: enviar mensajes al modelo, ejecutar los tool_calls devueltos, anexar los resultados y repetir hasta que el modelo deje de pedir herramientas.',
		keyAdditions: [
			'Ciclo cerrado Modelo ↔ Entorno',
			'Despacho básico de herramientas (read, edit, bash)',
			'Condición de salida ingenua (sin tool_calls)'
		],
		scores: { horizon: 18, recovery: 5, antiDrift: 15, verification: 10, costControl: 20 },
		code: [
			{ line: 'async function runAgent(goal: string) {' },
			{ line: '  const messages = [' },
			{ line: '    { role: "system", content: SYSTEM_PROMPT },' },
			{ line: '    { role: "user", content: goal }' },
			{ line: '  ];' },
			{ line: '  while (true) {', added: true },
			{ line: '    const reply = await llm.generate(messages, { tools: TOOLS });', added: true },
			{ line: '    messages.push(reply);', added: true },
			{ line: '    if (reply.toolCalls.length === 0) return reply.text;', added: true },
			{ line: '    for (const call of reply.toolCalls) {', added: true },
			{ line: '      const out = await executeTool(call.name, call.args);', added: true },
			{ line: '      messages.push({ role: "tool", callId: call.id, content: out });', added: true },
			{ line: '    }', added: true },
			{ line: '  }', added: true },
			{ line: '}' }
		]
	},
	{
		level: 2,
		codeName: 'Nivel 02 · ACI + Límites',
		title: 'Interfaz Agente-Computadora y truncado seguro',
		durationCap: '15 – 30 minutos',
		solvesFailure: 'Evita que un stack trace gigante sature el contexto o que ediciones ciegas rompan la sintaxis.',
		inspiredBy: 'SWE-agent (NeurIPS 2024) · Pi tools/truncate.ts',
		explanation:
			'En lugar de volcar salidas crudas al prompt, cada herramienta aplica truncado inteligente con volcado a archivo temporal, timeouts estrictos, cola de mutación y validación sintáctica antes de escribir.',
		keyAdditions: [
			'Truncado acotado + spill a disco para logs largos',
			'Auto-linting antes de confirmar ediciones de código',
			'Presupuesto máximo de iteraciones y timeouts por comando'
		],
		scores: { horizon: 38, recovery: 15, antiDrift: 30, verification: 35, costControl: 48 },
		code: [
			{ line: 'async function runAgent(goal: string, maxTurns = 40) {' },
			{ line: '  const messages = initPrompt(MINIMAL_ACI_PROMPT, goal);' },
			{ line: '  for (let turn = 0; turn < maxTurns; turn++) {' },
			{ line: '    const reply = await llm.generate(messages, { tools: ACI });' },
			{ line: '    messages.push(reply);' },
			{ line: '    if (reply.toolCalls.length === 0) return reply.text;' },
			{ line: '    for (const call of reply.toolCalls) {' },
			{ line: '      const raw = await execWithTimeout(call, { ms: 60_000 });', added: true },
			{ line: '      const safe = truncateAndSpill(raw, { maxChars: 12_000 });', added: true },
			{ line: '      messages.push({ role: "tool", callId: call.id, content: safe });', added: true },
			{ line: '    }' },
			{ line: '  }' },
			{ line: '}' }
		]
	},
	{
		level: 3,
		codeName: 'Nivel 03 · Estado Durable',
		title: 'Memoria externa, checkpoints y feature_list.json',
		durationCap: '1 – 2 horas',
		solvesFailure: 'Resuelve la pérdida de avance tras caídas y el intento de resolver proyectos enteros de golpe.',
		inspiredBy: 'Anthropic Harness (Nov 2025) · Pi Durable & SessionManager',
		explanation:
			'La verdad del proyecto vive fuera del LLM: un log append-only (JSONL/SQLite) persiste cada turno antes de continuar, mientras feature_list.json, progress.txt y commits atómicos en Git anclan el avance incremental.',
		keyAdditions: [
			'Initializer phase: descompone la meta en feature_list.json (passes: false)',
			'Persistencia atómica de cada turno y tool_result en almacenamiento durable',
			'Protocolo de arranque: leer progress.txt + git log + siguiente feature pendiente'
		],
		scores: { horizon: 65, recovery: 84, antiDrift: 66, verification: 52, costControl: 62 },
		code: [
			{ line: 'async function runDurable(store: DurableStore, goal: string) {' },
			{ line: '  await ensureInit(store, goal); // feature_list.json + progress.txt', added: true },
			{ line: '  const state = await store.resumeOrCreate(); // crash recovery', added: true },
			{ line: '  while (hasPendingFeatures("feature_list.json")) {', added: true },
			{ line: '    const reply = await llm.generate(state.messages, { tools: ACI });' },
			{ line: '    await store.commitTurn(reply); // persiste ANTES de actuar', added: true },
			{ line: '    if (reply.toolCalls.length === 0) break;' },
			{ line: '    for (const call of reply.toolCalls) {' },
			{ line: '      const safe = truncateAndSpill(await execWithTimeout(call));' },
			{ line: '      await store.commitToolResult(call.id, safe);', added: true },
			{ line: '    }' },
			{ line: '  }' },
			{ line: '}' }
		]
	},
	{
		level: 4,
		codeName: 'Nivel 04 · Compactación y Handoff',
		title: 'Memoria virtual, caché y relevo limpio de ventanas',
		durationCap: '3 – 5 horas',
		solvesFailure: 'Elimina el context rot, evita romper pares tool_call/tool_result y permite sesiones ilimitadas.',
		inspiredBy: 'MemGPT (2023) · Hermes trajectory_compressor.py · Pi branch-summarization.ts',
		explanation:
			'Cuando el contexto cruza el 75% del presupuesto, el harness compacta quirúrgicamente (protegiendo cabeza + cola y pares atómicos) o ejecuta un handoff limpio hacia una nueva sesión que relee solo el estado verificado.',
		keyAdditions: [
			'Checkpoint de memoria (PRE_COMPRESS) antes de compactar',
			'Compresión atómica que nunca parte <tool_call>/<tool_response>',
			'Poda de ramas fallidas y handoff limpio entre ventanas de contexto'
		],
		scores: { horizon: 88, recovery: 92, antiDrift: 82, verification: 64, costControl: 88 },
		code: [
			{ line: 'async function runLongHorizon(store: DurableStore, goal: string) {' },
			{ line: '  await ensureInit(store, goal);' },
			{ line: '  const state = await store.resumeOrCreate();' },
			{ line: '  while (hasPendingFeatures("feature_list.json")) {' },
			{ line: '    if (estimateTokens(state.messages) > BUDGET * 0.75) {', added: true },
			{ line: '      await memory.preCompressCheckpoint(state);', added: true },
			{ line: '      state.messages = compactHeadTailAndPairs(state.messages);', added: true },
			{ line: '      // Opcional: git commit + spawnFreshSession(progress.txt)', added: true },
			{ line: '    }', added: true },
			{ line: '    const reply = await llm.generate(state.messages, { tools: ACI });' },
			{ line: '    await store.commitTurn(reply);' },
			{ line: '    if (reply.toolCalls.length === 0) break;' },
			{ line: '    await runToolBatchAndCommit(store, reply.toolCalls);' },
			{ line: '  }' },
			{ line: '}' }
		]
	},
	{
		level: 5,
		codeName: 'Nivel 05 · Stop Gates & Steering',
		title: 'Verificación obligatoria, anti-bucles y supervisión de drift',
		durationCap: '6 – 24+ horas',
		solvesFailure: 'Erradica victorias prematuras, bucles repetitivos y deriva silenciosa por presión contextual.',
		inspiredBy: 'Hermes turn_stop_gates.py & repetition_guard.py · Shen et al. (2026) Steering Agent',
		explanation:
			'Antes de aceptar que el agente terminó, el harness evalúa puertas de parada basadas en evidencia empírica (tests, LSP, navegador E2E). Además, un guard corta bucles degenerativos y un supervisor detecta drift sobre la meta global.',
		keyAdditions: [
			'repetition_guard: aborta y sanitiza salidas repetitivas antes de contaminar el historial',
			'verification_stop: bloquea respuestas finales tras editar código sin tests frescos',
			'Steering / Drift Check: evalúa alineación con la meta global y redirige en vuelo'
		],
		scores: { horizon: 98, recovery: 96, antiDrift: 95, verification: 97, costControl: 92 },
		code: [
			{ line: 'async function runHarness(store: DurableStore, goal: string) {' },
			{ line: '  await ensureInit(store, goal);' },
			{ line: '  const state = await store.resumeOrCreate();' },
			{ line: '  while (hasPendingFeatures("feature_list.json")) {' },
			{ line: '    await maybeCompactOrHandoff(store, state);' },
			{ line: '    const reply = await llm.generate(state.messages, { tools: ACI });' },
			{ line: '    if (isRepetitionLoop(reply.text)) {', added: true },
			{ line: '      await store.recordInterrupted(); continue;', added: true },
			{ line: '    }', added: true },
			{ line: '    await store.commitTurn(reply);' },
			{ line: '    if (reply.toolCalls.length === 0) {' },
			{ line: '      const gate = evaluateStopGates(state); // tests + LSP', added: true },
			{ line: '      if (gate.continueTurn) {', added: true },
			{ line: '        state.pushUserNudge(gate.nudge); continue;', added: true },
			{ line: '      }', added: true },
			{ line: '      break;' },
			{ line: '    }' },
			{ line: '    await runToolBatchAndCommit(store, reply.toolCalls);' },
			{ line: '    await steeringSupervisor.checkGoalDrift(goal, state);', added: true },
			{ line: '  }' },
			{ line: '}' }
		]
	}
];
