/**
 * 站点自定义脚本（由主题 footer/components/script.html 自动加载）
 * - 代码块复制
 * - 长代码块折叠 / 展开
 * - Docker 学习路径游戏化逻辑
 */

import { initDockerCourse } from './docker-course';

const COPY_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2"/></svg>';

const CHECK_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';

const CHEVRON_UP = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';

const CHEVRON_DOWN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

const ZOOM_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';

const ZOOM_OUT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';

const CLOSE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

function getCodeElement(wrapper: Element): HTMLElement | null {
    const codes = wrapper.querySelectorAll('code');
    if (!codes.length) return null;
    return codes[codes.length - 1] as HTMLElement;
}

function resetCopyButton(btn: HTMLButtonElement) {
    btn.classList.remove('copied');
    const icon = btn.querySelector('.copy-icon');
    const text = btn.querySelector('.copy-text');
    if (icon) icon.innerHTML = COPY_ICON;
    if (text) text.textContent = '复制';
    btn.setAttribute('aria-label', '复制代码');
}

async function copyCode(btn: HTMLButtonElement) {
    const wrapper = btn.closest('.code-block-wrapper');
    if (!wrapper) return;

    const codeEl = getCodeElement(wrapper);
    if (!codeEl) return;

    const text = (codeEl.innerText || codeEl.textContent || '').replace(/\n+$/, '');

    try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('copied');
        const icon = btn.querySelector('.copy-icon');
        const label = btn.querySelector('.copy-text');
        if (icon) icon.innerHTML = CHECK_ICON;
        if (label) label.textContent = '已复制';
        btn.setAttribute('aria-label', '代码已复制');
        window.setTimeout(() => resetCopyButton(btn), 1800);
    } catch (err) {
        console.error('复制失败:', err);
    }
}

function toggleCode(btn: HTMLButtonElement) {
    const wrapper = btn.closest('.code-block-wrapper');
    const content = wrapper?.querySelector('.code-block-content');
    if (!content) return;

    const collapsed = content.classList.toggle('collapsed');
    const icon = btn.querySelector('.toggle-icon');
    const label = btn.querySelector('.toggle-text');
    if (icon) icon.innerHTML = collapsed ? CHEVRON_DOWN : CHEVRON_UP;
    if (label) label.textContent = collapsed ? '展开' : '折叠';
}

function zoomCode(btn: HTMLButtonElement) {
    const wrapper = btn.closest('.code-block-wrapper');
    if (!wrapper) return;

    const codeEl = getCodeElement(wrapper);
    const lang = wrapper.getAttribute('data-lang') || 'text';
    const source = codeEl ? (codeEl.innerText || codeEl.textContent || '').replace(/\n+$/, '') : '';

    const existing = document.querySelector('.code-zoom-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'code-zoom-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '代码放大阅读');

    const dialog = document.createElement('div');
    dialog.className = 'code-zoom-dialog';

    const header = document.createElement('div');
    header.className = 'code-zoom-header';

    const langLabel = document.createElement('span');
    langLabel.className = 'code-zoom-lang';
    langLabel.textContent = lang;

    const actions = document.createElement('div');
    actions.className = 'code-zoom-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-zoom-btn code-zoom-copy';
    copyBtn.setAttribute('aria-label', '复制代码');
    copyBtn.innerHTML = '<span class="copy-icon">' + COPY_ICON + '</span><span class="copy-text">复制</span>';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'code-zoom-btn code-zoom-close';
    closeBtn.setAttribute('aria-label', '关闭');
    closeBtn.title = '关闭 (Esc)';
    closeBtn.innerHTML = '<span class="zoom-icon">' + CLOSE_ICON + '</span>';

    actions.appendChild(copyBtn);
    actions.appendChild(closeBtn);
    header.appendChild(langLabel);
    header.appendChild(actions);

    const body = document.createElement('pre');
    body.className = 'code-zoom-body';
    const code = document.createElement('code');
    code.textContent = source;
    body.appendChild(code);

    dialog.appendChild(header);
    dialog.appendChild(body);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    const close = () => {
        overlay.classList.remove('open');
        document.body.classList.remove('code-zoom-active');
        window.setTimeout(() => overlay.remove(), 200);
    };

    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(source);
            copyBtn.classList.add('copied');
            const icon = copyBtn.querySelector('.copy-icon');
            const label = copyBtn.querySelector('.copy-text');
            if (icon) icon.innerHTML = CHECK_ICON;
            if (label) label.textContent = '已复制';
            window.setTimeout(() => {
                copyBtn.classList.remove('copied');
                if (icon) icon.innerHTML = COPY_ICON;
                if (label) label.textContent = '复制';
            }, 1800);
        } catch (err) {
            console.error('复制失败:', err);
        }
    });

    closeBtn.addEventListener('click', close);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
    });

    document.addEventListener('keydown', function onKey(e) {
        if (e.key === 'Escape') {
            close();
            document.removeEventListener('keydown', onKey);
        }
    });

    requestAnimationFrame(() => {
        overlay.classList.add('open');
    });
    document.body.classList.add('code-zoom-active');
}

function init() {
    document.querySelectorAll<HTMLButtonElement>('.code-block-copy').forEach(btn => {
        btn.addEventListener('click', () => copyCode(btn));
    });

    document.querySelectorAll<HTMLButtonElement>('.code-block-toggle').forEach(btn => {
        btn.addEventListener('click', () => toggleCode(btn));
    });

    document.querySelectorAll<HTMLButtonElement>('.code-block-zoom').forEach(btn => {
        btn.addEventListener('click', () => zoomCode(btn));
    });

    initDockerCourse();
}

if (document.readyState === 'complete') {
    init();
} else {
    window.addEventListener('load', () => window.setTimeout(init, 0));
}
