# 🔧 Guia de Instalação do Git - Windows

## ⚠️ O Git não está instalado no seu sistema

Para fazer push do código para GitHub, você precisa instalar o Git primeiro.

---

## 📥 Como Instalar Git

### Passo 1: Download
1. Acesse: https://git-scm.com/download/win
2. Clique em "Click here to download" (Windows)
3. O download começará automaticamente

### Passo 2: Instalação
1. Abra o arquivo `Git-2.x.x-64-bit.exe` (ou versão similar)
2. Clique em "Next" em todas as telas (use as configurações padrão)
3. Importante: **Marque "Git Bash Here"** e **"Git GUI Here"**
4. Clique em "Install"
5. Aguarde a conclusão

### Passo 3: Verificação
1. Abra PowerShell ou CMD
2. Digite: `git --version`
3. Se aparecer algo como "git version 2.xx.x", Git está instalado! ✅

---

## 🚀 Depois de Instalar Git

### Configuração Inicial
```powershell
git config --global user.name "Seu Nome"
git config --global user.email "seu.email@gmail.com"
```

### Fazer Push para GitHub
1. Abra PowerShell na pasta do projeto
2. Execute: `.\push-github.bat`
3. Quando solicitado, insira seu usuário do GitHub: `nicollascesar31-spec`
4. Insira seu **token de acesso pessoal** do GitHub (não sua senha):
   - Vá para: https://github.com/settings/tokens
   - Clique em "Generate new token"
   - Marque: `repo`, `workflow`, `admin:public_key`
   - Copie o token gerado

---

## 💡 Alternativa: GitHub Desktop

Se preferir uma interface visual:

1. Baixe: https://desktop.github.com/
2. Instale normalmente
3. Faça login com sua conta GitHub
4. Abra a pasta do projeto
5. Clique em "Publish repository"
6. Escolha o repositório

---

## ✅ Verificar Instalação

Depois de instalar, no PowerShell execute:

```powershell
cd C:\Users\nicol\Documents\EsfihaSite2
git status
```

Se aparecer informações sobre o repositório, tudo está pronto! 🎉

---

## 🆘 Problemas Comuns

### "git: O termo 'git' não é reconhecido"
- **Solução:** Reinicie o PowerShell ou CMD após instalar Git

### "Permission denied" ao fazer push
- **Solução:** Use um token de acesso (não senha) do GitHub

### "Authentication failed"
- **Solução:** Verifique se digitou corretamente o token/senha

---

## 📚 Próximos Passos

1. Instale Git
2. Configure com seu nome/email
3. Execute `push-github.bat`
4. Verifique no GitHub se tudo foi enviado: https://github.com/nicollascesar31-spec/EsfihariaSite

---

**Após completar estes passos, seu site estará no GitHub!** 🚀
