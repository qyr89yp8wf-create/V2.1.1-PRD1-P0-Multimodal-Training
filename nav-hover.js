(() => {
  let overlay,anchor,timeout;
  const close=()=>{clearTimeout(timeout);overlay?.remove();overlay=anchor=null;};
  function show(target,kind){
    clearTimeout(timeout);if(target===anchor)return;
    close();anchor=target;overlay=document.createElement('div');overlay.className=kind==='message'?'prd-inbox':'prd-nav-bubble';
    overlay.setAttribute('role',kind==='message'?'region':'tooltip');
    if(kind==='message'){
      overlay.setAttribute('aria-label','消息中心');
      overlay.innerHTML='<header><strong>消息中心</strong><span>全部已读</span></header><section><svg viewBox="0 0 44 34"><rect x="1" y="2" width="42" height="30" rx="4"/><path d="m2 4 20 16L42 4"/></svg>暂无新消息<p>任务状态变化会在这里提醒你</p></section>';
    }else overlay.textContent=target.getAttribute('aria-label')||target.textContent.trim();
    document.body.append(overlay);
    const r=target.getBoundingClientRect(),b=overlay.getBoundingClientRect();
    overlay.style.left=Math.min(innerWidth-b.width-8,r.right+8)+'px';
    overlay.style.top=Math.max(8,Math.min(innerHeight-b.height-8,kind==='message'?r.bottom-b.height:r.top+(r.height-b.height)/2))+'px';
    overlay.onmouseenter=()=>clearTimeout(timeout);overlay.onmouseleave=close;
  }
  const identify=e=>{
    const side=e.target.closest('.bc-sidebar,aside[data-collapsed]');
    if(!side)return;
    const collapsed=side.dataset.collapsed==='true'||side.closest('.bc-app')?.dataset.sidebar==='collapsed';
    const avatar=e.target.closest('.bc-avatar,[class*="_avatarButton_"]');
    const bell=e.target.closest('[data-message-trigger], [class*="_messageButton_"]');
    const link=e.target.closest('a,.prd-nav-toggle,.prd-native-nav-toggle');
    if(bell||collapsed&&avatar)show(bell||avatar,'message');
    else if(link){link.removeAttribute('title');if(collapsed)show(link,'label');else close();}
  };
  document.addEventListener('pointerover',identify);document.addEventListener('focusin',identify);
  const leave=e=>{if(anchor?.contains(e.target)&&!anchor.contains(e.relatedTarget))timeout=setTimeout(close,130);};
  document.addEventListener('pointerout',leave);document.addEventListener('focusout',leave);document.addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  document.addEventListener('scroll',close,true);
})();