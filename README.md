# 🔴 San Charles — Ao Vivo (Portal Profissional de Transmissão WebRTC)

Portal web profissional e moderno de transmissão ao vivo em alta performance da área de trabalho do computador e webcam conectada, utilizando arquitetura SFU WebRTC de baixa latência com **LiveKit**, sincronização de status em tempo real com **Supabase** e interface construída em **Next.js (App Router)** com **Tailwind CSS**.

---

## 🌟 Recursos Principais

### 1. Página Pública (`/`) — Espectadores
- **Acesso 100% Livre e Gratuito**: Qualquer pessoa pode assistir sem necessidade de login ou cadastro.
- **Detecção Automática em Tempo Real**: Conexão com Supabase Realtime para entrar no modo Ao Vivo e retornar ao modo Offline instantaneamente, sem precisar atualizar a página.
- **5 Layouts de Exibição Dinâmicos**:
  1. *Tela em destaque + Webcam em PiP (canto inferior direito)*
  2. *Webcam em destaque + Tela em PiP*
  3. *Apenas Tela cheia*
  4. *Apenas Webcam cheia*
  5. *Tela e Webcam lado a lado (Split 50/50)*
- **Controles Avançados do Espectador**:
  - Tratamento inteligente da política de autoplay dos navegadores (botão em destaque para ativar áudio caso o navegador bloqueie o som automático).
  - Controle e slider de volume.
  - Modo Tela Cheia (*Fullscreen API*).
  - Indicador de qualidade de conexão WebRTC HD.
  - Botão de compartilhamento com suporte à Web Share API e cópia rápida de link.
- **Tela de Espera Sofisticada (Offline)**: Monograma "SC", iluminação ambiente de vidro, indicador de status, botão de checagem manual e links para redes sociais.

### 2. Estúdio Privado (`/studio`) — Apresentador
- **Autenticação Segura**: Acesso restrito exclusivamente ao e-mail definido na variável `ADMIN_EMAIL`.
- **Pré-visualização Local (Preview)**: Visualização da tela e da webcam com troca fluida antes e durante a transmissão.
- **Seletor de Dispositivos e Resolução**: Enumeração de webcams e microfones conectados (`enumerateDevices`) e opções de qualidade (1080p, 720p, 480p).
- **Medidor de Nível de Áudio (VU Meter)**: Medição RMS em tempo real a 60fps via Web Audio API.
- **Captura de Tela com Áudio do Sistema**: Integração com `navigator.mediaDevices.getDisplayMedia()`, com detecção imediata do encerramento nativo do navegador.
- **Checklist de Prontidão**: Verificação de tela selecionada, câmera, microfone, conexão e título antes de ir ao ar.
- **Modal de Confirmação de Privacidade e Segurança**: Alerta obrigatório sobre a transmissão pública de telas e dados confidenciais.
- **Encerramento Seguro**: Interrompe e libera todas as `MediaStreamTrack` ativas (desligando a luz da webcam e a captura do sistema operacional) ao término da live.

---

## 🛠️ Tecnologias Utilizadas

- **Next.js 14+ (App Router)** & **React 18**
- **TypeScript** & **Tailwind CSS**
- **LiveKit Client SDK** (`livekit-client`, `@livekit/components-react`)
- **LiveKit Server SDK** (`livekit-server-sdk`)
- **Supabase** (Auth, Database PostgreSQL, RLS e Realtime)
- **Lucide Icons**

---

## 🚀 Como Configurar e Rodar Localmente

### Passo 1: Clonar ou abrir o diretório do projeto

```bash
cd "c:\Users\USUÁRIO\Videos\SS Live"
```

### Passo 2: Instalar as dependências

```bash
npm install
```

---

### Passo 3: Configurar o LiveKit Cloud (SFU WebRTC Gratuito)

1. Crie uma conta gratuita em [https://cloud.livekit.io](https://cloud.livekit.io).
2. No painel do LiveKit, crie um novo projeto (ex: `san-charles-live`).
3. Em **Project Settings > Keys**, clique em **Generate Keys**.
4. Copie os seguintes valores:
   - **WebSocket URL** (ex: `wss://seu-projeto.livekit.cloud`)
   - **API Key** (ex: `APIxxxxxxxxxxxx`)
   - **API Secret** (ex: `secretxxxxxxxxxxxxxxxxxxxx`)

---

### Passo 4: Configurar o Supabase (Banco de Dados e Realtime)

1. Crie uma conta ou acesse [https://supabase.com](https://supabase.com).
2. Crie um novo projeto (ex: `san-charles-live`).
3. Acesse o **SQL Editor** no painel do Supabase.
4. Abra o arquivo `supabase/schema.sql` deste projeto, copie todo o conteúdo e cole no SQL Editor do Supabase. Clique em **Run** para executar.
   > *Isso criará a tabela `broadcasts`, as políticas de segurança RLS e habilitará o Realtime.*
5. Vá em **Project Settings > API** e copie:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **Project API Keys > `anon` `public`** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **Project API Keys > `service_role`** (`SUPABASE_SERVICE_ROLE_KEY`)
6. Em **Authentication > Users**, adicione o usuário com o e-mail do apresentador ou utilize a tela de registro inicial na rota `/studio/login`.

---

### Passo 5: Criar o arquivo `.env.local`

Crie um arquivo `.env.local` na raiz do projeto com as credenciais obtidas:

```env
# LIVEKIT
LIVEKIT_URL=wss://seu-projeto.livekit.cloud
LIVEKIT_API_KEY=sua_api_key_aqui
LIVEKIT_API_SECRET=seu_api_secret_aqui

# SUPABASE
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_aqui

# ADMIN
ADMIN_EMAIL=seu-email-admin@exemplo.com

# APP
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Passo 6: Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 🎬 Fluxo de Uso e Teste

1. **Acessar o Estúdio**:
   - Acesse [http://localhost:3000/studio](http://localhost:3000/studio).
   - Faça login com o e-mail definido em `ADMIN_EMAIL`.
2. **Preparar a Mídia**:
   - Clique em **"Selecionar tela ou janela"** e escolha a tela que deseja transmitir.
   - Clique em **"Ativar webcam"** e **"Ativar microfone"** para adicionar sua imagem e voz.
   - Teste o VU Meter falando no microfone.
   - Escolha o layout desejado (ex: *Tela + PiP Câmera*).
3. **Iniciar a Transmissão**:
   - Preencha o título da live e clique em **"Iniciar Transmissão"**.
   - Confirme o checklist de privacidade no modal.
4. **Verificar a Página Pública**:
   - Abra [http://localhost:3000](http://localhost:3000) em outra janela (anônima ou outro navegador).
   - Veja a live transmitida em tempo real com áudio e vídeo de alta fidelidade!

---

## 🌐 Deploy na Vercel (Produção com HTTPS)

1. Faça o envio do projeto para um repositório no **GitHub**, **GitLab** ou **Bitbucket**.
2. Acesse [https://vercel.com](https://vercel.com) e importe o repositório.
3. Em **Environment Variables**, adicione todas as variáveis do `.env.local`:
   - `LIVEKIT_URL`
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAIL`
   - `NEXT_PUBLIC_APP_URL` (com a URL final da Vercel, ex: `https://san-charles-live.vercel.app`)
4. Clique em **Deploy**.
5. Em segundos, seu portal estará ativo na nuvem com **HTTPS**, pronto para transmissões ao vivo para qualquer número de espectadores!
