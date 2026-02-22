# Guia de Instalação - PR Variedades

## Sistema de Gestão de Vendas e Estoque

Este guia vai te ajudar a instalar e configurar o sistema completo, mesmo se você nunca tenha feito isso antes.

---

## Requisitos do Sistema

Antes de começar, você precisa ter instalado no seu computador:

1. **Node.js** (versão 18 ou superior)
2. **NPM** (geralmente vem junto com o Node.js)
3. **Git** (para baixar o código)
4. Uma conta no **Firebase** (gratuita)

---

## Passo 1: Instalar o Node.js

### Windows:
1. Acesse: https://nodejs.org/
2. Baixe a versão LTS (recomendada)
3. Execute o instalador e siga as instruções
4. Clique em "Avançar" até concluir

### Mac:
1. Acesse: https://nodejs.org/
2. Baixe a versão LTS para Mac
3. Abra o arquivo baixado e siga as instruções

### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install nodejs npm
```

### Verificar Instalação:
Abra o terminal (ou prompt de comando) e digite:
```bash
node --version
npm --version
```

Se aparecer os números das versões, está instalado corretamente!

---

## Passo 2: Instalar o Git

### Windows:
1. Acesse: https://git-scm.com/download/win
2. Baixe e instale seguindo as instruções padrão

### Mac:
Git já vem instalado. Para verificar, abra o Terminal e digite:
```bash
git --version
```

### Linux:
```bash
sudo apt install git
```

---

## Passo 3: Baixar o Sistema

1. **Criar uma pasta para o projeto:**
   - No Windows: Crie uma pasta em `C:\Projetos` ou onde preferir
   - No Mac/Linux: Crie em `/home/seu-usuario/projetos`

2. **Abrir o terminal na pasta:**
   - Windows: Clique com botão direito na pasta e escolha "Abrir no Terminal" ou "Git Bash Here"
   - Mac: Botão direito > Serviços > Novo Terminal na Pasta
   - Linux: Botão direito > Abrir no Terminal

3. **Baixar o código:**
   ```bash
   # Se você tem o código em um repositório Git:
   git clone [URL-DO-REPOSITORIO]
   cd [NOME-DA-PASTA]

   # OU, se você tem os arquivos, apenas navegue até a pasta:
   cd pr-variedades
   ```

---

## Passo 4: Instalar as Dependências

No terminal, dentro da pasta do projeto, execute:

```bash
npm install
```

Este comando vai baixar todas as bibliotecas necessárias. Pode demorar alguns minutos.

Aguarde até aparecer a mensagem de conclusão (sem erros em vermelho).

---

## Passo 5: Configurar o Firebase

### 5.1 - Criar uma conta no Firebase

1. Acesse: https://firebase.google.com/
2. Clique em "Começar" ou "Ir para o console"
3. Faça login com sua conta Google
4. Clique em "Criar um projeto"

### 5.2 - Criar o projeto

1. **Nome do projeto:** Digite "PR Variedades" (ou o nome que preferir)
2. Clique em "Continuar"
3. **Google Analytics:** Pode desativar (não é necessário para este sistema)
4. Clique em "Criar projeto"
5. Aguarde a criação (1-2 minutos)
6. Clique em "Continuar"

### 5.3 - Configurar o Firestore Database

1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de produção"
4. Clique em "Avançar"
5. **Localização:** Escolha "southamerica-east1 (São Paulo)" para melhor performance no Brasil
6. Clique em "Ativar"
7. Aguarde a criação do banco de dados

### 5.4 - Configurar as regras de segurança

1. No Firestore, clique na aba "Regras"
2. Substitua o conteúdo por:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Clique em "Publicar"

**IMPORTANTE:** Esta configuração permite acesso total ao banco. Para uso em produção, você deve configurar regras de segurança adequadas.

### 5.5 - Obter as credenciais do Firebase

1. No console do Firebase, clique no ícone de engrenagem ao lado de "Visão geral do projeto"
2. Clique em "Configurações do projeto"
3. Role para baixo até "Seus aplicativos"
4. Clique no ícone `</>` (Web)
5. **Apelido do app:** Digite "PR Variedades Web"
6. **NÃO** marque "Configurar o Firebase Hosting"
7. Clique em "Registrar app"
8. Você verá um código JavaScript. Copie apenas os valores dentro de `firebaseConfig`

Exemplo do que você verá:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB-UD9pNOSfD_cM99X-YtBhkXTpTBVRj8M",
  authDomain: "prvendas009-ce398.firebaseapp.com",
  projectId: "prvendas009-ce398",
  storageBucket: "prvendas009-ce398.firebasestorage.app",
  messagingSenderId: "283885715805",
  appId: "1:283885715805:web:1d07306d60aa2192b1e8b4"
};
```

9. Clique em "Continuar no console"

### 5.6 - Configurar as credenciais no projeto

O arquivo `src/lib/firebase.ts` já está configurado com credenciais de exemplo.

**IMPORTANTE:** Para segurança, você deve substituir as credenciais:

1. Abra o arquivo `src/lib/firebase.ts`
2. Substitua os valores do `firebaseConfig` pelos valores que você copiou
3. Salve o arquivo

---

## Passo 6: Executar o Sistema

Com tudo configurado, agora é hora de rodar o sistema:

```bash
npm run dev
```

Aguarde alguns segundos. Você verá uma mensagem parecida com:

```
  VITE v5.4.2  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

---

## Passo 7: Acessar o Sistema

1. Abra seu navegador (Chrome, Firefox, Edge, Safari)
2. Digite na barra de endereço: `http://localhost:5173`
3. Pressione Enter

O sistema deve abrir e você verá a tela do Dashboard!

---

## Testando o Sistema

Para verificar se está tudo funcionando:

1. **Cadastrar um Cliente:**
   - Clique em "Clientes" no menu lateral
   - Clique em "Novo Cliente"
   - Preencha os dados e salve

2. **Cadastrar um Produto:**
   - Clique em "Produtos"
   - Clique em "Novo Produto"
   - Preencha os dados e salve

3. **Fazer uma Venda:**
   - Clique em "Vendas"
   - Clique em "Nova Venda"
   - Selecione um cliente e produtos
   - Finalize a venda

4. **Verificar o Dashboard:**
   - Clique em "Dashboard"
   - Você deve ver as estatísticas atualizadas

---

## Problemas Comuns e Soluções

### Erro: "npm não é reconhecido"
**Solução:** Node.js não está instalado corretamente. Reinstale o Node.js e reinicie o terminal.

### Erro: "Cannot find module"
**Solução:** Execute `npm install` novamente.

### Erro: "Port 5173 is already in use"
**Solução:** Outra aplicação está usando a porta. Feche outros programas ou mude a porta:
```bash
npm run dev -- --port 3000
```

### Erro no Firebase: "permission-denied"
**Solução:** Verifique se as regras do Firestore estão configuradas corretamente (Passo 5.4).

### A página não carrega
**Solução:**
1. Verifique se o terminal mostra erros
2. Limpe o cache do navegador (Ctrl+Shift+Del)
3. Tente outro navegador

### Erro: "Firebase not initialized"
**Solução:** Verifique se o arquivo `src/lib/firebase.ts` está com as credenciais corretas.

---

## Parar o Sistema

Para parar o sistema, no terminal onde está rodando, pressione:
- **Windows/Linux:** Ctrl + C
- **Mac:** Cmd + C

---

## Executar o Sistema Novamente

Sempre que quiser abrir o sistema:

1. Abra o terminal na pasta do projeto
2. Execute:
   ```bash
   npm run dev
   ```
3. Acesse no navegador: http://localhost:5173

---

## Preparar para Produção (Publicar Online)

Quando quiser colocar o sistema online:

```bash
npm run build
```

Isso vai criar uma pasta `dist` com os arquivos otimizados para publicação.

Você pode hospedar gratuitamente em:
- **Vercel:** https://vercel.com
- **Netlify:** https://netlify.com
- **Firebase Hosting:** Já está integrado com seu Firebase

---

## Funcionalidades do Sistema

### Módulos Disponíveis:

1. **Dashboard:** Visão geral do negócio com estatísticas
2. **Vendas:** Registrar e gerenciar vendas
3. **Compras:** Registrar compras de fornecedores
4. **Contas a Receber:** Controle de parcelas a receber
5. **Contas a Pagar:** Controle de parcelas a pagar
6. **WhatsApp:** Templates de mensagens automáticas
7. **Clientes:** Cadastro e gestão de clientes
8. **Produtos:** Cadastro e controle de estoque
9. **Fornecedores:** Cadastro de fornecedores

### Recursos Especiais:

- **Controle de Estoque:** Atualização automática
- **Controle de Débitos:** Gestão automática de contas
- **Parcelas:** Sistema completo de parcelamento
- **WhatsApp:** Envio de lembretes e promoções
- **Relatórios:** Dashboard com métricas em tempo real
- **Alertas:** Produtos com estoque baixo
- **Vencimentos:** Acompanhamento de parcelas

---

## Suporte e Ajuda

### Consulte a Documentação:

- **Guia de WhatsApp:** Veja o arquivo `WHATSAPP_GUIA.md`
- **Código Fonte:** Explore os arquivos em `src/`

### Precisa de Ajuda?

Se encontrar problemas não listados aqui:

1. Verifique se todas as dependências estão instaladas
2. Confirme que o Firebase está configurado corretamente
3. Consulte a documentação do Firebase: https://firebase.google.com/docs
4. Verifique se há erros no console do navegador (F12)

---

## Desenvolvido por Carlos Freitas © 2026

**Versão:** 1.0.0
**Última atualização:** 2026

---

## Licença e Uso

Este sistema foi desenvolvido para uso comercial da PR Variedades.

Para dúvidas sobre licenciamento ou suporte técnico, entre em contato com o desenvolvedor.

---

**Parabéns! Seu sistema está instalado e funcionando!**
