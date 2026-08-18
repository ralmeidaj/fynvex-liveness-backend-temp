// Backend descartável — só pra testar AWS Rekognition Face Liveness com o
// app Fynvex. Não é o backend real (sistema-fynvex) e não deve ser tratado
// como tal: sem persistência, sem autenticação de usuário final, feito pra
// ser apagado depois do teste.
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import {
  RekognitionClient,
  CreateFaceLivenessSessionCommand,
  GetFaceLivenessSessionResultsCommand,
} from '@aws-sdk/client-rekognition';
import { STSClient, GetSessionTokenCommand } from '@aws-sdk/client-sts';

const app = express();
app.use(cors());
app.use(express.json());

// Página web descartável (React + FaceLivenessDetectorCore) — só pra
// isolar se uma falha é do SDK Android ou de algo na configuração
// AWS/backend. Serve os arquivos já buildados em public/.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(__dirname, 'public')));

const region = process.env.AWS_REGION ?? 'us-east-1';
const longTermCredentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
};

const rekognition = new RekognitionClient({ region, credentials: longTermCredentials });
const sts = new STSClient({ region, credentials: longTermCredentials });

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/liveness/session', async (_req, res) => {
  try {
    const result = await rekognition.send(new CreateFaceLivenessSessionCommand({}));
    res.json({ sessionId: result.SessionId });
  } catch (err) {
    console.error('Erro ao criar sessão de liveness:', err);
    res.status(500).json({ error: 'CREATE_SESSION_FAILED', message: err.message });
  }
});

app.get('/liveness/session/:sessionId/result', async (req, res) => {
  try {
    const result = await rekognition.send(
      new GetFaceLivenessSessionResultsCommand({ SessionId: req.params.sessionId }),
    );
    res.json({
      status: result.Status,
      confidence: result.Confidence,
    });
  } catch (err) {
    console.error('Erro ao buscar resultado da sessão de liveness:', err);
    res.status(500).json({ error: 'GET_RESULTS_FAILED', message: err.message });
  }
});

// Credenciais temporárias (15 min) pro app nativo abrir a sessão de streaming
// direto com a Rekognition — nunca manda as credenciais de longo prazo pro
// cliente. Herdam automaticamente a mesma permissão restrita do usuário IAM
// (só as 3 ações de Face Liveness), sem precisar de Cognito Identity Pool.
app.post('/liveness/credentials', async (_req, res) => {
  try {
    const result = await sts.send(new GetSessionTokenCommand({ DurationSeconds: 900 }));
    res.json({
      accessKeyId: result.Credentials.AccessKeyId,
      secretAccessKey: result.Credentials.SecretAccessKey,
      sessionToken: result.Credentials.SessionToken,
      expiration: result.Credentials.Expiration,
    });
  } catch (err) {
    console.error('Erro ao gerar credenciais temporárias:', err);
    res.status(500).json({ error: 'GET_CREDENTIALS_FAILED', message: err.message });
  }
});

const port = process.env.PORT ?? 4000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Backend de teste (Face Liveness) rodando em http://0.0.0.0:${port}`);
});
