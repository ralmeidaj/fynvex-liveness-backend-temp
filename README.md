# fynvex-liveness-backend-temp

Backend **descartável**, só pra testar o AWS Rekognition Face Liveness com o
app Fynvex. Não é o backend real (`sistema-fynvex`) e não deve virar um —
depois do teste, apague esta pasta inteira.

## Uso

1. Copie `.env.example` para `.env` e preencha `AWS_ACCESS_KEY_ID` /
   `AWS_SECRET_ACCESS_KEY` com as credenciais do usuário IAM
   `fynvex-liveness-teste-temp` (permissão só de
   `rekognition:CreateFaceLivenessSession` +
   `rekognition:GetFaceLivenessSessionResults`).
2. `npm install`
3. Teste isolado (confirma credenciais/permissões antes de qualquer coisa):
   ```
   npm run test-session
   ```
4. Se o teste OK, suba o servidor:
   ```
   npm start
   ```
   Endpoints:
   - `POST /liveness/session` → `{ sessionId }`
   - `GET /liveness/session/:sessionId/result` → `{ status, confidence }`

## Rede (celular físico na mesma Wi-Fi)

O app vai apontar para o IP local da sua máquina na rede (não
`10.0.2.2`, que só existe no emulador). Descubra o IP com `ipconfig` e use
algo como `http://192.168.x.x:4000`.

## Deploy via Docker (VPS)

1. Copie esta pasta inteira pra VPS (`scp`, `rsync`, git — o que preferir).
   O `.env` **não** vai no `.dockerignore` por acidente porque ele nem deve
   ir no repositório; copie-o separadamente, direto na VPS.
2. Na VPS, crie o `.env` (mesmo conteúdo do `.env.example`, preenchido).
3. Suba:
   ```
   docker compose up -d --build
   ```
4. Confirme que subiu: `curl http://localhost:4000/health` (na própria VPS)
   e depois `curl http://<ip-da-vps>:4000/health` de outra máquina.
5. Aponte `BACKEND_URL` em
   `src/screens/dev/LivenessRealTestScreen.tsx` (no app) pro
   `http://<ip-da-vps>:4000` (ou domínio, se tiver um).
6. **Abra a porta 4000** no firewall da VPS, se houver um
   (`ufw allow 4000/tcp` é o comando típico em Ubuntu) e, se o provedor
   tiver um firewall de rede próprio (grupo de segurança), libere lá também.
7. Pra desligar/apagar depois do teste: `docker compose down` e apagar a
   pasta — é só isso, não deixa nada residente na VPS.
