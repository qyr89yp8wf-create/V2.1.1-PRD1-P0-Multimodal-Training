(() => {
  function open(isTrain, row, datasets, onChange) {
    if (document.querySelector('#original-detail-frame')) return;
    const frame = document.createElement('iframe');
    frame.id = 'original-detail-frame';
    frame.title = isTrain ? '训练任务详情' : '数据集详情';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:transparent;visibility:hidden';
    const trigger = document.activeElement;
    const loading=document.createElement('aside');
    loading.className='prd-detail-loading';
    loading.setAttribute('aria-label',frame.title);
    const message=document.createElement('span');
    message.setAttribute('role','status');
    message.textContent='正在加载'+frame.title+'…';
    const cancel=document.createElement('button');
    cancel.className='bc-text-btn';cancel.textContent='取消';
    const retry=document.createElement('button');
    retry.className='bc-text-btn';retry.textContent='重试';retry.hidden=true;
    loading.append(message,retry,cancel);
    document.body.append(loading);
    const timer=setTimeout(()=>{
      message.textContent=frame.title+'加载时间较长';
      retry.hidden=false;
    },10000);
    function ready(){clearTimeout(timer);loading.remove();}
    cancel.onclick=()=>frame.detailContext.close();
    retry.onclick=()=>{frame.detailContext.close();open(isTrain,row,datasets,onChange);};
    frame.detailContext = {isTrain, row, datasets, onChange, ready, close() {
      ready();
      frame.remove();
      trigger?.focus();
    }};
    const route = isTrain ? '/model/train?taskId=' + encodeURIComponent(row.id) : '/data/datasets';
    frame.src = 'reference-ui/index.html?v=merged2#' + route;
    document.body.append(frame);
  }
  window.PRDDetail = {open};
})();

