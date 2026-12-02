(() => {
    const root = document.documentElement;
    const layouts = new Map([
        ['/', 'home'],
        ['/training/arena/sandbox', 'ide'],
        ['/training/functions/ide', 'ide'],
        ['/inference/verify', 'inference'],
        ['/model/testing/report', 'report'],
        ['/model/testing/compare', 'compare'],
        ['/model/testing/compare/result', 'report'],
        ['/mirror/detail', 'detail'],
        ['/userCenter', 'settings'],
        ['/keys/docs', 'docs'],
    ]);
    let activePath;
    function syncLayout() {
        const path = location.hash.slice(1).split('?')[0] || '/';
        if (path === activePath) return;
        activePath = path;
        const layout = layouts.get(path) || (path.endsWith('/create') ? 'form' : 'list');
        root.dataset.bcLayout = layout;
        root.dataset.theme = layout === 'ide' ? 'dark' : 'light';
    }
    syncLayout();
    window.addEventListener('hashchange', syncLayout);
    window.addEventListener('popstate', syncLayout);

    // The original router normalizes old hash links with replaceState during startup.
    window.addEventListener('load', syncLayout, { once: true });

    // Several legacy status variants share one style for both queued and running tasks.
    const statusTag = '[class*="_statusTag_"]';
    const neutralLabels = new Set(['排队中', '排队', '等待中', '待运行', '待调度', '调度中', '已终止', '已取消', '已中止', 'Queued', 'Pending', 'Scheduling', 'Cancelled', 'Canceled', 'Terminated']);
    function updateStatus(tag) {
        if (neutralLabels.has(tag.textContent.trim())) tag.dataset.bcStatus = 'neutral';
        else delete tag.dataset.bcStatus;
    }
    const observer = new MutationObserver((updates) => {
        syncLayout();
        if (root.dataset.bcLayout === 'list') {
            const page = document.querySelector(
                '#app main > [class*="_container_"] section[class*="_layout_"]:has(> header h1), ' +
                '#app main > [class*="_container_"] > section[class*="_page_"]:has(> header h1)',
            );
            const title = page?.querySelector(':scope > header h1')?.textContent.trim();
            const group = document.querySelector('#app aside nav a[aria-current="page"]')
                ?.closest('[class*="_section_"]')?.querySelector('[class*="_sectionTitle_"]')?.textContent.trim();
            if (title) {
                page.dataset.bcListTitle = title;
                page.dataset.bcListGroup = group || '';
            }
        }
        for (const update of updates) {
            const target = update.target.nodeType === Node.ELEMENT_NODE ? update.target : update.target.parentElement;
            const containingTag = target?.closest(statusTag);
            if (containingTag) updateStatus(containingTag);
            for (const added of update.addedNodes) {
                if (!(added instanceof Element)) continue;
                if (added.matches(statusTag)) updateStatus(added);
                added.querySelectorAll(statusTag).forEach(updateStatus);
            }
        }
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
})();
