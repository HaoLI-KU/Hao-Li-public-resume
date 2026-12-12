# ---------------------------------------------------------------------------
# Web CV — public site repository
#
#   make            show help
#   make serve      local preview at http://localhost:8000
#   make check      validate all pages (links, anchors, parity, privacy)
#   make tex tex-cn rebuild both PDFs from the private LaTeX repository
#   make travel     rebuild the trip and home pages from content/ (and the search index)
#   make search     rebuild the site search index after changing page text
#   make deploy     commit and push (a GitHub Actions workflow publishes site/)
#
#   Which procedure to follow for which update: workflow/README.md.
# ---------------------------------------------------------------------------

SHELL := /bin/bash
PYTHON ?= python3
PORT ?= 8000

REPO := $(abspath $(dir $(lastword $(MAKEFILE_LIST))))
PRIVATE ?= $(REPO)/../LI-Hao-Resume
WEB := $(REPO)/site
BUILD := $(REPO)/.cache
PDF_SRC ?= $(REPO)/CV_HaoLi_EN.pdf
PDF_ALT := $(PRIVATE)/CV_EN/CV_HaoLi_EN.pdf
PDF_DEST := $(WEB)/assets/files/CV_HaoLi_EN.pdf
PDF_CN_SRC ?= $(REPO)/CV_HaoLi_CN.pdf
PDF_CN_ALT := $(PRIVATE)/CV_CN/CV_HaoLi_CN.pdf
PDF_CN_DEST := $(WEB)/assets/files/CV_HaoLi_CN.pdf
# Print previews: home and publications pages under site/ (research and life are web-only).
PRINT_PAGES := index.html publications/index.html zh/index.html zh/publications/index.html
CHROME ?= /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
SITE_URL ?= http://localhost:$(PORT)
MSG ?= Update web CV

.DEFAULT_GOAL := help
.PHONY: help serve open check pdf tex tex-cn travel search globe print og-card clean package deploy

help:
	@echo ""
	@echo "  Web CV — available targets"
	@echo ""
	@echo "  make serve      Local preview at $(SITE_URL) (Chinese page: $(SITE_URL)/zh/)"
	@echo "  make open       Open the local site in a browser"
	@echo "  make check      Check all pages: HTML, links, anchors, assets, parity, privacy"
	@echo "  make pdf        Copy already-compiled EN + CN PDFs into site/assets/files"
	@echo "  make tex        Compile the English LaTeX CV (pdfLaTeX) and sync the PDF"
	@echo "  make tex-cn     Compile the Chinese LaTeX CV (XeLaTeX) and sync the PDF"
	@echo "  make travel     Build trip and home pages from content/ (photos via ImageMagick), then the search index"
	@echo "  make search     Rebuild the site search index (site/assets/data/search.*.json) from the pages"
	@echo "  make globe      Rebuild the globe's land dots (site/assets/data/globe-land*.json)"
	@echo "  make print      Render A4 print-to-PDF previews of the home and publications pages"
	@echo "  make og-card    Render site/assets/img/og-card.png from tools/og-card.html"
	@echo "  make clean      Remove caches and generated files"
	@echo "  make package    Create dist/web-cv.zip of site/ for drag-and-drop hosting"
	@echo "  make deploy     Commit and push (Pages publishes from main)"
	@echo ""

serve:
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory site

open:
	@open "$(SITE_URL)" 2>/dev/null || xdg-open "$(SITE_URL)" 2>/dev/null || echo "Open $(SITE_URL)"

check:
	@$(PYTHON) tools/check_site.py

# Copy PDFs that were compiled elsewhere: the repository root first, then the
# copies committed in the private repository.
pdf:
	@if [ -f "$(PDF_SRC)" ]; then src="$(PDF_SRC)"; \
	elif [ -f "$(PDF_ALT)" ]; then src="$(PDF_ALT)"; \
	else echo "!! No English PDF found. Put it at $(PDF_SRC) or run 'make tex'."; exit 1; fi; \
	cp "$$src" "$(PDF_DEST)"; \
	echo "✓ English PDF synced from $$src"
	@if [ -f "$(PDF_CN_SRC)" ]; then src="$(PDF_CN_SRC)"; \
	elif [ -f "$(PDF_CN_ALT)" ]; then src="$(PDF_CN_ALT)"; \
	else echo "!! No Chinese PDF found. Put it at $(PDF_CN_SRC) or run 'make tex-cn'."; exit 1; fi; \
	cp "$$src" "$(PDF_CN_DEST)"; \
	echo "✓ Chinese PDF synced from $$src"

# Compile from the private LaTeX repository. All build output goes to .cache/
# in this repository, so the private repository is never modified.
tex:
	@if [ ! -d "$(PRIVATE)/CV_EN" ]; then \
		echo "!! LaTeX source not found at $(PRIVATE)/CV_EN"; \
		echo "   Set PRIVATE=/path/to/LI-Hao-Resume or copy the PDF and run 'make pdf'."; \
		exit 1; \
	fi
	@mkdir -p "$(BUILD)/en"
	@cd "$(PRIVATE)/CV_EN" && latexmk -pdf -interaction=nonstopmode -halt-on-error \
		-outdir="$(BUILD)/en" CV_HaoLi_EN.tex
	@cp "$(BUILD)/en/CV_HaoLi_EN.pdf" "$(PDF_DEST)"
	@echo "✓ English LaTeX compiled and PDF synced"

tex-cn:
	@if [ ! -d "$(PRIVATE)/CV_CN" ]; then \
		echo "!! LaTeX source not found at $(PRIVATE)/CV_CN"; \
		echo "   Set PRIVATE=/path/to/LI-Hao-Resume or copy the PDF and run 'make pdf'."; \
		exit 1; \
	fi
	@mkdir -p "$(BUILD)/cn"
	@cd "$(PRIVATE)/CV_CN" && latexmk -xelatex -interaction=nonstopmode -halt-on-error \
		-outdir="$(BUILD)/cn" CV_HaoLi_CN.tex
	@cp "$(BUILD)/cn/CV_HaoLi_CN.pdf" "$(PDF_CN_DEST)"
	@echo "✓ Chinese LaTeX compiled and PDF synced"

# Trip pages, web photos and the trip list in both main pages (workflow/add-trip.md),
# then the globe's detail land around the pins (only when a pin changed) and the search index.
travel:
	@$(PYTHON) tools/build_travel.py
	@$(PYTHON) tools/build_globe.py --detail
	@$(PYTHON) tools/build_search.py

# Site search index from the published pages; make check fails when it is stale.
search:
	@$(PYTHON) tools/build_search.py

# Land dots of the travel globe, all five layers; needs network once (Natural Earth, cached in .cache/).
globe:
	@$(PYTHON) tools/build_globe.py

print:
	@for page in $(PRINT_PAGES); do \
		name=$$(dirname "$$page" | sed 's|^\.$$||; s|/|_|g'); \
		out="CV_HaoLi_web_print$${name:+_$$name}.pdf"; \
		"$(CHROME)" --headless=new --no-sandbox --disable-gpu \
			--disable-crash-reporter --disable-breakpad --no-first-run \
			--user-data-dir="$${TMPDIR:-/tmp}/cv-print-profile" \
			--no-pdf-header-footer --virtual-time-budget=10000 \
			--print-to-pdf="$$out" "file://$(WEB)/$$page" 2>/dev/null; \
	done
	@echo "✓ Print previews: CV_HaoLi_web_print*.pdf"

# Social-sharing card (1200 x 630). The template has no metrics, so re-run this
# only when the name, role, affiliation or portrait changes.
og-card:
	@"$(CHROME)" --headless=new --disable-gpu --no-first-run --hide-scrollbars \
		--user-data-dir="$${TMPDIR:-/tmp}/cv-og-profile" \
		--window-size=1200,630 --virtual-time-budget=8000 \
		--screenshot="$(WEB)/assets/img/og-card.png" "file://$(REPO)/tools/og-card.html" 2>/dev/null
	@echo "✓ site/assets/img/og-card.png"

clean:
	@find . -name '.DS_Store' -delete
	@rm -rf __pycache__ tools/__pycache__ .cache dist
	@rm -f CV_HaoLi_web_print*.pdf
	@echo "✓ Cleaned caches and generated files"

package: clean
	@mkdir -p dist
	@cd site && zip -qr ../dist/web-cv.zip . -x '*.DS_Store'
	@zip -qj dist/web-cv.zip LICENSE
	@echo "✓ dist/web-cv.zip"

deploy: check
	@if ! git -C "$(REPO)" config user.email >/dev/null 2>&1; then \
		git -C "$(REPO)" config user.name "$$(git -C "$(REPO)" log -1 --format=%an)"; \
		git -C "$(REPO)" config user.email "$$(git -C "$(REPO)" log -1 --format=%ae)"; \
	fi
	@git -C "$(REPO)" add .
	@if git -C "$(REPO)" diff --cached --quiet; then \
		echo "Nothing to commit."; \
	else \
		git -C "$(REPO)" commit -m "$(MSG)"; \
	fi
	@git -C "$(REPO)" push
	@echo "✓ Pushed — the GitHub Actions workflow publishes site/ to GitHub Pages"
