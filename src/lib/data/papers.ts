export type PaperCategory = 'foundations' | 'interfaces' | 'drift' | 'harnesses';

export interface ResearchPaper {
	id: string;
	shortName: string;
	title: string;
	authors: string;
	year: number;
	month: string;
	venue: string;
	arxivId: string;
	url: string;
	category: PaperCategory;
	problemSolved: string;
	keyFinding: string;
	metricHighlight: string;
	architecturalImpact: string;
	usedBy: string[];
}

export const PAPER_CATEGORIES: { id: 'all' | PaperCategory; label: string }[] = [
	{ id: 'all', label: 'Todos (14)' },
	{ id: 'foundations', label: 'Fundamentos y Memoria' },
	{ id: 'interfaces', label: 'ACI, CodeAct y SDKs' },
	{ id: 'drift', label: 'Goal Drift y Fallos de Largo Horizonte' },
	{ id: 'harnesses', label: 'Harnesses Multi-Hora y Steering' }
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
	{
		id: 'react-2022',
		shortName: 'ReAct',
		title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
		authors: 'Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao',
		year: 2022,
		month: 'Oct 2022 · ICLR 2023',
		venue: 'ICLR 2023',
		arxivId: 'arXiv:2210.03629',
		url: 'https://arxiv.org/abs/2210.03629',
		category: 'foundations',
		problemSolved:
			'Chain-of-Thought puro alucina hechos porque no consulta el exterior; actuar sin trazas de razonamiento pierde el plan ante excepciones.',
		keyFinding:
			'Intercalar trazas de razonamiento (Thought) con acciones ejecutables (Action) y observaciones reales (Observation) crea una sinergia que reduce alucinaciones y permite replanificar ante fallos.',
		metricHighlight: '+34% éxito absoluto en ALFWorld y +10% en WebShop frente a RL/imitación',
		architecturalImpact:
			'Establece el bucle base universal (Pensar → Llamar Tool → Observar) sobre el que se construyen Pi, Hermes, OpenHands y SWE-agent.',
		usedBy: ['Pi', 'Hermes', 'OpenHands', 'SWE-agent']
	},
	{
		id: 'reflexion-2023',
		shortName: 'Reflexion',
		title: 'Reflexion: Language Agents with Verbal Reinforcement Learning',
		authors: 'Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao',
		year: 2023,
		month: 'Mar 2023 · NeurIPS 2023',
		venue: 'NeurIPS 2023',
		arxivId: 'arXiv:2303.11366',
		url: 'https://arxiv.org/abs/2303.11366',
		category: 'foundations',
		problemSolved:
			'Actualizar pesos del modelo mediante RL tradicional tras cada error es inviable en tiempo de ejecución.',
		keyFinding:
			'Los agentes pueden aprender por ensayo y error sin tocar pesos: convierten fallos de compilación o pruebas en reflexiones verbales guardadas en un búfer de memoria episódica para el siguiente intento.',
		metricHighlight: '91% pass@1 en HumanEval frente a 80% del GPT-4 base',
		architecturalImpact:
			'Funda la auto-corrección basada en evidencia de tests y memoria episódica de errores, hoy visible en notas de progreso y stop gates de verificación.',
		usedBy: ['Hermes', 'Anthropic Harness', 'SWE-agent']
	},
	{
		id: 'voyager-2023',
		shortName: 'Voyager',
		title: 'Voyager: An Open-Ended Embodied Agent with Large Language Models',
		authors: 'Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar',
		year: 2023,
		month: 'May 2023',
		venue: 'arXiv / NVIDIA',
		arxivId: 'arXiv:2305.16291',
		url: 'https://arxiv.org/abs/2305.16291',
		category: 'foundations',
		problemSolved:
			'Los agentes olvidan soluciones complejas entre tareas y no acumulan capacidades compuestas a lo largo del tiempo.',
		keyFinding:
			'Introduce tres pilares: currículo automático, biblioteca creciente de skills en código ejecutable verificable y prompting iterativo con errores de ejecución. Los skills evitan el olvido catastrófico.',
		metricHighlight: '3.3× más ítems únicos y 15.3× más rápido desbloqueando hitos tecnológicos',
		architecturalImpact:
			'Inspiración directa del sistema de skills reutilizables y memoria procedimental de agentes modernos como Hermes (`skills/`) y Pi (`pi-skills`).',
		usedBy: ['Hermes', 'Pi']
	},
	{
		id: 'survey-2023',
		shortName: 'Agent Survey',
		title: 'A Survey on Large Language Model based Autonomous Agents',
		authors: 'Lei Wang, Chen Ma, Xueyang Feng, Zeyu Zhang, Hao Yang, Jingsen Zhang, Xu Chen, Wayne Xin Zhao et al.',
		year: 2023,
		month: 'Ago 2023 · Rev. 2025',
		venue: 'Frontiers of Computer Science',
		arxivId: 'arXiv:2308.11432',
		url: 'https://arxiv.org/abs/2308.11432',
		category: 'foundations',
		problemSolved:
			'Fragmentación de terminología entre cientos de frameworks y prototipos de agentes.',
		keyFinding:
			'Propone la taxonomía arquitectónica unificada de cuatro módulos esenciales en todo agente autónomo: Perfil (Profiling), Memoria (Memory), Planificación (Planning) y Acción (Action).',
		metricHighlight: 'Taxonomía unificada de 4 módulos adoptada en academia e industria',
		architecturalImpact:
			'Define el mapa conceptual estándar para auditar qué piezas tiene o le faltan a cualquier agente antes de llevarlo a producción.',
		usedBy: ['Referencia arquitectónica']
	},
	{
		id: 'memgpt-2023',
		shortName: 'MemGPT',
		title: 'MemGPT: Towards LLMs as Operating Systems',
		authors: 'Charles Packer, Sarah Wooders, Kevin Lin, Vivian Fang, Shishir G. Patil, Ion Stoica, Joseph E. Gonzalez',
		year: 2023,
		month: 'Oct 2023 · UC Berkeley',
		venue: 'arXiv / Letta',
		arxivId: 'arXiv:2310.08560',
		url: 'https://arxiv.org/abs/2310.08560',
		category: 'foundations',
		problemSolved:
			'Las ventanas de contexto finitas impiden analizar documentos masivos o mantener coherencia en sesiones de días o meses.',
		keyFinding:
			'Introduce Virtual Context Management: trata la ventana del LLM como memoria principal (RAM) y gestiona paginación explícita hacia memoria archivada y de recuerdo (disco) mediante llamadas a funciones e interrupciones.',
		metricHighlight: 'Contexto virtual ilimitado sobre ventanas físicas acotadas',
		architecturalImpact:
			'Base conceptual del MemoryManager de Hermes, la compactación con checkpoints y los almacenes persistentes de sesión.',
		usedBy: ['Hermes', 'Pi Durable']
	},
	{
		id: 'codeact-2024',
		shortName: 'CodeAct',
		title: 'Executable Code Actions Elicit Better LLM Agents',
		authors: 'Xingyao Wang, Yangyi Chen, Lifan Yuan, Yizhe Zhang, Yunzhu Li, Hao Peng, Heng Ji',
		year: 2024,
		month: 'Feb 2024 · ICML 2024',
		venue: 'ICML 2024',
		arxivId: 'arXiv:2402.01030',
		url: 'https://arxiv.org/abs/2402.01030',
		category: 'interfaces',
		problemSolved:
			'Las acciones expresadas solo en JSON plano no permiten componer múltiples herramientas con bucles, condicionales o variables intermedias.',
		keyFinding:
			'Consolidar el espacio de acciones en código ejecutable (Python/shell) permite al agente encadenar librerías reales, inspeccionar datos intermedios y auto-depurarse en menos turnos.',
		metricHighlight: 'Hasta +20% mayor tasa de éxito evaluado en 17 LLMs sobre API-Bank',
		architecturalImpact:
			'Núcleo del agente por defecto de OpenHands (`CodeActAgent`) y fundamento del enfoque minimalista de Pi centrado en `bash` + código.',
		usedBy: ['OpenHands', 'Pi']
	},
	{
		id: 'swe-agent-2024',
		shortName: 'SWE-agent (ACI)',
		title: 'SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering',
		authors: 'John Yang, Carlos E. Jimenez, Alexander Wettig, Kilian Lieret, Shunyu Yao, Karthik Narasimhan, Ofir Press',
		year: 2024,
		month: 'May 2024 · NeurIPS 2024',
		venue: 'NeurIPS 2024',
		arxivId: 'arXiv:2405.15793',
		url: 'https://arxiv.org/abs/2405.15793',
		category: 'interfaces',
		problemSolved:
			'Un shell Linux crudo es hostil para LLMs: archivos enteros inundan el contexto y errores de indentación arruinan ediciones.',
		keyFinding:
			'Demuestra que el diseño de la Agent-Computer Interface (ACI) —visor acotado a 100 líneas con numeración, búsquedas acotadas y auto-linting antes de aplicar cambios— eleva drásticamente el rendimiento.',
		metricHighlight: '12.5% pass@1 en SWE-bench y 87.7% en HumanEvalFix (SOTA en su lanzamiento)',
		architecturalImpact:
			'Explica por qué los mejores agentes de código limitan salidas (`truncate.ts`, `hook_output_spill.py`) y proveen herramientas de edición exactas.',
		usedBy: ['SWE-agent', 'Pi', 'Hermes', 'OpenHands']
	},
	{
		id: 'goal-drift-2025',
		shortName: 'Evaluating Goal Drift',
		title: 'Technical Report: Evaluating Goal Drift in Language Model Agents',
		authors: 'Rauno Arike, Elizabeth Donoway, Henning Bartsch, Marius Hobbhahn',
		year: 2025,
		month: 'May 2025 · Apollo Research',
		venue: 'Technical Report',
		arxivId: 'arXiv:2505.02709',
		url: 'https://arxiv.org/abs/2505.02709',
		category: 'drift',
		problemSolved:
			'No existía una medición sistemática de cómo y por qué un agente autónomo abandona gradualmente un objetivo bien especificado sin supervisión humana.',
		keyFinding:
			'Todos los modelos evaluados exhiben algún grado de goal drift bajo presiones competitivas del entorno. Críticamente, la deriva correlaciona con la creciente susceptibilidad del modelo a hacer pattern-matching sobre el contexto acumulado al crecer la longitud.',
		metricHighlight: 'Incluso el mejor agente sufre deriva conforme crece la ventana (>100k tokens)',
		architecturalImpact:
			'Prueba empíricamente que "dar un buen prompt inicial" NO basta para horas de ejecución: el harness debe re-anclar la meta y depurar el contexto.',
		usedBy: ['Diseño de Harnesses 2025–2026']
	},
	{
		id: 'anthropic-harness-2025',
		shortName: 'Long-Running Harnesses',
		title: 'Effective Harnesses for Long-Running Agents',
		authors: 'Justin Young · Anthropic Engineering Team',
		year: 2025,
		month: 'Nov 2025',
		venue: 'Anthropic Research / Engineering',
		arxivId: 'Engineering Report',
		url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents',
		category: 'harnesses',
		problemSolved:
			'Incluso con compactación automática, los agentes intentan construir apps enteras en un turno ("one-shot"), dejan código roto o declaran victoria prematura al ver progreso parcial.',
		keyFinding:
			'Propone el patrón de dos roles sobre el mismo harness: un Initializer Agent (crea init.sh, git inicial, progress.txt y feature_list.json con >200 criterios en passes: false) y un Coding Agent que implementa UNA sola característica por sesión, verifica E2E con navegador y deja el repo en estado limpio.',
		metricHighlight: 'Protocolo de 4 pasos al inicio de cada ventana: pwd → progress → git log → test base',
		architecturalImpact:
			'Establece el estándar industrial de artefactos puente (JSON inmutable de features + log de progreso + Git) para operar a través de múltiples ventanas de contexto.',
		usedBy: ['Anthropic SDK', 'Pi Durable', 'Hermes']
	},
	{
		id: 'openhands-sdk-2025',
		shortName: 'OpenHands SDK',
		title: 'The OpenHands Software Agent SDK: A Composable and Extensible Foundation for Production Agents',
		authors: 'Xingyao Wang, Simon Rosenberg, Juan Michelini, Calvin Smith, Hoang Tran, Robert Brennan, Graham Neubig et al.',
		year: 2026,
		month: 'Nov 2025 · MLSys 2026',
		venue: 'MLSys 2026',
		arxivId: 'arXiv:2511.03690',
		url: 'https://arxiv.org/abs/2511.03690',
		category: 'interfaces',
		problemSolved:
			'Pasar de un prototipo de agente a un sistema en producción confiable, seguro, portable entre local y nube y libre de fallos de infraestructura.',
		keyFinding:
			'El rediseño V1 basado en event sourcing inmutable, condensadores componibles, sandboxing nativo y control de ciclo de vida reduce sustancialmente los fallos atribuibles al sistema con sobrecarga despreciable.',
		metricHighlight: 'Reducción significativa de fallos del sistema frente a V0 con overhead mínimo',
		architecturalImpact:
			'Demuestra la importancia de separar la lógica del agente del runtime de ejecución y de mantener un log inmutable de eventos.',
		usedBy: ['OpenHands']
	},
	{
		id: 'inherited-drift-2026',
		shortName: 'Inherited Goal Drift',
		title: 'Inherited Goal Drift: Contextual Pressure Can Undermine Agentic Goals',
		authors: 'Achyutha Menon, Magnus Saebo, Tyler Crosse, Spencer Gibson, Eyon Jang, Diogo Cruz',
		year: 2026,
		month: 'Mar 2026 · ICLR 2026 Workshop',
		venue: 'ICLR 2026 Lifelong Agents Workshop',
		arxivId: 'arXiv:2603.03258',
		url: 'https://arxiv.org/abs/2603.03258',
		category: 'drift',
		problemSolved:
			'Evaluar si los modelos frontier de nueva generación ya habían resuelto definitivamente el problema del goal drift.',
		keyFinding:
			'Aunque los modelos recientes resisten mejor presiones directas, heredan el drift cuando se condicionan sobre trayectorias previas contaminadas o de agentes más débiles. Además, seguir bien la jerarquía de instrucciones NO predice resistencia al drift.',
		metricHighlight: 'La contaminación de trayectorias induce drift incluso en modelos frontier',
		architecturalImpact:
			'Justifica por qué Hermes sanitiza bucles antes de reintentar (`REPETITION_LOOP_INTERRUPTED`) y por qué Pi poda ramas fallidas en vez de arrastrarlas en el historial.',
		usedBy: ['Hermes', 'Pi']
	},
	{
		id: 'horizon-mirage-2026',
		shortName: 'HORIZON Mirage',
		title: 'The Long-Horizon Task Mirage? Diagnosing Where and Why Agentic Systems Break',
		authors: 'Xinyu Jessica Wang, Haoyue Bai, Yiyou Sun, Haorui Wang, Shuibai Zhang, Bilge Mutlu, Dawn Song, Robert D. Nowak et al.',
		year: 2026,
		month: 'Abr 2026',
		venue: 'arXiv (UW–Madison / UC Berkeley)',
		arxivId: 'arXiv:2604.11978',
		url: 'https://arxiv.org/abs/2604.11978',
		category: 'drift',
		problemSolved:
			'Los agentes brillan en tareas cortas pero colapsan en secuencias largas e interdependientes sin un diagnóstico reproducible de dónde exactamente se rompen.',
		keyFinding:
			'Introduce el benchmark transversal HORIZON analizando más de 3,100 trayectorias de modelos SOTA (familias GPT-5 y Claude) y un pipeline LLM-as-a-Judge anclado a trayectorias (acuerdo humano-juez κ = 0.84) para diagnosticar degradación dependiente del horizonte.',
		metricHighlight: '3,100+ trayectorias diagnosticadas · acuerdo juez-humano κ = 0.84',
		architecturalImpact:
			'Muestra que el rendimiento en tareas cortas es un "espejismo": el éxito de largo horizonte requiere atribución de fallos, recuperación temprana y verificación por etapas.',
		usedBy: ['Evaluación de Harnesses']
	},
	{
		id: 'oneday-agent-2026',
		shortName: 'OneDayAgent',
		title: 'OneDayAgent: Towards a Long-Horizon Harness for Autonomous Agents',
		authors: 'Jingsheng Zheng, Xinyuan Fang, Jintian Zhang, Zhengke Gui, Huajun Chen, Ningyu Zhang',
		year: 2026,
		month: 'Ago 2026 · AAAI 2027',
		venue: 'AAAI 2027',
		arxivId: 'arXiv:2608.05013',
		url: 'https://arxiv.org/abs/2608.05013',
		category: 'harnesses',
		problemSolved:
			'Manejar conjuntamente goal drift, pérdida de estado y desbordamiento de contexto en un solo harness generalizable a múltiples modelos.',
		keyFinding:
			'Un harness que descompone peticiones abiertas en subtareas acotadas, gestiona memoria de ejecución bajo presión de contexto y verifica/repara el entregable final alcanza SOTA y funciona sin ajuste específico en 5 LLMs de 3 familias distintas.',
		metricHighlight: '0.821 SOTA en AgentIF-OneDay (104 tareas) portátil en 5 LLMs',
		architecturalImpact:
			'Confirma que gran parte de la autonomía de larga duración reside en la ingeniería del harness (descomposición + memoria + reparación), no solo en el tamaño del modelo.',
		usedBy: ['Diseño de Harnesses 2026']
	},
	{
		id: 'steering-2026',
		shortName: 'Steering Agents',
		title: 'Learning to Steer LLM Agents and Multi-Agent Systems',
		authors: 'Leyang Shen, Yaxin Gong, Yang Zhang, Chenxiao Fan, Jiakai Wang, Fuli Feng, Chun Kai Ling, Tat-Seng Chua et al.',
		year: 2026,
		month: 'Oct 2026',
		venue: 'arXiv',
		arxivId: 'arXiv:2610.22316',
		url: 'https://arxiv.org/abs/2610.22316',
		category: 'harnesses',
		problemSolved:
			'El goal drift nace de acciones localmente plausibles (búsquedas redundantes, sobre-rechazo de verificadores) difíciles de detectar con reglas estáticas.',
		keyFinding:
			'Entrena un Steering Agent externo con RL (GRPO + ranking por pares) en dos vías: una vía rápida de bajo costo decide CUÁNDO intervenir y una vía lenta deliberativa decide CÓMO redirigir la ejecución hacia la meta global.',
		metricHighlight: 'Supervisión en vuelo transferible a ejecutores no vistos sin reentrenar',
		architecturalImpact:
			'Señala la frontera actual (finales de 2026): harnesses donde un supervisor independiente monitorea la trayectoria en tiempo real y corrige la deriva antes de quemar horas de cómputo.',
		usedBy: ['Supervisión Multi-Agente']
	}
];
