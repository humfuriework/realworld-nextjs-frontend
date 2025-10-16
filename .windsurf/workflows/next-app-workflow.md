---
description: this is a windsurf workflow
auto_execution_mode: 1
---

# 🧭 Windsurf + Next.js Development Workflow

This document describes a complete, production-ready workflow for developing Next.js applications using **Windsurf IDE**.  
It covers setup, daily development flow, debugging, version control, and working with Markdown-based documentation or templates.

---

## 🛠️ 1. Environment Setup

### Prerequisites
- **Node.js ≥ 18**
- **pnpm** (recommended) or npm/yarn
- **Git**
- **Windsurf IDE** installed
- **Docker** (optional, for API or containerized workflows)

### Project Setup
```bash
# Clone your Next.js project
git clone https://github.com/your-org/your-project.git
cd your-project

# Install dependencies
pnpm install

# Run dev server
pnpm dev
