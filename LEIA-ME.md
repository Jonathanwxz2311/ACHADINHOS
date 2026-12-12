# 📱 Achadinhos no celular (robô na nuvem, grátis)

O robô roda sozinho no GitHub todo dia às 7h30, mesmo com o Mac desligado, e o calendário vira um site que você abre no celular.

## 1. Crie a conta e o repositório
1. Crie uma conta grátis em **github.com**
2. Clique no **+** (canto superior direito) ➜ **New repository**
3. Nome: `achadinhos` ➜ marque **Public** ➜ **Create repository**

## 2. Envie os arquivos
1. Descompacte o **achadinhos-nuvem.zip**
2. Na página do repositório, clique em **uploading an existing file**
3. Abra a pasta descompactada, selecione **tudo** (Cmd + A) e arraste para a página
4. Clique em **Commit changes**

## 3. Crie o arquivo que agenda o robô
1. No repositório: **Add file ➜ Create new file**
2. No nome do arquivo, digite exatamente: `.github/workflows/ofertas.yml`
3. Cole o conteúdo do arquivo **ofertas.yml** (abra com o TextEdit, Cmd + A, Cmd + C)
4. **Commit changes**

## 4. Cole suas chaves da Shopee (ficam secretas)
1. **Settings ➜ Secrets and variables ➜ Actions ➜ New repository secret**
2. Nome `SHOPEE_APP_ID` ➜ valor: seu App ID ➜ **Add secret**
3. De novo: nome `SHOPEE_SECRET` ➜ valor: seu Secret ➜ **Add secret**

## 5. Ligue o site
1. **Settings ➜ Pages**
2. Em *Branch*: escolha **main** e a pasta **/docs** ➜ **Save**

## 6. Gere as primeiras ofertas
1. Aba **Actions** ➜ se pedir, clique em **I understand… enable them**
2. Clique em **Gerar ofertas do dia** ➜ **Run workflow** ➜ **Run workflow**
3. Espere ficar ✅ verde (1–2 min)
4. Volte em **Settings ➜ Pages**: lá aparece o link do seu site, tipo `https://seunome.github.io/achadinhos/`

## 7. No celular
1. Abra o link no **Safari** (iPhone) ou **Chrome** (Android)
2. **Compartilhar ➜ Adicionar à Tela de Início** (iPhone) ou **⋮ ➜ Adicionar à tela inicial** (Android)
3. Pronto: toque no ícone 🛍️, escolha o dia, **Copiar legenda** e cole no grupo

## Dia a dia
- Todo dia às 7h30 as ofertas novas aparecem sozinhas (pode atrasar alguns minutos — é normal no GitHub)
- Quer trocar as ofertas de hoje? Aba **Actions ➜ Gerar ofertas do dia ➜ Run workflow**
- Para mudar nicho, horários ou filtros: abra o **config.js** no GitHub ➜ ícone de lápis ✏️ ➜ edite ➜ **Commit changes**

## Importante
- Suas chaves ficam protegidas nos *Secrets* — **nunca** envie o CHAVES.txt para o GitHub
- O site é público, mas só quem tiver o link encontra. Ele mostra apenas as ofertas e seus links de afiliado (que já vão para o grupo mesmo)
- Pode desligar o robô do Mac (tire dos Itens de Início) — não precisa mais dele
