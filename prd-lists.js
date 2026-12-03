(() => {
  const date = '2026-11-26 16:22:00';
  const train = [
    {id:'501',name:'科研问答 SFT',status:'success',progress:100},
    {id:'502',name:'科研问答训练草稿',status:'draft',progress:0},
    {id:'503',name:'数学推理训练',status:'running',progress:52,arena:'数学推理环境'}
  ].map(r=>({time:date,model:'Qwen3-8B',method:'SFT / LoRA',settings:{任务名称:r.name,基础模型:'Qwen3-8B',训练方式:'SFT / LoRA'},...r}));
  train.unshift({id:'504',name:'图文 SFT 指标示例（MoE + MTP）',status:'success',progress:100,time:'2026-11-28 15:40:00',model:'图文 MoE 演示模型',method:'SFT / 全量',settings:{模态类型:'图文',训练数据:'科研图表问答',训练数据ID:'DS-512',验证数据:'独立验证集',指定验证集:'科研图表独立验证集（示例）',指定验证集ID:'DS-513'}});
  const datasets = [
    ['201','科研问答训练集','模型训练','1200'],
    ['202','数学推理题库','任务环境','200'],
    ['203','科研问答评测集','评测','200'],
    ['204','批量推理输入集','推理','200'],
    ['DS-512','科研图表问答','模型训练','10','图文'],
    ['205','科研术语问答','模型训练','248','文本','2026-11-27 09:12:00'],
    ['206','图表问答扩展集','模型训练','3','图文','2026-11-27 15:40:00'],
    ['207','科研问答环境评测结果','任务环境评测结果','156'],
    ['DS-513','科研图表独立验证集（示例）','任务环境评测结果','10','图文']
  ].map(([id,name,use,count,mode='文本',time=date])=>({id,name,use,count,mode,time,coverage:mode==='图文'?0:2,state:'已发布'}));
  const labels={success:'训练已完成',draft:'未提交',running:'训练中',queued:'等待中',failed:'异常',stopped:'已终止',partial:'部分失败'};
  const purposes={评测:'评测数据集',推理:'推理任务数据集'};
  const initialRows = isTrain => isTrain ? train : datasets;
  const editable = r => ['draft','failed','stopped'].includes(r.status);

  function mount(isTrain, options) {
    document.body.classList.add('prd-reference-list');
    const table=document.querySelector('.bc-table'), head=table.tHead.rows[0], body=table.tBodies[0];
    const widths=isTrain?[240,140,180,180,120,140,140,180,190]:[240,120,120,120,140,120,180,190];
    table.style.minWidth=widths.reduce((sum,width)=>sum+width,0)+'px';
    [...table.querySelectorAll('col')].forEach((col,i)=>{col.style.width=widths[i]+'px';});
    const footer=document.querySelector('.bc-table-footer')||table.parentElement.appendChild(Object.assign(document.createElement('div'),{className:'bc-table-footer'}));
    const scroller=document.createElement('div');scroller.className='prd-table-scroll';scroller.tabIndex=0;
    scroller.setAttribute('aria-label','横向滚动表格');table.before(scroller);scroller.append(table);
    const viewport=document.createElement('div');
    viewport.className='prd-table-viewport';
    scroller.before(viewport);viewport.append(scroller);
    const actionHead=()=>table.tHead.rows[0].lastElementChild;
    function syncActionEdge(){
      const remaining=scroller.scrollWidth-scroller.clientWidth-scroller.scrollLeft;
      viewport.classList.toggle('has-covered-columns',remaining>1);
      viewport.style.setProperty('--action-width',actionHead().getBoundingClientRect().width+'px');
      viewport.style.setProperty('--table-height',scroller.clientHeight+'px');
    }
    const edgeObserver=new ResizeObserver(syncActionEdge);
    [scroller,table].forEach(el=>edgeObserver.observe(el));
    scroller.addEventListener('scroll',()=>{syncActionEdge();closePopovers();});
    const dismissRowMenu=()=>scroller.querySelector('.prd-row-menu:popover-open')?.hidePopover();
    document.addEventListener('scroll',dismissRowMenu,true);
    window.addEventListener('resize',dismissRowMenu);
    const guide=document.querySelector('.bc-steps'), header=document.querySelector('.bc-page-header');
    const button=(text,cls='')=>Object.assign(document.createElement('button'),{type:'button',textContent:text,className:cls});
    const toggle=button('收起说明','prd-intro-toggle');
    const arrow=document.createElement('span');arrow.className='prd-intro-arrow';arrow.setAttribute('aria-hidden','true');toggle.append(arrow);
    toggle.setAttribute('aria-expanded','true');
    const title=document.createElement('div');title.className='prd-list-title';header.prepend(title);title.append(header.querySelector('h1'),toggle);
    toggle.onclick=()=>{guide.hidden=!guide.hidden;toggle.firstChild.textContent=guide.hidden?'展开说明':'收起说明';toggle.setAttribute('aria-expanded',String(!guide.hidden));};
    const search=header.querySelector('input');
    search.type='search';search.oninput=()=>{page=1;draw();};
    const tableRows=()=>options.rows();
    const status=r=>isTrain?(labels[r.status]||r.status):r.state;
    const method=r=>r.method?.split(' / ')[0]||'SFT';
    const update=r=>r.method?.split(' / ')[1]||'LoRA';
    const age=r=>r.time||date;
    const mode=r=>PRDModels.displayMode(isTrain?(r.settings?.['模态类型']||(r.settings?.['图文训练集']?'图文':'文本')):r.mode);
    const fields=isTrain?
      [null,[status,true,true],[r=>+r.progress,true,false],[r=>r.model,false,true],[mode,false,true],[method,true,true],[update,true,true],[age,true,false],null]:
      [null,[status,false,true],[r=>+r.count,true,false],[mode,false,true],[r=>purposes[r.use]||r.use,false,true],[r=>+(r.coverage||0),true,false],[age,true,false],null];
    let page=1,size=10,sortIndex=fields.length-2,direction=-1;
    const filters=new Map(), sortButtons=new Map(), filterButtons=new Map();
    function closePopovers(except){document.querySelectorAll('.prd-pop[open]').forEach(x=>{if(x!==except)x.open=false;});}
    function placePopover(details,panel){
      const rect=details.getBoundingClientRect();
      panel.style.top=(rect.bottom+4)+'px';
      panel.style.right=Math.max(8,innerWidth-rect.right)+'px';
    }
    const icon=(element,name)=>{
      const image=Object.assign(document.createElement('img'),{src:'assets/table/'+name+'.svg',alt:''});
      element.replaceChildren(image);
    };
    document.addEventListener('click',e=>{if(!e.target.closest('.prd-pop'))closePopovers();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closePopovers();});
    fields.forEach((field,i)=>{
      if(!field)return;
      const th=head.cells[i], label=th.textContent.trim(), tools=document.createElement('span');tools.className='prd-head-tools';
      if(field[1]){
        const sort=button('','prd-tool');sort.setAttribute('aria-label','排序：'+label);
        sort.onclick=()=>{if(sortIndex===i)direction=direction===-1?1:-1;else{sortIndex=i;direction=1;}page=1;draw();};
        tools.append(sort);sortButtons.set(i,sort);
      }
      if(field[2]){
        const details=document.createElement('details');details.className='prd-pop prd-filter';
        const filterToggle=document.createElement('summary');filterToggle.setAttribute('aria-label','筛选：'+label);
        const panel=document.createElement('div');panel.className='prd-pop-body';
        details.append(filterToggle,panel);tools.append(details);filterButtons.set(i,filterToggle);
        details.addEventListener('toggle',()=>{
          if(!details.open)return;
          closePopovers(details);placePopover(details,panel);panel.replaceChildren();
          const vals=[...new Set(tableRows().map(field[0]).filter(Boolean))];
          const selected=filters.get(i)||new Set(vals);
          for(const v of vals){
            const l=document.createElement('label'), box=Object.assign(document.createElement('input'),{type:'checkbox',value:v,checked:selected.has(v)});
            l.append(box,' '+v);panel.append(l);
          }
          const reset=button('重置'), apply=button('确定');
          reset.onclick=()=>{filters.delete(i);page=1;details.open=false;draw();};
          apply.onclick=()=>{const checked=new Set([...panel.querySelectorAll('input:checked')].map(x=>x.value));if(checked.size===vals.length)filters.delete(i);else filters.set(i,checked);page=1;details.open=false;draw();};
          panel.append(reset,apply);
        });
      }
      th.append(tools);
    });
    function action(label,row,disabled=false){
      const b=button(label,'bc-text-btn');b.disabled=disabled;
      b.onclick=e=>{e.stopPropagation();options.action(label,row);};
      if(disabled)b.title='当前状态不支持此操作';
      return b;
    }
    function addRow(row){
      const tr=body.insertRow();tr.dataset.id=row.id;
      const name=tr.insertCell();const nameLink=action('详情',row);nameLink.textContent=row.name;name.append(nameLink);
      const id=document.createElement('small');id.textContent='ID:'+row.id;name.append(id);
      const badge=document.createElement('span');badge.textContent=status(row);badge.className='prd-list-status';badge.dataset.state=row.status||row.state;tr.insertCell().append(badge);
      if(isTrain){
        const progress=document.createElement('progress');progress.max=100;progress.value=Number(row.progress)||0;progress.className=row.status==='success'?'is-success':'';
        const cell=tr.insertCell();cell.append(progress,' '+progress.value+'%');
      }
      for(const value of (isTrain?[row.model,mode(row),method(row),update(row),age(row)]:[(+row.count||0).toLocaleString('zh-CN'),mode(row),purposes[row.use]||row.use,row.coverage||0,age(row)]))tr.insertCell().textContent=value;
      const cell=tr.insertCell();cell.className='prd-row-actions';
      cell.append(action('编辑',row,isTrain?!editable(row):row.state==='已发布'),action('详情',row));
      if(isTrain){
        cell.append(action('复制',row));
        const more=button('更多','bc-text-btn prd-more');
        const panel=document.createElement('div');
        panel.className='prd-pop-body prd-row-menu';
        panel.popover='auto';
        more.popoverTargetElement=panel;
        panel.append(action('终止',row,!['queued','running'].includes(row.status)),action('删除',row,row.status!=='draft'));
        panel.addEventListener('click',()=>panel.hidePopover(),true);
        panel.addEventListener('beforetoggle',e=>{
          if(e.newState!=='open')return;
          closePopovers();
          const rect=more.getBoundingClientRect();
          panel.style.right=Math.max(8,innerWidth-rect.right)+'px';
          const above=rect.bottom+92>innerHeight && rect.top>92;
          panel.style.top=above?'auto':(rect.bottom+4)+'px';
          panel.style.bottom=above?(innerHeight-rect.top+4)+'px':'auto';
        });
        cell.append(more,panel);
      }else cell.append(action('发布',row,row.state==='已发布'),action('删除',row,row.state==='已发布'));
    }
    function draw(){
      const q=search.value.trim().toLowerCase();
      const result=tableRows().filter(r=>[r.name,r.id,r.arena||''].some(x=>String(x).toLowerCase().includes(q))&&[...filters].every(([i,vals])=>vals.has(fields[i][0](r))));
      const key=fields[sortIndex][0];
      result.sort((a,b)=>direction*(typeof key(a)==='number'?key(a)-key(b):String(key(a)).localeCompare(String(key(b)),'zh-CN')));
      sortButtons.forEach((b,i)=>{icon(b,i===sortIndex?(direction===1?'sort-up-active':'sort-down-active'):'sort');head.cells[i].setAttribute('aria-sort',i===sortIndex?(direction===1?'ascending':'descending'):'none');});
      filterButtons.forEach((b,i)=>icon(b,filters.has(i)?'filter-active':'filter'));
      const max=Math.max(1,Math.ceil(result.length/size));page=Math.min(max,page);
      body.replaceChildren();result.slice((page-1)*size,page*size).forEach(addRow);
      if(!result.length){const td=body.insertRow().insertCell();td.colSpan=fields.length;td.className='prd-no-rows';td.textContent='暂无符合条件的记录';}
      footer.replaceChildren();footer.append(Object.assign(document.createElement('span'),{textContent:'共 '+result.length+' 条'}));
      const controls=document.createElement('div');controls.className='prd-page-controls';
      const prev=button('‹'),next=button('›');prev.disabled=page===1;next.disabled=page===max;prev.setAttribute('aria-label','上一页');next.setAttribute('aria-label','下一页');prev.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};
      const current=button(String(page),'prd-current');current.setAttribute('aria-current','page');current.disabled=true;
      const sizes=button(size+' 条/页','prd-size-trigger');
      sizes.setAttribute('aria-label','每页条数，当前 '+size+' 条');
      sizes.setAttribute('aria-haspopup','listbox');
      sizes.setAttribute('aria-expanded','false');
      const menu=document.createElement('div');
      menu.className='prd-size-menu';
      menu.popover='auto';
      menu.setAttribute('role','listbox');
      menu.setAttribute('aria-label','每页条数');
      sizes.popoverTargetElement=menu;
      [10,20,50].forEach(n=>{
        const item=button(n+' 条/页');
        item.setAttribute('role','option');
        item.setAttribute('aria-selected',String(n===size));
        item.onclick=()=>{menu.hidePopover();size=n;page=1;draw();footer.querySelector('.prd-size-trigger').focus();};
        menu.append(item);
      });
      menu.addEventListener('beforetoggle',e=>{
        const open=e.newState==='open';
        sizes.setAttribute('aria-expanded',String(open));
        if(open){
          const r=sizes.getBoundingClientRect();
          menu.style.left=r.left+'px';
          menu.style.top=(innerHeight-r.bottom>=132?r.bottom+4:r.top-128)+'px';
        }
      });
      menu.addEventListener('toggle',()=>{if(menu.matches(':popover-open'))menu.querySelector('[aria-selected=true]').focus();});
      menu.onkeydown=e=>{
        const items=[...menu.children],pos=items.indexOf(document.activeElement);
        if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(pos+(e.key==='ArrowDown'?1:2))%3].focus();}
      };
      controls.append(prev,current,next,sizes,menu);footer.append(controls);
    }
    draw();
    return draw;
  }
  window.PRDLists={initialRows,mount,editable};
})();
