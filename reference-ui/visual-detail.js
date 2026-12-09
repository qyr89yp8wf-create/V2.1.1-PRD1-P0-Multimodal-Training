(() => {
 const ctx=window.frameElement?.detailContext;
 if(!ctx||ctx.isTrain)return;
 const row=ctx.row, visual=['图文','图文理解'].includes(row.mode);
 const el=(tag,txt,cls)=>Object.assign(document.createElement(tag),{textContent:txt||'',className:cls||''});
 const objURLs=new Set();
 function objectURL(blob){const url=URL.createObjectURL(blob);objURLs.add(url);return url;}
 function download(blob,name){const a=el('a');a.download=name;a.href=objectURL(blob);a.click();}
 async function readPackage(file){
   const items=await parent.PRD.zipEntries(file);
   const manifest=items.get('train.jsonl');
   const lines=manifest?new TextDecoder().decode(await manifest()).split(/\r?\n/).filter(line=>line.trim()):[];
   return {name:file.name,file,items,lines};
 }
 async function readPackages(){
   const examples={
     'DS-512':[['chart-qa-01','科研图表问答-01'],['chart-qa-02','科研图表问答-02']],
     '206':[['chart-extra','图表问答扩展集']],
     'DS-513':[['xtuner-vlm','数据模板']]
   };
   if(!row.archiveKey&&examples[row.id]){
     return Promise.all(examples[row.id].map(async ([asset,name])=>{
       const response=await fetch('../sample/'+asset+'.zip');
       if(!response.ok)throw Error('数据包读取失败');
       return readPackage(new File([await response.blob()],name+'.zip',{type:'application/zip'}));
     }));
   }
   const files=row.archiveKey&&await PreviewStore.access(row.archiveKey);
   if(!files)return [{name:row.settings?.['上传文件']||'已登记文件',items:new Map(),lines:[]}];
   return Promise.all(files.map(readPackage));
 }
 const packs=visual?readPackages().catch(()=>[]):null;
 async function showFiles(host){
   const groups=await packs;
   for(const g of groups){
     const details=el('details');details.open=true;
     const summary=el('summary',g.name+' · '+g.items.size+' 个文件');
     if(g.file){
       const button=el('button','下载 ZIP');
       button.type='button';button.setAttribute('aria-label','下载 '+g.name);
       button.onclick=event=>{event.preventDefault();download(g.file,g.name);};
       summary.append(button);
     }
     details.append(summary);
     for(const path of g.items.keys()){
       const line=el('div','','vd-file');
       line.append(el('span',path),el('small',path==='train.jsonl'?'样本清单':'资源文件'));details.append(line);
     }
     if(!g.items.size)details.append(el('p','重新导入原始 ZIP 可查看包内文件。'));
     host.append(details);
   }
 }
 async function showPreview(host){
   const groups=(await packs).filter(pack=>pack.items.has('train.jsonl'));
   if(!groups.length){host.append(el('p','暂无可预览的样本，请重新导入原始 ZIP。'));return;}
   const limit=10;
   let samplesLeft=limit,imagesLeft=limit;
   const previews=groups.map(pack=>{
     const paths=[...new Set(pack.lines.map(line=>{const r=JSON.parse(line);const parts=r.messages?.[0]?.content;return Array.isArray(parts)?parts.find(p=>p.type==='image_url')?.image_url?.url:'images/'+r.image;}))]
       .filter(path=>pack.items.has(path));
     const lines=pack.lines.slice(0,samplesLeft);
     const images=paths.slice(0,imagesLeft);
     samplesLeft-=lines.length;
     imagesLeft-=images.length;
     return {lines,images,totalImages:paths.length};
   });
   const tabs=el('div','','vd-tabs');
   tabs.setAttribute('role','tablist');
   tabs.setAttribute('aria-label','图文数据预览');
   const labels=['样本清单','图片目录'];
   const buttons=labels.map(label=>el('button',label));
   const panels=labels.map(()=>el('div','','vd-tab-panel'));
   let startImages;
   function selectTab(index){
     buttons.forEach((button,i)=>{
       button.setAttribute('aria-selected',String(i===index));
       button.tabIndex=i===index?0:-1;
       panels[i].hidden=i!==index;
     });
     if(index===1)startImages?.();
   }
   buttons.forEach((button,index)=>{
     const panel=panels[index];
     button.type='button';
     button.id='vd-tab-'+index;
     button.setAttribute('role','tab');
     button.setAttribute('aria-controls','vd-panel-'+index);
     button.onclick=()=>selectTab(index);
     button.onkeydown=event=>{
       if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
       event.preventDefault();
       const next=event.key==='Home'?0:event.key==='End'?1:1-index;
       selectTab(next);
       buttons[next].focus();
     };
     panel.id='vd-panel-'+index;
     panel.setAttribute('role','tabpanel');
     panel.setAttribute('aria-labelledby',button.id);
     panel.tabIndex=0;
     tabs.append(button);
   });
   selectTab(0);
   host.append(tabs,...panels);

   const manifestBar=el('header','','vd-preview-bar');
   const manifestCount=el('strong');
   const exportFile=el('button','导出样本清单','vd-action');
   exportFile.type='button';
   const source=el('select');
   source.setAttribute('aria-label','预览来源 ZIP');
   groups.forEach((pack,index)=>{
     const option=el('option',pack.name);
     option.value=String(index);
     source.append(option);
   });
   manifestBar.append(manifestCount);
   if(groups.length>1)manifestBar.append(source);
   manifestBar.append(exportFile);
   const code=el('code');
   const codeBox=el('pre','','vd-code');
   codeBox.tabIndex=0;
   codeBox.setAttribute('aria-label','train.jsonl 样本预览');
   codeBox.append(code);
   panels[0].append(manifestBar,el('p','整个数据集最多预览前 '+limit+' 条样本。切换数据包可查看其入选样本，导出可查看该包完整清单。','vd-preview-hint'),codeBox);

   const pictureBar=el('header','','vd-preview-bar');
   const pictureCount=el('strong');
   const pictureSource=source.cloneNode(true);
   const directory=el('ul','','vd-directory');
   directory.setAttribute('aria-label','包内图片路径');
   pictureBar.append(pictureCount);
   if(groups.length>1)pictureBar.append(pictureSource);
   panels[1].append(pictureBar,el('p','按首次引用顺序，整个数据集最多预览 '+limit+' 张图片。','vd-preview-hint'),directory);

   function showPackage(index){
     const pack=groups[index];
     const preview=previews[index];
     source.value=pictureSource.value=String(index);
     manifestCount.textContent='train.jsonl · 预览 '+preview.lines.length+' / '+pack.lines.length+' 条';
     code.textContent=preview.lines.join('\n') || '该包没有入选本次预览的样本。';
     exportFile.onclick=async()=>{
       const bytes=await pack.items.get('train.jsonl')();
       download(new Blob([bytes],{type:'application/x-ndjson'}),'train.jsonl');
     };
     pictureCount.textContent='images/ · 预览 '+preview.images.length+' / '+preview.totalImages+' 张';
     directory.replaceChildren();
     if(!preview.images.length)directory.append(el('li','该包没有入选本次预览的图片。'));
     const queue=preview.images.map(path=>{
       const entry=el('li');
       const frame=el('div','','vd-image-frame');
       frame.setAttribute('aria-busy','true');
       frame.append(el('span','等待加载','vd-image-status'));
       entry.append(el('code',path),frame);
       directory.append(entry);
       return {path,frame};
     });
     startImages=async()=>{
       startImages=null;
       for(const {path,frame} of queue){
         if(!frame.isConnected)return;
         frame.replaceChildren(el('span','图片加载中…','vd-image-status is-loading'));
         let url;
         try{
           const bytes=await pack.items.get(path)();
           if(!frame.isConnected)return;
           url=objectURL(new Blob([bytes]));
           const img=el('img');img.alt=path;img.src=url;
           await img.decode();
           if(frame.isConnected)frame.replaceChildren(img);
         }catch{
           frame.replaceChildren(el('span','图片读取失败'));
         }finally{
           frame.setAttribute('aria-busy','false');
           if(url){URL.revokeObjectURL(url);objURLs.delete(url);}
         }
       }
     };
     if(!panels[1].hidden)startImages();
   }
   source.onchange=event=>showPackage(Number(event.target.value));
   pictureSource.onchange=source.onchange;
   showPackage(0);
 }
 function update(){
   const panel=document.querySelector('[id$="-panel-basic_info"]');
   if(panel&&!panel.dataset.vd){
     const labels=[...panel.querySelectorAll('[class*="_detailLabel_"]')],usage=labels.find(n=>n.textContent==='数据用途')?.parentElement;
     if(usage){
       const modality=labels.find(n=>n.textContent==='模态类型')?.parentElement||usage.cloneNode(true);
       modality.firstElementChild.textContent='模态类型';modality.lastElementChild.firstElementChild.textContent=visual?'图文理解':'文本';usage.before(modality);panel.dataset.vd='true';
       const table=labels.find(n=>n.textContent==='数据文件')?.parentElement.querySelector('.ant-table-wrapper');
       if(visual&&table){table.hidden=true;const host=el('div','','vd-files');table.after(host);showFiles(host);}
     }
   }
   const preview=document.querySelector('[id$="-panel-preview"] [class*="_drawerPreviewPane_"]');
   if(visual&&preview&&!preview.querySelector('.vd-preview')){preview.classList.add('vd-custom');const host=el('div','','vd-preview');preview.append(host);showPreview(host);}
 }
 new MutationObserver(update).observe(document.body,{childList:true,subtree:true});update();
 addEventListener('pagehide',()=>objURLs.forEach(url=>URL.revokeObjectURL(url)));
})();
