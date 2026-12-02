(() => {
  let validate = () => '';
  function mount({model, modality, method, advanced, pack, lr, old, field}) {
    const existing = {};
    for (const element of document.querySelectorAll('form [aria-label]')) {
      const key=element.getAttribute('aria-label').match(/（([a-z_]+)）$/)?.[1];
      if (key && element.matches('input,select')) existing[key]=element;
    }
    const extra = {};
    function add(key,label,type,choices) {
      const wrap=document.createElement('div');
      wrap.className='bc-field';
      const title=document.createElement('label');
      title.className='bc-field__label';title.htmlFor='recipe-'+key;title.textContent=label;
      const box=document.createElement('div');box.className='bc-input';
      const input=document.createElement(choices?'select':'input');
      if(choices)for(const choice of choices)input.add(new Option(choice,choice));
      else input.type=type;
      input.id=title.htmlFor;input.setAttribute('aria-label',label);
      box.append(input);wrap.append(title,box);advanced.append(wrap);
      extra[key]={wrap,input};return input;
    }
    const packed=add('packed','打包长度（pack_max_length）','number');
    pack.closest('.prd-pack').after(extra.packed.wrap);
    const rank=add('rank','LoRA 秩（r）','number');
    const alpha=add('alpha','LoRA 缩放（alpha）','number');
    const dropout=add('dropout','LoRA dropout','number');
    add('target','LoRA 目标层预设',null,['语言主干线性层']);
    const scope=add('scope','配方更新模块','text');scope.readOnly=true;
    method.closest('.bc-field')?.after(extra.scope.wrap);
    const strategy=add('strategy','图像输入上限',null,['跟随模型处理器','自定义']);
    const pixels=add('pixels','单图最大像素数','number');
    const tiles=add('tiles','单图最大分块数','number');
    for(const input of [packed,rank,alpha,pixels,tiles]){input.min='1';input.step='1';}
    dropout.min='0';dropout.max='0.999999';dropout.step='any';
    const cache=new Map();
    let current=null,base='',vision=false,lora=false;
    const controls={...existing,...Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,v.input]))};
    const get=el=>el.type==='checkbox'?el.checked:el.value;
    const put=(el,v)=>{if(el.type==='checkbox')el.checked=v;else el.value=v;};
    function visible(key,show){const {wrap,input}=extra[key];wrap.hidden=!show;input.disabled=!show;}
    function sync(){
      visible('packed',vision&&pack.checked);
      for(const k of ['rank','alpha','dropout','target'])visible(k,vision&&lora);
      visible('scope',vision);visible('strategy',vision);
      visible('pixels',vision&&strategy.value==='自定义'&&base.startsWith('Qwen'));
      visible('tiles',vision&&strategy.value==='自定义'&&base.startsWith('Intern'));
      scope.value=lora?'语言主干适配器，冻结视觉编码器':'语言主干、视觉编码器及投影层';
      for(const radio of advanced.querySelectorAll('[name="lr-type"]'))radio.checked=radio.value===lr.value;
    }
    function change(){
      const nextVision=modality.value==='图文';
      const nextBase=PRDModels.own().find(r=>r.name===model.value)?.baseModelName||model.value;
      const key=nextVision?[nextBase,method.value].join('|'):'text';
      if(current===key)return;
      if(current!==null)cache.set(current,Object.fromEntries(Object.entries(controls).map(([k,el])=>[k,get(el)])));
      const first=current===null;current=key;vision=nextVision;base=nextBase;lora=method.value==='SFT / LoRA';
      const official=vision&&base==='Intern-S1-mini'&&!lora;
      const defaults={lr:vision&&!lora?'0.000001':'0.00003',max_length:vision?(official?8192:4096):512,
        total_epoch:vision?(official?2:1):3,pack_to_max_length:vision?official:true,
        global_batch_size:8,warmup_ratio:official?0:0.03,lr_min:0,lr_type:'cosine',sample_ratio:1,
        num_workers:4,checkpoint_interval:100,log_interval:1,seed:1,checkpoint_maxkeep:3,
        packed:official?16384:4096,rank:16,alpha:32,dropout:0,target:'语言主干线性层',
        strategy:'跟随模型处理器',pixels:'',tiles:''};
      for(const [k,el] of Object.entries(controls)){
        const v=cache.get(key)?.[k]??(first?old[el.getAttribute('aria-label')]:undefined)??defaults[k];
        if(v!==undefined)put(el,v);
      }
      strategy.options[1].disabled=!/^(Intern|Qwen)/.test(base);
      sync();
    }
    pack.addEventListener('change',()=>{if(pack.checked&&Number(packed.value)<Number(existing.max_length.value))packed.value=existing.max_length.value;sync();});
    strategy.addEventListener('change',sync);
    for(const input of [model,method,modality])input.addEventListener('change',change);
    change();
    validate=()=>{
      if(!vision)return '';
      for(const {input} of Object.values(extra))if(!input.disabled&&input.type==='number'&&(input.value===''||!input.validity.valid))
        return '请检查'+input.getAttribute('aria-label')+'的取值。';
      if(pack.checked&&Number(packed.value)<Number(existing.max_length.value))return '打包长度须大于或等于单样本长度。';
      return '';
    };
  }
  window.PRDVisionRecipe={mount,validate:()=>validate()};
})();
