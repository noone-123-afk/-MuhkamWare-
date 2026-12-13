import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

type NoulQuestionInput = {
  type: 'noul';
  instructions: string;
  criteria?: {
    true_description?: string;
    false_description?: string;
  };
};

type ChoiceQuestionInput = {
  type: 'choice';
  instructions: string;
  criteria: Record<string, string>;
};

type ScoreQuestionInput = {
  type: 'score';
  instructions: string;
  criteria: string[];
};

type DecisionQuestionInput =
  | NoulQuestionInput
  | ChoiceQuestionInput
  | ScoreQuestionInput;

const KEY_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function createDecisionsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function validateDecisionPayload(body: unknown): {
  ok: true;
  inputText: string;
  contextMeta?: Record<string, unknown>;
  questions: Record<string, DecisionQuestionInput>;
} | {
  ok: false;
  status: number;
  error: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  const raw = body as {
    inputText?: unknown;
    contextMeta?: unknown;
    questions?: unknown;
  };

  if (typeof raw.inputText !== 'string' || raw.inputText.trim().length === 0) {
    return { ok: false, status: 400, error: 'Non-empty inputText is required.' };
  }
  if (raw.inputText.length > 32000) {
    return { ok: false, status: 400, error: 'inputText exceeds 32,000 character limit.' };
  }

  let contextMeta: Record<string, unknown> | undefined;
  if (raw.contextMeta !== undefined && raw.contextMeta !== null) {
    if (typeof raw.contextMeta !== 'object' || Array.isArray(raw.contextMeta)) {
      return { ok: false, status: 400, error: 'contextMeta must be a plain JSON object.' };
    }
    contextMeta = raw.contextMeta as Record<string, unknown>;
  }

  if (!raw.questions || typeof raw.questions !== 'object' || Array.isArray(raw.questions)) {
    return { ok: false, status: 400, error: 'questions must be a non-empty object.' };
  }

  const entries = Object.entries(raw.questions as Record<string, unknown>);
  if (entries.length === 0 || entries.length > 100) {
    return { ok: false, status: 400, error: 'Provide between 1 and 100 questions per evaluation.' };
  }

  const sanitizedQuestions: Record<string, DecisionQuestionInput> = {};

  for (const [key, qVal] of entries) {
    if (!KEY_PATTERN.test(key)) {
      return {
        ok: false,
        status: 400,
        error: `Question key "${key}" must match [A-Za-z0-9_-]{1,64}.`,
      };
    }
    if (!qVal || typeof qVal !== 'object' || Array.isArray(qVal)) {
      return { ok: false, status: 400, error: `Question "${key}" must be an object.` };
    }

    const q = qVal as Record<string, unknown>;
    if (typeof q.instructions !== 'string' || q.instructions.trim().length === 0) {
      return { ok: false, status: 400, error: `Question "${key}" requires non-empty instructions.` };
    }
    const instructions = q.instructions.trim();

    if (q.type === 'noul') {
      const noulQ: NoulQuestionInput = { type: 'noul', instructions };
      if (q.criteria && typeof q.criteria === 'object' && !Array.isArray(q.criteria)) {
        const c = q.criteria as Record<string, unknown>;
        const trueDesc = typeof c.true_description === 'string' ? c.true_description.trim() : '';
        const falseDesc = typeof c.false_description === 'string' ? c.false_description.trim() : '';
        if (trueDesc || falseDesc) {
          noulQ.criteria = {
            ...(trueDesc ? { true_description: trueDesc } : {}),
            ...(falseDesc ? { false_description: falseDesc } : {}),
          };
        }
      }
      sanitizedQuestions[key] = noulQ;
    } else if (q.type === 'choice') {
      if (!q.criteria || typeof q.criteria !== 'object' || Array.isArray(q.criteria)) {
        return {
          ok: false,
          status: 400,
          error: `Choice question "${key}" requires a criteria map of 2..50 options.`,
        };
      }
      const critEntries = Object.entries(q.criteria as Record<string, unknown>);
      if (critEntries.length < 2 || critEntries.length > 50) {
        return {
          ok: false,
          status: 400,
          error: `Choice question "${key}" must define between 2 and 50 options.`,
        };
      }
      const criteriaMap: Record<string, string> = {};
      for (const [optKey, optDesc] of critEntries) {
        if (!optKey.trim()) {
          return { ok: false, status: 400, error: `Choice question "${key}" has an empty option key.` };
        }
        criteriaMap[optKey.trim()] = typeof optDesc === 'string' ? optDesc.trim() : '';
      }
      sanitizedQuestions[key] = {
        type: 'choice',
        instructions,
        criteria: criteriaMap,
      };
    } else if (q.type === 'score') {
      if (!Array.isArray(q.criteria) || q.criteria.length < 2 || q.criteria.length > 10) {
        return {
          ok: false,
          status: 400,
          error: `Score question "${key}" requires an ordered array of 2..10 rubric levels.`,
        };
      }
      const levels = q.criteria.map((lvl) => (typeof lvl === 'string' ? lvl.trim() : ''));
      if (levels.some((lvl) => lvl.length === 0)) {
        return {
          ok: false,
          status: 400,
          error: `Score question "${key}" cannot contain empty rubric level descriptions.`,
        };
      }
      sanitizedQuestions[key] = {
        type: 'score',
        instructions,
        criteria: levels,
      };
    } else {
      return {
        ok: false,
        status: 400,
        error: `Question "${key}" has unsupported type. Expected "noul", "choice", or "score".`,
      };
    }
  }

  return {
    ok: true,
    inputText: raw.inputText.trim(),
    contextMeta,
    questions: sanitizedQuestions,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, decisionsConfigured: Boolean(createDecisionsClient()) });
  });

  app.post('/api/decisions/evaluate', async (req: Request, res: Response) => {
    const decisionsAi = createDecisionsClient();
    if (!decisionsAi) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is missing or unconfigured on the server. Set a valid Gemini API key in Settings > Secrets.',
        code: 'API_KEY_MISSING',
      });
      return;
    }

    const validation = validateDecisionPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ error: validation.error, code: 'INVALID_REQUEST' });
      return;
    }

    const { inputText, contextMeta, questions } = validation;
    const inputBlocks =
      contextMeta && Object.keys(contextMeta).length > 0
        ? [
            { type: 'text' as const, text: `${JSON.stringify(contextMeta)}\n` },
            { type: 'text' as const, text: inputText },
          ]
        : inputText;

    const startedAt = Date.now();
    try {
      const result = await decisionsAi.decisions.create({
        model: 'gemini-decision-1',
        input: inputBlocks,
        questions,
      });

      if (!result.answers) {
        res.status(422).json({
          error: 'Model did not return decision answers (input may have been blocked).',
          code: 'NO_ANSWERS',
          prompt_feedback: result.prompt_feedback ?? null,
        });
        return;
      }

      res.json({
        model: 'gemini-decision-1',
        answers: result.answers,
        usage: result.usage ?? null,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err: unknown) {
      const errObj = err as {
        status?: number;
        code?: string | number;
        message?: string;
      };
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : 502;
      const message =
        typeof errObj?.message === 'string' && errObj.message.trim().length > 0
          ? errObj.message
          : 'Decisions API request failed.';

      res.status(status).json({
        error: message,
        code: errObj?.code ?? 'DECISIONS_API_ERROR',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MuhkamWare server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
