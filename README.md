# Toolsnap 静态工具站框架

这个目录是 Toolsnap 的源码目录，构建结果发布到 `/var/www/toolsnap`。

## 目录结构

```text
data/tools.json          工具目录配置，首页卡片和 SEO 从这里读取
src/styles.css           全站公共样式
src/theme.js             全站主题切换逻辑，使用 localStorage: toolsnap-theme
src/search.js            首页工具搜索
src/assets/              LOGO、favicon PNG/SVG 等静态资源
src/tools/json/          JSON 工具页面 HTML 与 JS
src/tools/_template/     新工具模板
build.py                 静态构建脚本，生成 dist/
dist/                    构建产物，不建议手改
```

## 新增工具步骤

1. 在 `data/tools.json` 增加一项工具配置。
2. 复制模板目录：

```bash
cp -r src/tools/_template src/tools/your-tool
```

3. 修改 `src/tools/your-tool/body.html` 和 `src/tools/your-tool/tool.js`。
4. 在 `data/tools.json` 把该工具的 `enabled` 改成 `true`。
5. 运行构建：

```bash
python3 build.py
```

6. 发布：

```bash
sudo find /var/www/toolsnap -mindepth 1 -maxdepth 1 ! -name '.well-known' -exec rm -rf {} +
sudo cp -a dist/. /var/www/toolsnap/
sudo nginx -t && sudo systemctl reload nginx
```

## 给 Cursor 的一句话指令

```text
请在 /home/ecs-user/toolsnap-site 中开发一个新的纯前端工具。先阅读 README.md 和 data/tools.json，复制 src/tools/_template 为 src/tools/<slug>，实现 body.html 和 tool.js，更新 data/tools.json 的工具配置并设 enabled=true，然后运行 python3 build.py，最后用 sudo find /var/www/toolsnap -mindepth 1 -maxdepth 1 ! -name '.well-known' -exec rm -rf {} + && sudo cp -a dist/. /var/www/toolsnap/ && sudo nginx -t && sudo systemctl reload nginx 发布。保持公共 header/footer/SEO/主题逻辑不在工具页重复实现。
```
