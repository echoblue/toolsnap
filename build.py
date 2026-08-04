#!/usr/bin/env python3
"""Build Toolsnap static site.

Cursor usage:
  1. Add/update tool metadata in data/tools.json.
  2. Add tool UI in src/tools/<slug>/body.html.
  3. Add optional JS in src/tools/<slug>/tool.js.
  4. Run: python3 build.py
"""
import json
import shutil
from datetime import datetime, timezone
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
DATA = ROOT / 'data'
DIST = ROOT / 'dist'
SITE = 'https://toolsnap.vip'
ICP = '湘ICP备2026029559号'
MPS_RECORD = '湘公网安备43010402002956号'
MPS_RECORD_URL = 'https://beian.mps.gov.cn/#/query/webSearch?code=43010402002956'
UMAMI_URL = 'https://stats.toolsnap.vip/script.js'
UMAMI_WEBSITE_ID = '2c79204c-b3fb-4457-98f5-f490360807a1'


def read(path):
    return Path(path).read_text(encoding='utf-8')


def write(path, content):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')


def copytree(src, dst):
    dst = Path(dst)
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)


def head(title, description, keywords, canonical, schema_type='website'):
    schema = {
        '@context': 'https://schema.org',
        '@type': 'WebSite' if schema_type == 'website' else 'WebApplication',
        'name': 'Toolsnap' if schema_type == 'website' else title.replace(' - Toolsnap', ''),
        'url': canonical,
        'description': description,
    }
    if schema_type != 'website':
        schema.update({'applicationCategory': 'DeveloperApplication', 'operatingSystem': 'Any', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'CNY'}})
    return f'''  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{escape(title)}</title>
  <meta name="description" content="{escape(description)}" />
  <meta name="keywords" content="{escape(keywords)}" />
  <meta name="author" content="Toolsnap" />
  <meta name="robots" content="index,follow" />
  <link rel="canonical" href="{canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Toolsnap" />
  <meta property="og:title" content="{escape(title)}" />
  <meta property="og:description" content="{escape(description)}" />
  <meta property="og:url" content="{canonical}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="{escape(title)}" />
  <meta name="twitter:description" content="{escape(description)}" />
  <meta name="theme-color" content="#1d4ed8" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/svg+xml" href="/assets/logo-mark.svg" />
  <link rel="apple-touch-icon" href="/assets/logo-180.png" />
  <link rel="stylesheet" href="/assets/styles.css" />
  <script defer src="{UMAMI_URL}" data-website-id="{UMAMI_WEBSITE_ID}"></script>
  <script type="application/ld+json">{json.dumps(schema, ensure_ascii=False, separators=(',', ':'))}</script>'''


def footer():
    return f'''<footer class="site-footer">
      <div class="footer-records">
        <span>© Toolsnap · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">{ICP}</a></span>
        <a class="mps-record" href="{MPS_RECORD_URL}" target="_blank" rel="noreferrer">
          <img src="/assets/beian.png" alt="公安备案图标" width="18" height="20" />
          <span>{MPS_RECORD}</span>
        </a>
      </div>
    </footer>'''


def topbar_home():
    return '''<header class="topbar">
      <a class="brand" href="/" aria-label="Toolsnap 首页"><img src="/assets/logo-mark.svg" alt="" width="36" height="36" /><span>Toolsnap</span></a>
      <nav class="nav" aria-label="站点导航">
        <span>工具集</span><span>轻量</span><span>本地处理</span>
        <button class="theme-toggle" data-theme-toggle type="button">切换主题</button>
      </nav>
    </header>'''


def topbar_tool(tool):
    return f'''<div class="topbar tool-topbar">
      <div class="tool-heading">
        <a class="brand-link" href="/" aria-label="Toolsnap 首页"><img src="/assets/logo-mark.svg" alt="" width="36" height="36" /><span>Toolsnap</span></a>
        <h1>{escape(tool['title'])}</h1>
        <p>{escape(tool['description'])}</p>
      </div>
      <div class="tool-actions">
        <button class="theme-toggle" data-theme-toggle type="button">切换主题</button>
        <a class="pill" href="/">返回工具集首页</a>
      </div>
    </div>'''


def render_home(tools):
    enabled = [t for t in tools if t.get('enabled')]
    cards = []
    for tool in enabled:
        cards.append(f'''      <a class="tool-card" href="/{tool['slug']}/" data-keywords="{escape(tool.get('keywords', ''))}">
        <div class="tool-top"><div class="tool-icon">{escape(tool.get('icon', 'T'))}</div><span class="tag">{escape(tool.get('category', '工具'))}</span></div>
        <h3>{escape(tool['title'])}</h3>
        <p>{escape(tool['description'])}</p>
        <div class="tool-meta">打开工具</div>
      </a>''')
    content = f'''<!doctype html>
<html lang="zh-CN">
<head>
{head('Toolsnap 工具集 - 在线开发者小工具', 'Toolsnap 是轻量的在线工具集，提供 JSON 格式化、压缩、校验、树形预览等开发者常用工具，后续会持续增加编码转换、时间戳、文本处理等功能。', 'Toolsnap,在线工具,开发工具,JSON格式化,JSON压缩,JSON校验,工具集', SITE + '/')}
</head>
<body>
  <main class="shell">
    {topbar_home()}
    <section class="hero">
      <div><h1 class="home-title">把常用小工具收在一个清爽的地方</h1><p class="lead">Toolsnap 会逐步沉淀 JSON、编码转换、文本处理、开发调试等工具。当前先以纯前端工具为主，保持打开就能用、数据本地处理。</p></div>
      <aside class="summary" aria-label="工具统计"><div class="value">{len(enabled)}</div><div class="label">当前可用工具。页面保持静态、轻量、快速，适合随手打开就用。</div></aside>
    </section>
    <div class="searchbar"><input id="toolSearch" type="search" placeholder="搜索工具，比如 JSON、Base64、时间戳" autocomplete="off" /></div>
    <div class="section-title"><h2>工具列表</h2><span>纯前端 · 本地处理</span></div>
    <section class="grid" id="toolGrid" aria-label="工具列表">
{chr(10).join(cards)}
    </section>
    <div class="empty" id="emptyState">没有找到匹配的工具。</div>
    {footer()}
  </main>
  <script src="/assets/theme.js" defer></script>
  <script src="/assets/search.js" defer></script>
</body>
</html>
'''
    write(DIST / 'index.html', content)


def render_tool(tool):
    slug = tool['slug']
    tool_dir = SRC / 'tools' / slug
    body_path = tool_dir / 'body.html'
    js_path = tool_dir / 'tool.js'
    if not body_path.exists():
        body_path = SRC / 'tools' / '_template' / 'body.html'
    body = read(body_path)
    script = f'  <script src="/{slug}/tool.js" defer></script>\n' if js_path.exists() else ''
    content = f'''<!doctype html>
<html lang="zh-CN">
<head>
{head(tool.get('seoTitle', tool['title'] + ' - Toolsnap'), tool.get('seoDescription', tool['description']), tool.get('seoKeywords', tool.get('keywords', 'Toolsnap,在线工具')), SITE + f'/{slug}/', 'app')}
</head>
<body>
  <main class="shell wide">
    {topbar_tool(tool)}
    {body}
    {footer()}
  </main>
  <script src="/assets/theme.js" defer></script>
{script}</body>
</html>
'''
    write(DIST / slug / 'index.html', content)
    if js_path.exists():
        shutil.copy2(js_path, DIST / slug / 'tool.js')


def render_support_files(tools):
    urls = [SITE + '/'] + [SITE + f"/{t['slug']}/" for t in tools if t.get('enabled')]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    today = datetime.now(timezone.utc).date().isoformat()
    for url in urls:
        sitemap.append(f'  <url><loc>{url}</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq><priority>{"1.0" if url.endswith("/") and url == SITE + "/" else "0.8"}</priority></url>')
    sitemap.append('</urlset>')
    sitemap_content = '\n'.join(sitemap) + '\n'
    write(DIST / 'sitemap.xml', sitemap_content)
    write(DIST / 'site.xml', sitemap_content)
    write(DIST / 'robots.txt', 'User-agent: *\nAllow: /\nDisallow: /.git\nDisallow: /.env\nSitemap: https://toolsnap.vip/sitemap.xml\nSitemap: https://toolsnap.vip/site.xml\n')


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    tools = json.loads(read(DATA / 'tools.json'))
    copytree(SRC / 'assets', DIST / 'assets')
    shutil.copy2(SRC / 'favicon.ico', DIST / 'favicon.ico')
    for verify_file in SRC.glob('baidu_verify_*.html'):
        shutil.copy2(verify_file, DIST / verify_file.name)
    shutil.copy2(SRC / 'styles.css', DIST / 'assets' / 'styles.css')
    shutil.copy2(SRC / 'theme.js', DIST / 'assets' / 'theme.js')
    shutil.copy2(SRC / 'search.js', DIST / 'assets' / 'search.js')
    render_home(tools)
    for tool in tools:
        if tool.get('enabled'):
            render_tool(tool)
    render_support_files(tools)
    print(f'Built {DIST}')


if __name__ == '__main__':
    main()
