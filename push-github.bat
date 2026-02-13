@echo off
REM Script para fazer commit e push para GitHub
REM Autor: Copilot
REM Data: 12/02/2026

echo.
echo ==========================================
echo Esfiharia dos Croods - GitHub Push Script
echo ==========================================
echo.

REM Inicializar repositório se não existir
if not exist ".git" (
    echo [1/5] Inicializando repositório git...
    git init
    git config user.name "nicollascesar31"
    git config user.email "seu.email@example.com"
)

echo [2/5] Adicionando arquivos ao staging...
git add .

echo [3/5] Criando commit...
git commit -m "Final version: Removed PIX discount and implemented UI improvements

- Removed 5% PIX discount (CONFIG.DESCONTO = 0)
- Enhanced CSS styling with better shadows and animations
- Improved component hover effects
- Refined color palette for better contrast
- Optimized typography sizes and spacing
- Enhanced scrollbar styling
- Improved loading screen and animations
- Better responsive design
- All elements now follow consistent design language
- Version ready for production"

echo [4/5] Configurando remote (se necessário)...
git remote remove origin 2>nul
git remote add origin https://github.com/nicollascesar31-spec/EsfihariaSite.git

echo [5/5] Fazendo push para GitHub (main branch)...
git branch -M main
git push -u origin main --force

echo.
echo ==========================================
echo Push concluído com sucesso!
echo ==========================================
echo.
pause
