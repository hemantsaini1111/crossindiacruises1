#!/usr/bin/env pwsh

Write-Host "🔧 Starting automated ESLint fixes..." -ForegroundColor Cyan

# Step 1: Auto-fix what ESLint can handle
Write-Host "`n📝 Running ESLint auto-fix..." -ForegroundColor Yellow
npm run lint -- --fix

# Step 2: Run type check
Write-Host "`n🔍 Running TypeScript type check..." -ForegroundColor Yellow
npm run type-check

# Step 3: Show remaining issues
Write-Host "`n📊 Remaining issues:" -ForegroundColor Yellow
npm run lint

Write-Host "`n✅ Automated fixes complete!" -ForegroundColor Green
Write-Host "📋 Check ISSUES_AND_FIXES.md for manual fix instructions" -ForegroundColor Cyan
