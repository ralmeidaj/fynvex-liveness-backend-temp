// Teste isolado: só confirma que as credenciais/permissões estão certas,
// chamando CreateFaceLivenessSession direto (sem passar pelo server.js).
import 'dotenv/config';
import { RekognitionClient, CreateFaceLivenessSessionCommand } from '@aws-sdk/client-rekognition';

const rekognition = new RekognitionClient({
  region: process.env.AWS_REGION ?? 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

try {
  const result = await rekognition.send(new CreateFaceLivenessSessionCommand({}));
  console.log('OK — sessão criada com sucesso.');
  console.log('SessionId:', result.SessionId);
} catch (err) {
  console.error('FALHOU:', err.name, '-', err.message);
  process.exit(1);
}
