(() => {
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  const params = new URLSearchParams(location.search);
  const read = key => JSON.parse(sessionStorage.getItem('prd1-' + key) || 'null');
  const write = (key, value) => sessionStorage.setItem('prd1-' + key, JSON.stringify(value));
  const go = (name, id) => location.assign(name + '.html' + (id ? '?id=' + encodeURIComponent(id) : ''));
  const data = () => read('data') || [];
  const jobs = () => read('jobs') || [];
  const allRows = isTrain => {
    const own=isTrain?jobs():data(), removed=read(isTrain?'removed-jobs':'removed-data')||[];
    const base=window.PRDLists?.initialRows(isTrain)||[];
    return [...own,...base.filter(r=>!own.some(x=>x.id===r.id))].filter(r=>!removed.includes(r.id));
  };
  const formRecord = () => allRows(page !== 'dataset-form').find(row => row.id === params.get('id'));
  const values = () => Object.fromEntries([...document.querySelectorAll('form input[aria-label],form textarea[aria-label],form select[aria-label]')].filter(el => el.type !== 'file' && !el.disabled).map(el => [el.getAttribute('aria-label'),el.type==='checkbox'?el.checked:el.value]));
  const field = name => document.querySelector('[aria-label="' + name + '"]');
  const purposes = [
    ['模型训练','模型训练数据集','用于模型训练，作为学习样本的输入-输出对','model-train'],
    ['任务环境','任务环境数据集','作为任务环境的题库使用，被代码动态读取出题','training-arena'],
    ['评测','评测数据集','用于评测模型效果，作为模型能力评估的测试集','model-testing'],
    ['推理','推理任务数据集','用于批量推理与在线验证的输入数据集','batch-inference']
  ];
  const purpose = () => purposes.find(x=>x[0]===(formRecord()?.use || params.get('usage'))) || purposes[0];
  let files = [], outcome = null, revision = 0, vision = false;
  let spec;
  function prepare(source) {
    spec = source;
    if (source.drawer && source.table) {
      const keys=source.table.columns.flatMap(c=>[c.key,c.sub]).filter(Boolean);
      const rows=allRows(page.startsWith('training'));
      source.table.rows=rows.map(row=>Object.fromEntries(Object.entries(row).filter(([k])=>keys.includes(k)||k==='status')));
    }
    if (page === 'dataset-form') {
      source.title = (formRecord()?'编辑':'新建') + purpose()[1];
      source.breadcrumb[source.breadcrumb.length-1] = source.title;
    }
    if (source.sections && formRecord()) {
      if (page === 'training-form') source.title = '编辑图文训练';
      for (const section of source.sections) for (const f of section.fields) {
        if (formRecord().settings?.[f.label] !== undefined) f.value = formRecord().settings[f.label];
      }
    }
    if (source.drawer) {
      const row = allRows(page === 'training-detail').find(x => x.id === params.get('id')) || source.table.rows.at(-1);
      source.drawer.title = row.name;
      const fields = source.drawer.blocks[0].items;
      if (page === 'dataset-detail') {
        fields[0].value = row.mode;
        fields[1].value = row.use;
        fields[2].value = row.state;
        const sample = data().find(x => x.id === row.id)?.sample;
        if (sample) {
          source.drawer.blocks[1].text = sample.messages.map(m => m.content).join(' / ');
          source.drawer.blocks.push({type:'text',text:'图片引用 · ' + sample.images.join('、')});
          source.drawer.footer = source.drawer.footer.filter(action => action.label !== '查看样本图片');
        }
        if (row.state === '已发布') source.drawer.footer.pop();
      } else {
        fields[0].value = ({success:'训练已完成',queued:'排队中',draft:'草稿',running:'训练中',stopped:'已终止',failed:'异常'})[row.status]||row.status;
        fields[1].value = row.model;
        fields[2].value = row.settings?.['训练数据'] || row.settings?.['图文训练集'] || '科研图表问答';
        if (row.status !== 'success') source.drawer.blocks.splice(1, 2, {type:'text',text:'任务尚未开始执行，日志、指标和产物将在运行后显示。'});
      }
    }
    return source;
  }
  function notify(message) {
    document.querySelector('[data-prd-feedback]')?.remove();
    const host = document.querySelector('form') || document.querySelector('.bc-drawer__body');
    const region = document.createElement('div');
    region.dataset.prdFeedback = '';
    region.setAttribute('role','status');
    region.innerHTML = BC.blocks.alert ? BC.blocks.alert({text:message}) : '';
    if (!region.firstChild) {
      region.className = 'bc-alert';
      region.textContent = message;
    }
    host?.append(region);
    region.scrollIntoView({block:'nearest'});
  }
  function select(label, options) {
    const el = field(label);
    if (!el) return;
    const current = el.value;
    el.replaceChildren(...options.map(x => new Option(x,x,false,x === current)));
  }
  function trainingCards(label, valuesList, fallback){
    const group=field(label), previous=formRecord()?.settings?.[label], saved=valuesList.includes(previous)?previous:fallback;
    const input=Object.assign(document.createElement('input'),{type:'hidden',value:saved});input.setAttribute('aria-label',label);
    group.removeAttribute('aria-label');group.setAttribute('aria-label',label+'选项');
    const buttons=[...group.querySelectorAll('[role="radio"]')];
    const sync=()=>buttons.forEach((el,i)=>el.setAttribute('aria-checked',String(valuesList[i]===input.value)));
    buttons.forEach((el,i)=>{if(!valuesList[i]){el.disabled=true;el.title='本期暂未开放';}else el.addEventListener('click',()=>{input.value=valuesList[i];sync();input.dispatchEvent(new Event('change'));});});
    group.after(input);sync();return input;
  }
  function setupDatasetMenu() {
    const trigger = [...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='新建数据集');
    if (!trigger) return;
    const host = document.createElement('div');
    host.className='prd-purpose';
    trigger.before(host); host.append(trigger);
    const menu=document.createElement('div'); menu.className='prd-purpose-menu';menu.id='dataset-purpose-menu';menu.hidden=true;
    for (const [value,title,desc,icon] of purposes) {
      const a=document.createElement('a');
      a.href='dataset-form.html?usage='+encodeURIComponent(value);
      const img=Object.assign(document.createElement('img'),{src:'assets/sidebar/sidebar-'+icon+'-default.svg',alt:''});
      const label=document.createElement('span');
      label.append(Object.assign(document.createElement('strong'),{textContent:title}),Object.assign(document.createElement('small'),{textContent:desc}));
      a.append(img,label);menu.append(a);
    }
    host.append(menu);
    trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',menu.id);
    function show(open){menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));}
    trigger.addEventListener('click',()=>show(menu.hidden));
    document.addEventListener('click',e=>{if(!host.contains(e.target))show(false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);trigger.focus();}});
  }
  const zipGB=1024**3;
  const zipLimitHint='单个 ZIP 最大 1 GB，最多可添加 5 个，合计不超过 2 GB。';
  function zipLimitError(files){
    if(files.some(f=>f.size>zipGB))return '单个 ZIP 最大 1 GB，请拆包后添加。';
    if(files.length>5)return '每个数据集最多添加 5 个 ZIP，请先移除文件。';
    if(files.reduce((sum,f)=>sum+f.size,0)>2*zipGB)return 'ZIP 合计超过 2 GB，请调整文件后重试。';
    return '';
  }
  async function zipEntries(file,onRead){
    if(file.size>zipGB)throw Error('单个 ZIP 最大 1 GB');
    const tailOffset=Math.max(0,file.size-65557);
    const tail=new DataView(await file.slice(tailOffset).arrayBuffer());
    let end=tail.byteLength-22;
    while(end>=0 && tail.getUint32(end,true)!==0x06054b50)end--;
    if(end<0)throw Error('无法读取 ZIP 目录');
    const count=tail.getUint16(end+10,true),dirSize=tail.getUint32(end+12,true),dirStart=tail.getUint32(end+16,true);
    if(dirSize>32*1024**2||dirStart+dirSize>tailOffset+end)throw Error('ZIP 目录损坏或过大');
    const bytes=new Uint8Array(await file.slice(dirStart,dirStart+dirSize).arrayBuffer());
    const view=new DataView(bytes.buffer),entries=new Map(),decoder=new TextDecoder();
    onRead?.(100);
    let offset=0,total=0;
    for(let i=0;i<count;i++){
      if(view.getUint32(offset,true)!==0x02014b50)throw Error('ZIP 目录损坏');
      const method=view.getUint16(offset+10,true), packed=view.getUint32(offset+20,true), size=view.getUint32(offset+24,true);
      const len=view.getUint16(offset+28,true), extra=view.getUint16(offset+30,true), comment=view.getUint16(offset+32,true), local=view.getUint32(offset+42,true);
      const name=decoder.decode(bytes.subarray(offset+46,offset+46+len));
      offset+=46+len+extra+comment;
      total+=size;
      if(total>4*zipGB||name.split('/').includes('..')||name.startsWith('/')||name.includes('\\')||entries.has(name))throw Error('ZIP 路径或解压体积不符合要求');
      if(name.endsWith('/'))continue;
      entries.set(name,async()=>{
        if(size>256*1024**2)throw Error('浏览器示例单个解压条目上限为 256 MB');
        const header=new DataView(await file.slice(local,local+30).arrayBuffer());
        if(header.getUint32(0,true)!==0x04034b50)throw Error('ZIP 文件头损坏');
        const start=local+30+header.getUint16(26,true)+header.getUint16(28,true);
        if(start+packed>dirStart)throw Error('ZIP 条目长度异常');
        const data=new Uint8Array(await file.slice(start,start+packed).arrayBuffer());
        if(method===0&&data.length===size)return data;
        if(method!==8)throw Error('不支持该 ZIP 压缩方式');
        const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
        const result=new Uint8Array(size);let written=0;
        try{while(true){const {done,value}=await reader.read();if(done)break;if(written+value.length>size)throw Error('ZIP 解压大小异常');result.set(value,written);written+=value.length;}}finally{await reader.cancel();}
        if(written!==size)throw Error('ZIP 解压大小异常');
        return result;
      });
    }
    return entries;
  }
  function templateDrawer(){
    const dlg=document.createElement('dialog');dlg.className='prd-template-drawer';
    const example={messages:[{role:'user',content:'计算 12×13'},{role:'assistant',content:'答案是 156。'}]};
    dlg.innerHTML='<header><strong>数据集模板说明</strong><button type="button" aria-label="关闭模板说明">×</button></header><h3>数据要求</h3><ol><li>'+(vision?'上传 ZIP，根目录放 UTF-8 编码的 train.jsonl，每行一条样本。':'上传 UTF-8 编码的 .jsonl 文件，每行一条样本。')+'</li>'+(vision?'<li>'+zipLimitHint+'</li><li>每条样本使用一张图片，可围绕同一张图进行一轮或多轮问答。</li><li>首轮 user.content 使用数组：image_url.url 填包内路径（如 images/chart.png），text 以 &lt;IMG_CONTEXT&gt; 引用图片。后续问答沿用同一张图。</li>':'')+'<li>'+(vision?'图片支持 JPEG（.jpg、.jpeg）和 PNG（.png），扩展名大小写均可，文件实际格式须与扩展名一致。':'模板包含 2 条样本，按 SFT 模板校验。')+'</li></ol><h3>字段解释</h3><table><thead><tr><th>字段</th><th>必填</th><th>内容</th></tr></thead><tbody><tr><td>messages</td><td>是</td><td>对话数组，role 标识 user 或 assistant；'+(vision?'图文首轮 content 包含图片块和文本块，其余轮次填写文本。':'content 填写该轮文本。')+'</td></tr>'+(vision?'<tr><td>image_url.url</td><td>是</td><td>从 ZIP 根目录定位图片，如 images/chart.png。</td></tr><tr><td>image_url.image_wh</td><td>选填</td><td>原图像素尺寸 [宽, 高]，填写时须与图片一致。</td></tr>':'')+'</tbody></table><h3>文件结构</h3><pre data-file-tree></pre><h3>对话样例</h3><pre data-conversation></pre>';
    dlg.querySelector('[data-file-tree]').textContent=vision?'数据模板.zip\n├── train.jsonl\n└── images/\n    └── chart.png 等图片':'数据模板.jsonl';
    const sampleCode=dlg.querySelector('[data-conversation]');
    sampleCode.textContent=vision?'正在读取模板样本…':JSON.stringify(example,null,2);
    if(vision)fetch('sample/xtuner-vlm.zip').then(async response=>{
      if(!response.ok)throw Error('模板读取失败');
      const entries=await zipEntries(await response.blob());
      const line=new TextDecoder().decode(await entries.get('train.jsonl')()).split(/\r?\n/).find(text=>text.trim());
      sampleCode.textContent=JSON.stringify(JSON.parse(line),null,2);
    }).catch(()=>{sampleCode.textContent='模板样本读取失败，请下载 ZIP 查看。';});
    dlg.querySelector('button').onclick=()=>dlg.close();
    let startedOnBackdrop = false;
    const onBackdrop = e => {
      if (e.target !== dlg) return false;
      const rect = dlg.getBoundingClientRect();
      return e.clientX < rect.left || e.clientX >= rect.right ||
        e.clientY < rect.top || e.clientY >= rect.bottom;
    };
    dlg.addEventListener('pointerdown', e => { startedOnBackdrop = onBackdrop(e); });
    dlg.addEventListener('click', e => {
      if (startedOnBackdrop && onBackdrop(e)) dlg.close();
      startedOnBackdrop = false;
    });
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});
    document.body.append(dlg);dlg.showModal();
  }
  function setupFormNavigation(){
    const nav=document.querySelector('.bc-page-body>aside'), sections=[...document.querySelectorAll('.bc-page-body form>section')];
    const labels=nav?.querySelectorAll(':scope>span:not(:first-child)');
    labels?.forEach((label,i)=>{
      const target=sections[i];if(!target)return;
      const a=document.createElement('a');target.id='section-'+(i+1);a.href='#'+target.id;a.textContent=label.textContent;a.className='prd-toc';
      a.addEventListener('click',e=>{e.preventDefault();target.scrollIntoView({block:'start',behavior:'smooth'});nav.querySelectorAll('a').forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','location');target.classList.add('prd-section-focus');setTimeout(()=>target.classList.remove('prd-section-focus'),950);});
      if(!i)a.setAttribute('aria-current','location');label.replaceWith(a);
    });
    let scheduled=false;
    const updateSection=()=>{
      scheduled=false;
      let scrollRoot=sections[0]?.parentElement;
      while(scrollRoot && !(scrollRoot.scrollHeight>scrollRoot.clientHeight && /auto|scroll/.test(getComputedStyle(scrollRoot).overflowY)))scrollRoot=scrollRoot.parentElement;
      scrollRoot ||= document.scrollingElement;
      const atEnd=scrollRoot.scrollTop>0 && scrollRoot.scrollHeight-scrollRoot.scrollTop-scrollRoot.clientHeight<3;
      const active=atEnd?sections.at(-1):(sections.filter(sec=>sec.getBoundingClientRect().top<=110).at(-1)||sections[0]);
      nav?.querySelectorAll('.prd-toc').forEach(a=>{if(a.hash==='#'+active?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
    };
    document.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateSection);}},true);
    document.querySelectorAll('.bc-breadcrumb span:not([aria-current])').forEach(span=>{
      const dest={'我的数据集':'index.html','模型训练':'training.html'}[span.textContent.trim()];
      if(dest){const a=document.createElement('a');a.href=dest;a.textContent=span.textContent;span.replaceWith(a);}
    });
  }
  function checkDatasetName(input,required){
    const value=input.value.trim();
    let message='';
    if(!value && required)message='请输入数据集名称';
    else if(value && !/^[\p{L}\p{N}]/u.test(value))message='仅支持中文、数字或字母开头';
    else if(value && !/^[\p{L}\p{N}_.-]+$/u.test(value))message='名称仅支持中文、字母、数字及 -、_、.';
    else if(value && value.length<2 && required)message='请输入 2–50 个字符';
    const host=input.closest('.bc-field');
    const error=host.querySelector('.prd-name-error');
    error.textContent=message;error.hidden=!message;
    host.classList.toggle('prd-invalid-name',Boolean(message));
    input.setAttribute('aria-invalid',String(Boolean(message)));
    return !message;
  }
  function setupUpload() {
    const block=document.querySelector('.bc-upload');
    const zone=block.querySelector('.bc-dropzone');
    const input=Object.assign(document.createElement('input'),{type:'file',multiple:true,hidden:true});
    const list=document.createElement('div');list.className='prd-files';list.setAttribute('aria-live','polite');
    const help=document.createElement('div');help.className='prd-template';
    const link=document.createElement('a');
    const note=document.createElement('p'), explanation=document.createElement('button'); explanation.type='button'; explanation.textContent='模板说明';explanation.onclick=templateDrawer;help.append(link,' | ',explanation,note);
    const submit=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='导入');
    const old=formRecord();vision=old?.mode==='图文';
    block.append(input,list,help);
    zone.tabIndex=0;zone.setAttribute('role','button');
    zone.addEventListener('click',()=>input.click());
    zone.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();input.click();}});
    zone.addEventListener('dragover',e=>e.preventDefault());
    zone.addEventListener('drop',e=>{e.preventDefault();add(e.dataTransfer.files);});
    input.addEventListener('change',()=>{add(input.files);input.value='';});
    function add(picked){
      if(!vision&&picked.length>10){notify('单次最多上传10个文件');return;}
      const next=new Map(files.map(f=>[f.name,f]));
      for(const file of picked)next.set(file.name,file);
      const merged=[...next.values()];
      const error=vision&&zipLimitError(merged);
      if(error){notify(error);return;}
      files=merged;validate();
    }
    for (const [label,max,selector] of [['数据集名称',50,'.bc-input__suffix'],['数据集描述',200,'.bc-textarea__count']]){
      const el=field(label);el.maxLength=max;
      if(label==='数据集名称'){
        const error=document.createElement('div');error.className='prd-name-error';error.id='dataset-name-error';error.hidden=true;error.setAttribute('aria-live','polite');
        el.closest('.bc-input').after(error);el.setAttribute('aria-errormessage',error.id);
        el.addEventListener('input',()=>checkDatasetName(el,false));
        el.addEventListener('blur',()=>checkDatasetName(el,true));
      }
      const update=()=>{el.parentElement.querySelector(selector).textContent=el.value.length+'/'+max;};
      el.addEventListener('input',update);update();
    }
    const options=[...document.querySelectorAll('[aria-label="模态类型"] [role="radio"]')];
    const selectMode=()=>{
      options.forEach((el,i)=>el.setAttribute('aria-checked',String(i===Number(vision))));
      input.accept=vision?'.zip':'.jsonl';
      zone.querySelector('.bc-dropzone__title').textContent=vision?'点击或将 ZIP 文件拖到此处':'点击或将文件拖到此处';
      const hint=zone.querySelector('.bc-dropzone__hint');
      hint.style.whiteSpace=note.style.whiteSpace='pre-line';
      hint.textContent=vision?zipLimitHint.replace('，合计','\n合计').replace(/。$/,''):'支持 .jsonl 格式，单个文件 ≤200MB\n单次最多上传10个文件';
      link.href=vision?'sample/xtuner-vlm.zip':'sample/text-template.jsonl';
      link.download=vision?'数据模板.zip':'数据模板.jsonl';link.textContent='下载模板';
      note.textContent=vision?'ZIP 包含 train.jsonl 和 images/，内有 10 条单图 SFT 样本。':'模板包含SFT普通回答示例以及带思考过程的回答示例。\nRL数据集格式需适配任务环境代码，可在任务环境运行成功后下载示例数据做参考。';
    };
    options.forEach((el,i)=>el.addEventListener('click',()=>{vision=!!i;selectMode();validate();}));
    const types=[...document.querySelectorAll('[aria-label="训练类型"] [role="radio"]')];
    types.slice(1).forEach(el=>{el.disabled=true;el.title='本期暂未开放';});
    selectMode(); validate();
    if(new URLSearchParams(location.search).get('example')==='upload-errors'){
      options[1].click();
      fetch('sample/invalid-chart.zip').then(async response=>{
        if(!response.ok)throw Error();
        const file=new File([await response.blob()],'图文数据校验示例.zip');
        if(!files.length && vision)add([file]);
      }).catch(()=>notify('示例文件读取失败，请刷新重试。'));
    }
    async function validate(){
      const run=++revision;outcome=null;submit.disabled=true;
      const errors=new Map();let count=0,sample=null;
      const states=new Map(files.map(f=>[f,{upload:0,check:null,done:false}]));
      const cells=new Map();
      function progress(f){
        const state=states.get(f), cell=cells.get(f);
        cell.upload.textContent=state.upload+'%';
        cell.check.textContent=state.check===null?'待校验':state.check+'%';
      }
      function render(busy){
        list.hidden=!files.length;
        if(list.hidden){list.replaceChildren();return;}
        const table=document.createElement('table');table.className='prd-upload-table';
        table.setAttribute('aria-label','上传文件');
        const header=table.createTHead().insertRow();
        for(const title of ['文件名称','大小','上传进度','校验进度','校验结果','操作']){
          const th=document.createElement('th');th.textContent=title;header.append(th);
        }
        const body=table.createTBody();list.replaceChildren(table);
        for(const f of files){
          const row=body.insertRow();
          const name=Object.assign(document.createElement('span'),{textContent:f.name});
          name.title=f.name;
          const status=document.createElement('span');
          status.textContent=states.get(f).done?'校验通过':'—';
          if(states.get(f).done)status.className='prd-result-tag is-pass';
          if(errors.has(f)){
            const issues=errors.get(f);
            status.className='prd-result-tag is-fail';
            status.textContent='校验不通过';
            const info=document.createElement('button');
            info.type='button';info.className='prd-result-info';info.textContent='ⓘ';
            info.setAttribute('aria-label','查看校验失败原因');
            status.append(info);
            const tip=document.createElement('div');
            tip.className='prd-error-tooltip';tip.popover='manual';tip.setAttribute('role','tooltip');
            tip.id='upload-issues-'+files.indexOf(f);
            info.setAttribute('aria-describedby',tip.id);
            const title=document.createElement('strong');title.textContent='校验未通过 · '+issues.length+' 项错误';
            const details=document.createElement('ol');
            for(const issue of issues){const li=document.createElement('li');li.textContent=issue;details.append(li);}
            tip.append(title,details);status.append(tip);
            let timer;
            const close=()=>{clearTimeout(timer);tip.hidePopover();};
            const leave=()=>{timer=setTimeout(()=>{if(!tip.matches(':hover')&&!info.matches(':hover,:focus'))close();},150);};
            function open(){
              clearTimeout(timer);tip.showPopover();
              const r=info.getBoundingClientRect();
              tip.style.left=Math.max(8,Math.min(r.left,innerWidth-tip.offsetWidth-8))+'px';
              tip.style.top=(innerHeight-r.bottom>=tip.offsetHeight+8?r.bottom+5:Math.max(8,r.top-tip.offsetHeight-5))+'px';
            }
            info.onclick=info.onmouseenter=info.onfocus=open;info.onmouseleave=info.onblur=leave;
            tip.onmouseenter=()=>clearTimeout(timer);tip.onmouseleave=leave;
            info.onkeydown=e=>{if(e.key==='Escape')close();};
          }
          const size=Object.assign(document.createElement('span'),{textContent:f.size<1048576?Math.ceil(f.size/1024)+' KB':(f.size/1048576).toFixed(1)+' MB'});
          const remove=Object.assign(document.createElement('button'),{type:'button',textContent:'移除'});
          remove.setAttribute('aria-label','移除 '+f.name);
          remove.addEventListener('click',()=>{files=files.filter(x=>x!==f);validate();});
          row.insertCell().append(name);row.insertCell().append(size);
          cells.set(f,{upload:row.insertCell(),check:row.insertCell()});progress(f);
          row.insertCell().append(status);row.insertCell().append(remove);
        }

      }
      render(true);
      if(vision&&zipLimitError(files)){for(const f of files)errors.set(f,[zipLimitError(files)]);render(false);return;}
      for(const f of files){
        const issues=[];
        try{
          const state=states.get(f);
          let entries,text;
          if(vision){
            if(!/\.zip$/i.test(f.name))throw Error('请选择 ZIP 压缩包');
            entries=await zipEntries(f,n=>{state.upload=n;progress(f);});
            if(!entries.has('train.jsonl'))throw Error('ZIP 根目录缺少 train.jsonl');
            if(![...entries.keys()].some(name=>name.startsWith('images/')))throw Error('根目录缺少 images/ 图片文件');
            text=new TextDecoder('utf-8',{fatal:true}).decode(await entries.get('train.jsonl')());
          }else{
            if(!/\.jsonl$/i.test(f.name))throw Error('请选择 .jsonl 文件');
            if(f.size>200*1024*1024)throw Error('单个文件须 ≤200MB');
            text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
            state.upload=100;
          }
          if(run!==revision)return;
          state.check=0;progress(f);
          let fileCount=0;
          const checkedImages=new Map();
          const lines=text.split(/\r?\n/);
          for(const [i,line] of lines.entries()){
            const percent=Math.floor(100*i/lines.length);if(state.check!==percent){state.check=percent;progress(f);}
            if(!line.trim())continue;
            try{
              const r=JSON.parse(line);
              // Accept earlier prototype templates alongside the platform message format.
              const messages=r.messages??r.conversations?.map(m=>({role:({human:'user',gpt:'assistant'})[m.from],content:m.value}));
              if(!Array.isArray(messages)||messages[0]?.role!=='user'||!messages.every(m=>['user','assistant'].includes(m?.role)&&(typeof m.content==='string'&&m.content.trim() || vision&&m===messages[0]&&Array.isArray(m.content))))throw Error('messages 须从 user 提问开始，每轮须填写 role 和 content');
              if(purpose()[0]==='模型训练'&&!messages.some(m=>m.role==='assistant'))throw Error('缺少 assistant 目标回答');
              if(vision){
                const first=messages[0].content;
                const parts=Array.isArray(first)?first:null;
                const media=parts?.filter(p=>p?.type==='image_url');
                const texts=parts?.filter(p=>p?.type==='text');
                if(parts && (media.length!==1 || !texts.length || parts.length!==media.length+texts.length || !texts.every(p=>typeof p.text==='string') || !texts.some(p=>p.text.includes('<IMG_CONTEXT>'))))throw Error('首轮 content 须包含一个 image_url 和带 <IMG_CONTEXT> 的文本块');
                if(!parts && !(typeof r.image==='string'&&first.includes('<image>')))throw Error('首轮 content 须包含图片块和文本块');
                const info=parts?media[0].image_url:{url:'images/'+r.image};
                const ref=info?.url;
                if(typeof ref!=='string'||!ref.startsWith('images/')||!entries.has(ref))throw Error('找不到包内图片 '+(ref||''));

                if(!checkedImages.has(ref)){
                  const bytes=await entries.get(ref)();
                  const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
                  const png=[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
                  if(!((jpeg&&/\.jpe?g$/i.test(ref))||(png&&/\.png$/i.test(ref))))throw Error('请使用编码与扩展名一致的 JPEG 或 PNG 图片：'+ref);
                  const bitmap=await createImageBitmap(new Blob([bytes])).catch(()=>null);
                  if(!bitmap)throw Error('图片无法解码 '+ref);
                  checkedImages.set(ref,[bitmap.width,bitmap.height]);bitmap.close();
                }
                if(info.image_wh!==undefined && (!Array.isArray(info.image_wh)||info.image_wh.length!==2||!checkedImages.get(ref).every((n,j)=>n===info.image_wh[j])))throw Error('image_wh 须与图片实际宽、高一致：'+ref);
              }
              sample ||= {messages:messages.slice(0,4)};
              fileCount++;
            }catch(e){issues.push((vision?'train.jsonl':f.name)+' 第 '+(i+1)+' 行 · '+e.message);}
          }
          if(!fileCount&&!issues.length)throw Error('样本清单为空');
          count+=fileCount;
        }catch(e){issues.push(e instanceof RangeError?'ZIP 文件损坏':e.message);}
        if(issues.length)errors.set(f,issues);
        const state=states.get(f);state.done=true;
        if(state.upload===100)state.check=100;
        if(run!==revision)return;
        render(false);
      }
      if(run!==revision)return;
      render(false);
      if(files.length&&count&&!errors.size)outcome={count,sample};
      if(!files.length&&old&&old.mode===(vision?'图文':'文本'))outcome={count:old.count,sample:old.sample};
      submit.disabled=!outcome;
    }
  }
  async function importDataset() {
    const settings=values(), name=settings['数据集名称'].trim();
    if(!checkDatasetName(field('数据集名称'),true)){field('数据集名称').focus();return;}
    if(!outcome)return;
    const id=formRecord()?.id||'DS-'+Date.now();
    if(files.length){settings['上传文件']=files.map(f=>f.name).join('、');settings['文件大小']=Math.ceil(files.reduce((sum,f)=>sum+f.size,0)/1024)+' KB';}
    const row={id,name,mode:vision?'图文':'文本',count:String(outcome.count),use:purpose()[0],state:'未发布',time:new Date().toLocaleString('sv-SE'),settings,sample:outcome.sample};
    if(vision){
      row.archiveKey=formRecord()?.archiveKey;
      if(files.length){row.archiveKey=crypto.randomUUID();try{await PreviewStore.access(row.archiveKey,files);}catch{notify('原始文件保存失败，请检查浏览器存储空间后重试。');return;}}
    }
    write('data',[row,...data().filter(x=>x.id!==id)]);
    go('dataset-detail',id);
  }
  function setupTrainingFields(){
    trainingCards('参数更新方法',['SFT / 全量','SFT / LoRA'],formRecord()?.settings?.['训练方式']||'SFT / LoRA');
    trainingCards('训练阶段',['SFT',null],'SFT');
    const old=formRecord()?.settings||{};
    const modality=trainingCards('模态类型',['文本','图文'],old['模态类型']|| (old['图文训练集']?'图文':'文本'));
    const validation=trainingCards('验证数据',['从训练集拆分','独立验证集'],old['验证方式']==='独立验证集'?'独立验证集':'从训练集拆分');
    const ratio=field('拆分比例');
    ratio.type='number';ratio.min=1;ratio.max=50;ratio.step=1;
    ratio.value=old['拆分比例']||old['验证比例（%）']||'5';
    const capRatio=()=>{if(ratio.valueAsNumber>50)ratio.value='50';};
    capRatio();
    ratio.addEventListener('input',capRatio);
    ratio.closest('.bc-field').classList.add('prd-ratio');
    const models=()=>PRDModels.preset;
    const candidates=()=>allRows(false).filter(r=>r.state==='已发布');
    function picker(label,buttonText,records,isModel=false,defaultValue=''){
      const selectElement=field(label), fieldHost=selectElement.closest('.bc-field');
      const input=Object.assign(document.createElement('input'),{type:'hidden',value:old[label]||defaultValue});
      input.setAttribute('aria-label',label);
      const id=Object.assign(document.createElement('input'),{type:'hidden',value:old[label+'ID']||''});
      if(!isModel)id.setAttribute('aria-label',label+'ID');
      const trigger=Object.assign(document.createElement('button'),{type:'button',className:'bc-btn bc-btn--secondary prd-picker-trigger'});
      const selectedTable=document.createElement('table');
      selectedTable.className='prd-selected-datasets';
      selectedTable.setAttribute('aria-label',label+'已选数据集');
      const selection=document.createElement('div');
      selection.className='bc-upload__files prd-selection';
      if(!isModel)selection.append(selectedTable);
      function reflect(){
        trigger.textContent=buttonText;
        if(isModel){
          const name=input.value;
          if(!name){selection.before(trigger);selection.replaceChildren();selection.hidden=true;return;}
          const item=document.createElement('div');item.className='bc-file-row prd-selected-model';
          const logo=document.createElement('img');logo.src='assets/model-picker-logo.svg';logo.alt='';
          const title=document.createElement('span');title.className='prd-selection-name';title.textContent=name;title.title=name;
          trigger.textContent='重选模型';
          item.append(logo,title,trigger);selection.replaceChildren(item);selection.hidden=false;
          return;
        }
        selectedTable.replaceChildren();
        const rows=records();
        const ids=id.value.split(',').filter(Boolean);
        const chosen=ids.length?ids.map(key=>rows.find(r=>String(r.id)===key)):input.value.split('、').map(name=>rows.find(r=>r.name===name));
        const selected=chosen.filter(Boolean);
        selection.hidden=selectedTable.hidden=!selected.length;
        if(!selected.length)return;
        const header=selectedTable.createTHead().insertRow();
        for(const title of ['名称/版本','样本量','更新时间','采样规则','操作']){
          const th=document.createElement('th');th.textContent=title;header.append(th);
        }
        const body=selectedTable.createTBody();
        for(const row of selected){
          const tr=body.insertRow();
          for(const value of [row.name+(row.version?' / '+row.version:''),Number(row.count).toLocaleString('en-US'),row.time||'—',row.samplingRule||'—'])tr.insertCell().textContent=value;
          const remove=document.createElement('button');remove.type='button';remove.textContent='移除';
          remove.setAttribute('aria-label','从'+label+'移除'+row.name);
          remove.onclick=()=>{
            const kept=selected.filter(r=>r.id!==row.id);
            id.value=kept.map(r=>r.id).join(',');input.value=kept.map(r=>r.name).join('、');
            reflect();input.dispatchEvent(new Event('change'));trigger.focus();
          };
          tr.insertCell().append(remove);
        }
      }
      selectElement.closest('.bc-input').replaceWith(trigger,selection,input,id);reflect();
      trigger.onclick=()=>{
        const dialog=document.createElement('dialog');
        dialog.className=isModel?'prd-model-dialog':'prd-model-dialog prd-data-picker';
        const title=isModel?'选择模型':(label==='指定验证集'?'选择验证数据集':'选择训练数据集');
        dialog.setAttribute('aria-label',title);
        dialog.innerHTML='<header><strong></strong><button type="button" aria-label="关闭选择">×</button></header><div class="prd-picker-toolbar"><div class="prd-picker-tabs"></div><input type="search"></div><div class="prd-picker-results"></div>';
        dialog.querySelector('strong').textContent=title;
        const search=dialog.querySelector('input');search.placeholder=isModel?'搜索模型名称':'搜索数据集名称 / ID';search.setAttribute('aria-label',search.placeholder);
        const results=dialog.querySelector('.prd-picker-results');
        let tab=isModel?'预置模型':'我的数据集', pageNumber=1, pending=new Map(), confirmButton,selectedLabel;
        const node=(tag,text,cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls});
        function choose(row){
          input.value=row.name;id.value=row.id||'';reflect();input.dispatchEvent(new Event('change'));dialog.close();
        }
        const eligible=r=>['模型训练','SFT/RL训练','任务环境评测结果'].includes(r.use)&&PRDModels.displayMode(r.mode)===PRDModels.displayMode(modality.value);
        function summarize(){
          selectedLabel.replaceChildren(node('span','已选 '+pending.size));
          for(const r of pending.values())selectedLabel.append(node('span','数据集  '+r.name,'prd-picked-chip'));
          confirmButton.disabled=!pending.size;
        }
        function draw(){
          const q=search.value.trim().toLowerCase();
          const items=isModel&&tab==='我的模型'?PRDModels.own():records();
          const shown=(isModel||tab==='我的数据集'?items:[]).filter(r=>[r.name,r.id].some(x=>String(x||'').toLowerCase().includes(q)));
          results.replaceChildren();
          if(!isModel){
            shown.sort((a,b)=>Number(eligible(b))-Number(eligible(a))||String(b.time||'').localeCompare(String(a.time||'')));
            const table=document.createElement('table'),cols=document.createElement('colgroup');
            for(const width of [48,0,88,100,80,64,128]){const col=document.createElement('col');if(width)col.style.width=width+'px';cols.append(col);}
            table.append(cols);const head=table.createTHead().insertRow();
            for(const h of ['','名称 / ID','模态类型','用途','条数','版本','更新时间'])head.append(node('th',h));
            const body=table.createTBody();
            const pages=Math.max(1,Math.ceil(shown.length/6));pageNumber=Math.min(pageNumber,pages);
            for(const r of shown.slice((pageNumber-1)*6,pageNumber*6)){
              const tr=body.insertRow();
              const key=String(r.id),enabled=eligible(r);
              const check=Object.assign(document.createElement('input'),{type:'checkbox',checked:pending.has(key),disabled:!enabled});
              check.setAttribute('aria-label',r.name);tr.insertCell().append(check);
              tr.insertCell().append(node('strong',r.name),node('small','ID '+key));
              tr.insertCell().textContent=PRDModels.displayMode(r.mode);
              tr.insertCell().textContent=({模型训练:'SFT/RL训练',评测:'评测数据集',推理:'推理数据集'})[r.use]||r.use;
              tr.insertCell().textContent=Number(r.count).toLocaleString('en-US');
              tr.insertCell().textContent=r.version||'—';tr.insertCell().textContent=String(r.time||'').slice(5,16);
              tr.classList.toggle('is-unavailable',!enabled);
              check.onchange=()=>{if(check.checked)pending.set(key,r);else pending.delete(key);summarize();};
              tr.onclick=e=>{if(enabled&&e.target!==check)check.click();};
            }
            if(!shown.length){const cell=body.insertRow().insertCell();cell.colSpan=7;cell.className='prd-picker-empty';cell.textContent=q?'没有匹配的数据集':'暂无已发布的同模态数据集';}
            const bar=node('div','共 '+shown.length+' 条','prd-picker-total'),pager=node('span','');
            for(const [text,delta] of [['‹',-1],[String(pageNumber),0],['›',1]]){
              const btn=node('button',text);btn.type='button';btn.disabled=!delta||pageNumber+delta<1||pageNumber+delta>pages;
              btn.setAttribute('aria-label',delta<0?'上一页':delta>0?'下一页':'当前页');btn.onclick=()=>{pageNumber+=delta;draw();};pager.append(btn);
            }
            bar.append(pager);results.append(table,bar);return;
          }
          if(!shown.length){results.append(node('p','没有匹配的模型','prd-picker-empty'));return;}
          for(const r of shown){
            const btn=node('button','','prd-picker-row');btn.type='button';
            const tags=node('span','','prd-model-tags');
            for(const mode of r.caps){const tag=node('span',mode,'prd-model-tag');tag.dataset.mode=mode;tags.append(tag);}
            btn.append(Object.assign(document.createElement('img'),{src:'assets/model-picker-logo.svg',alt:''}),node('span',r.name),tags);
            
            btn.onclick=()=>choose(r);results.append(btn);
          }
        }
        {
          for(const name of (isModel?['预置模型','我的模型']:['我的数据集','平台精选'])){
            const btn=node('button',name+' '+(name==='我的模型'?PRDModels.own().length:name==='平台精选'?0:records().length));btn.type='button';btn.setAttribute('aria-pressed',String(tab===name));
            if(name==='平台精选'){btn.dataset.tip='建设中，尽情期待。';btn.setAttribute('aria-disabled','true');}
            btn.onclick=()=>{if(name==='平台精选')return;tab=name;dialog.querySelectorAll('.prd-picker-tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));draw();};
            dialog.querySelector('.prd-picker-tabs').append(btn);
          }
        }
        if(!isModel){
          const saved=new Set(id.value.split(',').filter(Boolean));
          for(const r of records())if(eligible(r)&&(saved.has(String(r.id))||(!saved.size&&input.value===r.name)))pending.set(String(r.id),r);
          const footer=node('footer',''),cancel=node('button','取消','bc-btn bc-btn--secondary');
          selectedLabel=node('span','','prd-picked-summary');confirmButton=node('button','确定','bc-btn bc-btn--primary');summarize();
          cancel.onclick=()=>dialog.close();confirmButton.onclick=()=>{input.value=[...pending.values()].map(r=>r.name).join('、');id.value=[...pending.keys()].join(',');reflect();input.dispatchEvent(new Event('change'));dialog.close();};footer.append(selectedLabel,cancel,confirmButton);dialog.append(footer);
        }
        search.oninput=()=>{pageNumber=1;draw();};dialog.querySelector('header button').onclick=()=>dialog.close();
        dialog.onclick=e=>{e.stopPropagation();if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)dialog.close();}};
        dialog.addEventListener('close',()=>{dialog.remove();trigger.focus();},{once:true});
        document.body.append(dialog);draw();dialog.showModal();search.focus();
      };
      return {input,id,fieldHost,reflect};
    }
    const model=picker('基础模型','选择模型',models,true);
    const train=picker('训练数据','添加数据集',candidates,false,old['图文训练集']||'');
    const valid=picker('指定验证集','添加数据集',candidates,false,old['验证方式']==='独立验证集'&&old['验证数据']!=='未选择'?old['验证数据']||'':'');
    const refreshValidation=()=>{const split=validation.value==='从训练集拆分';ratio.closest('.bc-field').hidden=!split;valid.fieldHost.hidden=split;};
    validation.addEventListener('change',refreshValidation);refreshValidation();
    modality.addEventListener('change',()=>{for(const x of [train,valid]){x.input.value='';x.id.value='';x.reflect();}});
    function syncModel(){
      const options=field('模态类型选项').querySelectorAll('button');
      const selected=[...models(),...PRDModels.own()].find(r=>r.name===model.input.value);
      options[1].disabled=Boolean(selected&&!selected.caps.includes('图文理解'));
      options[1].title=options[1].disabled?'该模型支持文本训练':'';
      if(options[1].disabled&&modality.value==='图文')options[0].click();
    }
    model.input.addEventListener('change',syncModel);syncModel();
    for(const [label,max,selector] of [['任务名称',50,'.bc-input__suffix'],['任务描述',200,'.bc-textarea__count']]){
      const el=field(label);el.maxLength=max;
      const title=el.closest('.bc-field').querySelector('.bc-field__label');
      if(title)for(const child of title.childNodes)if(child.nodeType===3)child.textContent=child.textContent.replace('任务','训练');
      const update=()=>{el.parentElement.querySelector(selector).textContent=el.value.length+'/'+max;};el.oninput=update;update();
    }
    const lrLabel='学习率调度类型（lr_type）',lrSelect=field(lrLabel);
    const lr=Object.assign(document.createElement('input'),{type:'hidden',value:old[lrLabel]||'cosine'});lr.setAttribute('aria-label',lrLabel);
    const group=document.createElement('div');group.className='prd-lr-options';group.setAttribute('role','radiogroup');group.setAttribute('aria-label','学习率调度策略');
    for(const v of ['cosine','linear','constant']){
      const l=document.createElement('label'),r=Object.assign(document.createElement('input'),{type:'radio',name:'lr-type',value:v,checked:lr.value===v});r.onchange=()=>{lr.value=v;};l.append(r,v);group.append(l);
    }
    lrSelect.closest('.bc-input').replaceWith(group,lr);
    const pack=field('拼接到最大长度（pack_to_max_length）'),packRow=pack.closest('.bc-setting-row');
    packRow.classList.add('prd-pack');packRow.replaceChildren(packRow.querySelector('.bc-setting-row__title'),pack,packRow.querySelector('.bc-setting-row__desc'));
    if(typeof old['拼接到最大长度（pack_to_max_length）']==='boolean')pack.checked=old['拼接到最大长度（pack_to_max_length）'];
    const more=[...document.querySelectorAll('form button')].find(x=>x.textContent.trim()==='更多设置');
    const container=more.parentElement, advanced=document.createElement('div');
    advanced.className='prd-advanced';advanced.hidden=true;advanced.id='training-advanced';
    const heading=Object.assign(document.createElement('h3'),{textContent:'高级参数'});advanced.append(heading);
    while(container.nextElementSibling)advanced.append(container.nextElementSibling);
    container.after(advanced);more.setAttribute('aria-controls',advanced.id);more.setAttribute('aria-expanded','false');
    more.classList.add('prd-advanced-toggle');more.textContent='更多设置';
    PRDVisionRecipe.mount({model:model.input,modality,method:field('参数更新方法'),advanced,pack,lr,old,field});
    more.onclick=()=>{
      const expanded=advanced.hidden;
      advanced.hidden=!expanded;
      more.textContent=expanded?'收起':'更多设置';
      more.setAttribute('aria-expanded',String(expanded));
      if(expanded)advanced.after(container);else advanced.before(container);
      more.focus({preventScroll:true});
      if(!expanded)more.scrollIntoView({block:'nearest'});
    };
  }
  function saveTraining(submit) {
    const settings = values();
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _.（）()-]{1,49}$/u.test(settings['任务名称'].trim())) {notify('请填写 2–50 个字符的训练名称，首字符使用中文、字母或数字。');return;}
    if (submit) {
      const recipeError=PRDVisionRecipe.validate();
      if(recipeError){notify(recipeError);return;}
      const selectedModel=PRDModels.preset.find(m=>m.name===settings['基础模型']);
      if (!settings['基础模型']||settings['基础模型'].includes('待验证')||(selectedModel?.planned&&selectedModel.name!=='Qwen3.5-4B')) {notify('请选择已验证的基础模型。');return;}
      if (!settings['训练数据']) {notify('请添加训练数据。');return;}
      if (settings['验证数据']==='独立验证集' && !settings['指定验证集']) {notify('请选择验证数据。');return;}
      const splitRatio=Number(settings['拆分比例']);
      if (settings['验证数据']==='从训练集拆分' && (!Number.isInteger(splitRatio)||splitRatio<1||splitRatio>50)) {notify('请填写 1–50 的整数作为拆分比例。');return;}
      if (!['总训练轮数（total_epoch）','全局批次大小（global_batch_size）','最大上下文长度（max_length）','保存间隔（checkpoint_interval）','日志间隔（log_interval）'].every(key=>Number.isInteger(+settings[key]) && +settings[key]>0) ||
          !(+settings['学习率（lr）']>0)) {notify('请检查轮数、批次、上下文长度、保存与日志间隔以及学习率。');return;}
      if (!confirm('确认提交训练任务？通过后进入排队。')) return;
    }
    const id = formRecord()?.id || 'TR-' + Date.now();
    const row = {id,name:settings['任务名称'],status:submit?'queued':'draft',progress:0,model:settings['基础模型'],method:settings['参数更新方法'],time:new Date().toLocaleString('sv-SE'),settings};
    write('jobs',[row,...jobs().filter(x=>x.id!==id)]);
    go('training');
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
    if (location.hash === '#bc-probe') return;
    setupPrototypeSidebar();
    if (page === 'index') setupDatasetMenu();
    if (page==='index'||page==='training') {
      const isTrain=page==='training', key=isTrain?'jobs':'data', get=isTrain?jobs:data;
      const save=row=>write(key,[row,...get().filter(x=>x.id!==row.id)]);
      function openDetail(row){
        PRDDetail.open(isTrain,row,allRows(false),changed=>{
          if(!changed)return;
          if(isTrain)write('synced-models',[...new Set([...(read('synced-models')||[]),row.id])]);
          else {save({...row,state:'已发布'});redraw();}
        });
      }
      const redraw=PRDLists.mount(isTrain,{rows:()=>allRows(isTrain),action:(label,row)=>{
        const prefix=isTrain?'training':'dataset';
        if(label==='详情'){openDetail(row);return;} if(label==='编辑'){go(prefix+'-form',row.id);return;}
        if(label==='复制'){
          const name=row.name+'（副本）',id='TR-'+Date.now();
          save({...row,id,name,status:'draft',progress:0,time:new Date().toLocaleString('sv-SE'),settings:{...row.settings,任务名称:name}});
          go('training-form',id);return;
        }
        if(!confirm('确认'+label+'「'+row.name+'」？'))return;
        if(label==='终止')save({...row,status:'stopped'});
        if(label==='发布')save({...row,state:'已发布'});
        if(label==='删除'){const removed=isTrain?'removed-jobs':'removed-data';write(removed,[...(read(removed)||[]),row.id]);}
        redraw();
      }});
    }
    if (page==='index'||page==='training') { const id=params.get('detail'); if(id) document.querySelector('tr[data-id='+CSS.escape(id)+'] .bc-text-btn')?.click(); }
    if (page === 'dataset-form') setupUpload();
    if (page.endsWith('-form')) setupFormNavigation();
    if (page === 'training-form') setupTrainingFields();
    document.addEventListener('submit',e=>e.preventDefault());
    document.addEventListener('click', async event => {
      const el = event.target.closest('button,a');
      if (!el || el.closest('.vpa-floating-entries,.vpa-root')) return;
      const label = el.textContent.trim() || el.getAttribute('aria-label');
      if (['我的数据集','模型训练'].includes(label) && !el.closest('tr')) {event.preventDefault();go(label==='模型训练'?'training':'index');return;}
      if (label==='新建模型训练') go('training-form');
      if (label==='取消'||label==='关闭') go(page.startsWith('training')?'training':'index');
      if (label==='导入' && page==='dataset-form') importDataset();
      if (page==='training-form'&&(label==='仅保存'||label==='提交')) saveTraining(label==='提交');
      if (label==='查看样本图片') window.open('sample/images/chart.png','_blank','noopener');
      if (label==='发布' && confirm('发布后固定样本和图片清单。确认发布？')) {
        write('data',data().map(x=>x.id===params.get('id')?{...x,state:'已发布'}:x));go('index');
      }
      const tr=el.closest('tbody tr');
      if (tr && ['详情','编辑','日志'].includes(label)) {
        const row=spec.table.rows[tr.sectionRowIndex];
        const prefix=page.startsWith('training')?'training':'dataset';
        if (label==='编辑' && prefix==='dataset' && row.state==='已发布') {go('dataset-detail',row.id);return;}
        go(prefix + (label==='编辑'?'-form':'-detail'),row.id);
      }
    });
  }));
  window.PRD = {prepare,zipEntries};
})();





