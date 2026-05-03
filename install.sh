#!/bin/bash
# Kagaj (कागज) — Universal Installer
# Detects AI agent platform and installs skills to the correct location.
#
# Usage:
#   bash install.sh              # Auto-detect platform
#   bash install.sh claude       # Install for Claude Code
#   bash install.sh cursor       # Install for Cursor
#   bash install.sh cline        # Install for Cline
#   bash install.sh windsurf     # Install for Windsurf
#   bash install.sh codex        # Install for Codex (OpenAI)
#   bash install.sh aider        # Install for Aider
#
# This script copies skill files to the agent's skill directory.
# Data files and scripts are symlinked or copied alongside.

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILLS_DIR="$SCRIPT_DIR"
PLATFORM="${1:-auto}"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info() { echo -e "${GREEN}[kagaj]${NC} $1"; }
warn() { echo -e "${YELLOW}[kagaj]${NC} $1"; }
error() { echo -e "${RED}[kagaj]${NC} $1"; }

# ─── Platform Detection ─────────────────────────────────────────────────────

detect_platform() {
    if [ -d "$HOME/.claude/skills" ]; then
        echo "claude"
    elif [ -d "$HOME/.cursor" ]; then
        echo "cursor"
    elif [ -d "$HOME/.cline" ]; then
        echo "cline"
    elif [ -d "$HOME/.windsurf" ]; then
        echo "windsurf"
    elif command -v aider &> /dev/null; then
        echo "aider"
    elif command -v codex &> /dev/null; then
        echo "codex"
    else
        echo "unknown"
    fi
}

# ─── Install Functions ───────────────────────────────────────────────────────

install_claude() {
    local dest="$HOME/.claude/skills"
    info "Installing for Claude Code → $dest"

    for skill in accountant tax-auditor statutory-auditor tax-advisor; do
        local skill_dir="$dest/kagaj-$skill"
        mkdir -p "$skill_dir/data" "$skill_dir/scripts"

        cp "$SKILLS_DIR/$skill/SKILL.md" "$skill_dir/"
        [ -d "$SKILLS_DIR/$skill/references" ] && cp -r "$SKILLS_DIR/$skill/references" "$skill_dir/"
        [ -d "$SKILLS_DIR/$skill/examples" ] && cp -r "$SKILLS_DIR/$skill/examples" "$skill_dir/"

        cp "$SKILLS_DIR"/data/*.json "$skill_dir/data/" 2>/dev/null
        cp "$SKILLS_DIR"/scripts/calc.js "$skill_dir/scripts/" 2>/dev/null
        cp "$SKILLS_DIR"/scripts/bs-ad-converter.js "$skill_dir/scripts/" 2>/dev/null
        cp "$SKILLS_DIR"/integrations/digital-wallet.js "$skill_dir/scripts/" 2>/dev/null

        info "  ✓ kagaj-$skill installed"
    done
}

install_cursor() {
    local dest="$HOME/.cursor/rules"
    info "Installing for Cursor → $dest"
    mkdir -p "$dest"

    # Cursor uses .cursorrules files — create one that references Kagaj
    cat > "$dest/kagaj.rules" << 'RULES'
# Kagaj (कागज) — Nepal Accounting & Tax Skills

When the user asks about Nepali accounting, tax, VAT, TDS, PAN, NFRS, or compliance:

1. Read the relevant SKILL.md from the project's skill directories:
   - accountant/SKILL.md — Bookkeeping, VAT, TDS, annual closing
   - tax-auditor/SKILL.md — IRD audit simulation
   - statutory-auditor/SKILL.md — Statutory audit under NCA Act 2053
   - tax-advisor/SKILL.md — Personal income tax

2. Reference data/tax-rates.json for current FY 2082/83 rates.

3. Use scripts/calc.js for tax calculations:
   - `node scripts/calc.js income-tax --income <amount> --status individual|couple`
   - `node scripts/calc.js corporate-tax --profit <amount> --rate <rate>`
   - `node scripts/calc.js vat --output <amount> --input <amount>`
   - `node scripts/calc.js tds --amount <amount> --category <category>`
   - `node scripts/calc.js ssf --basic-salary <amount>`
   - `node scripts/calc.js epf --basic-salary <amount>`

4. All tax rates verified against Finance Act 2082 (FY 2082/83).

Key rules:
- Nepal fiscal year: Shrawan 1 to Ashar end (mid-July to mid-July)
- VAT: 13%, threshold NPR 50L (goods) / NPR 20L (services)
- TDS on consultancy: 1.5% with VAT invoice, 15% without
- Corporate tax: 25% general, 30% banks/telecom/tobacco
- SSF: 11% employee + 20% employer = 31%
- Depreciation: WDV method (Schedule 2, ITA 2058)
RULES

    # Copy data files to project
    cp "$SKILLS_DIR"/data/*.json "$dest/../" 2>/dev/null || true

    info "  ✓ Cursor rules installed"
    info "  ✓ Copy skill directories to your project root for full access"
}

install_cline() {
    local dest="$HOME/.cline/rules"
    info "Installing for Cline → $dest"
    mkdir -p "$dest"

    cp "$SKILLS_DIR"/.cursorrules "$dest/kagaj.rules" 2>/dev/null || true

    # Cline also reads from project .clinerules
    if [ -d "$SKILLS_DIR" ]; then
        cp "$SKILLS_DIR/.cursorrules" "$SKILLS_DIR/.clinerules" 2>/dev/null || true
    fi

    info "  ✓ Cline rules installed"
}

install_windsurf() {
    local dest="$HOME/.windsurf/rules"
    info "Installing for Windsurf → $dest"
    mkdir -p "$dest"

    cp "$SKILLS_DIR"/.cursorrules "$dest/kagaj.rules" 2>/dev/null || true

    info "  ✓ Windsurf rules installed"
}

install_codex() {
    info "Installing for Codex → AGENTS.md"
    # Codex reads AGENTS.md from project root
    cp "$SKILLS_DIR/AGENTS.md" "$SKILLS_DIR/" 2>/dev/null || true
    info "  ✓ AGENTS.md ready — add to your project root"
}

install_aider() {
    info "Installing for Aider → .aider.conf.yml"
    # Aider reads .aider.conf.yml or conventions file
    cat > "$SKILLS_DIR/.aider.conf.yml" << 'YAML'
# Kagaj Nepal Accounting Skills
# Reference: accountant/SKILL.md, tax-advisor/SKILL.md
# Data: data/tax-rates.json (FY 2082/83)
YAML
    info "  ✓ Aider config created"
}

# ─── Main ────────────────────────────────────────────────────────────────────

echo ""
echo "  ╔═══════════════════════════════════════╗"
echo "  ║       Kagaj (कागज) Installer          ║"
echo "  ║   Nepal Accounting & Tax AI Skills    ║"
echo "  ╚═══════════════════════════════════════╝"
echo ""

# Detect platform if auto
if [ "$PLATFORM" = "auto" ]; then
    PLATFORM=$(detect_platform)
    info "Detected platform: $PLATFORM"
fi

case "$PLATFORM" in
    claude)   install_claude ;;
    cursor)   install_cursor ;;
    cline)    install_cline ;;
    windsurf) install_windsurf ;;
    codex)    install_codex ;;
    aider)    install_aider ;;
    *)
        warn "Unknown platform. Available: claude, cursor, cline, windsurf, codex, aider"
        warn "Usage: bash install.sh <platform>"
        exit 1
        ;;
esac

echo ""
info "Installation complete!"
info ""
info "Quick start:"
info "  1. Copy company.example.json to company.json"
info "  2. Fill in your company details"
info "  3. Ask your AI agent: 'Calculate my VAT for this month'"
info ""
info "Test the calculator:"
info "  node scripts/calc.js income-tax --income 1200000 --status individual"
echo ""
