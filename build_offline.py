#!/usr/bin/env python3
"""零依赖打包脚本：将整个多科目网页 App 合并为单个可离线运行的 HTML 文件（适配鸿蒙/安卓/电脑）"""
import os, re

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "离线单文件版-期末速通(计网+Python+PG+高数+马原).html")

def read_text(rel):
    with open(os.path.join(BASE, rel), "r", encoding="utf-8") as f:
        return f.read()

html = read_text("index.html")
css = read_text("css/style.css")

# 内联 CSS（兼容带 ?v=... 版本号）
html = re.sub(r'<link rel="stylesheet" href="css/style\.css(?:\?[^"]*)?" />', lambda _: f"<style>\n{css}\n</style>", html)
# 移除离线单文件不需要的 manifest、Google Fonts 外链和 serviceWorker（确保断网秒开）
html = re.sub(r'\s*<link rel="manifest" href="manifest\.json" />', "", html)
html = re.sub(r'\s*<link rel="preconnect" href="https://fonts\.[^"]+"[^>]*/>', "", html)
html = re.sub(r'\s*<link href="https://fonts\.googleapis\.com/[^"]+" rel="stylesheet" />', "", html)
html = re.sub(r"\s*<script>\s*if \('serviceWorker'[\s\S]*?</script>", "", html)

# 依次内联全部 JS 文件（兼容带 ?v=... 版本号）
scripts = [
    "courses/registry.js",
    "courses/net-2026.js",
    "courses/net-2026-bank.js",
    "courses/py-2026.js",
    "courses/py-2026-bank.js",
    "courses/pg-2026.js",
    "courses/pg-2026-bank.js",
    "courses/math-2026.js",
    "courses/math-2026-bank.js",
    "courses/marx-2026.js",
    "courses/marx-2026-bank.js",
    "courses/lesson-drills.js",
    "js/labs-net.js",
    "js/labs-py.js",
    "js/labs-pg.js",
    "js/labs-math.js",
    "js/labs-marx.js",
    "js/engine.js",
    "js/recite-studio.js",
    "js/power-tools.js",
    "js/ai-tutor.js",
]
for s in scripts:
    code = read_text(s).replace("</script>", "<\\/script>")
    pattern = r'<script src="' + re.escape(s) + r'(?:\?[^"]*)?"></script>'
    html = re.sub(pattern, lambda _, s=s, code=code: f"<script>\n/* === {s} === */\n{code}\n</script>", html)

with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)

size_kb = os.path.getsize(OUT) / 1024
print(f"Built offline bundle: {OUT} ({size_kb:.1f} KB)")
