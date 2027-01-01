#!/usr/bin/env python3
"""校验 UI 重做没有破坏前端钩子。用法: python3 tools/check_hooks.py [file.html ...]"""
import json, re, sys, glob, os

BASE = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'hooks_baseline.json'), encoding='utf-8'))

def snap(path):
    s = open(path, encoding='utf-8').read()
    return {
        'ids': set(re.findall(r'\bid="([^"]+)"', s)),
        'classes': set(c for m in re.findall(r'\bclass="([^"]+)"', s) for c in m.split()),
        'onclicks': set(m for m in re.findall(r'on(?:click|input|change|submit|keydown|load)="([^"]+)"', s)),
        'api': set(re.findall(r'/api/[A-Za-z0-9_/{}$.-]+', s)),
        'funcs': set(re.findall(r'function\s+([A-Za-z0-9_$]+)', s)),
    }

def main():
    files = sys.argv[1:] or sorted(f for f in BASE if os.path.basename(f) != 'admin.html')
    bad = 0
    for f in files:
        name = os.path.basename(f)
        if name not in BASE:
            continue
        if not os.path.exists(name):
            print(f'!! {name} 不存在'); bad += 1; continue
        base = {k: set(v) for k, v in BASE[name].items()}
        now = snap(name)
        errs, warns = [], []
        for k, label in (('ids', 'id'), ('onclicks', 'on*处理器'), ('api', 'api 路径'), ('funcs', '函数')):
            missing = sorted(base[k] - now[k])
            if missing:
                errs.append(f'{label} 缺失 {len(missing)}: {missing[:12]}')
        cm = sorted(base['classes'] - now['classes'])
        if cm:
            warns.append(f'class 缺失 {len(cm)}: {cm[:16]}')
        s = open(name, encoding='utf-8').read()
        if 'fonts.loli.net' in s or 'fonts.googleapis.com' in s:
            errs.append('仍有外部字体 CDN')
        for m in re.findall(r'(?:src|href)="(https?://[^"]+)"', s):
            if not any(x in m for x in ('beian.miit.gov.cn', 'aihgt.site')):
                errs.append(f'外部链接: {m}')
        print(('FAIL ' if errs else 'ok   ') + name)
        for e in errs: print('      ✗', e); bad += 1
        for w in warns: print('      ·', w)
    print('\n结果:', 'PASS' if bad == 0 else f'FAIL ({bad} 项)')
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
