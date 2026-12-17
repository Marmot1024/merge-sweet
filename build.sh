#!/bin/sh
# 把 config/ 和 src/ 内联进单个 index.html（预览面板和双击打开都能用）
cd "$(dirname "$0")"
python3 - <<'PY'
t = open('index.template.html').read()
for f in ['config/game.js', 'src/game.js', 'src/ui.js']:
    t = t.replace('<script src="%s"></script>' % f, '<script>\n' + open(f).read() + '\n</script>')
open('index.html', 'w').write(t)
PY
