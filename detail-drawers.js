(() => {
  function open(isTrain, row, datasets, onChange) {
    if (document.querySelector('#original-detail-frame')) return;
    const frame = document.createElement('iframe');
    frame.id = 'original-detail-frame';
    frame.title = isTrain ? '训练任务详情' : '数据集详情';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:transparent;visibility:hidden';
    const trigger = document.activeElement;
    frame.detailContext = {isTrain, row, datasets, onChange, close() {
      frame.remove();
      trigger?.focus();
    }};
    const route = isTrain ? '/model/train?taskId=' + encodeURIComponent(row.id) : '/data/datasets';
    frame.src = 'reference-ui/index.html#' + route;
    document.body.append(frame);
  }
  window.PRDDetail = {open};
})();

