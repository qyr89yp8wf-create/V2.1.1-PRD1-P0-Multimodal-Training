(() => {
  const ctx = window.frameElement?.detailContext;
  if (!ctx) return;
  const {row, datasets, isTrain} = ctx;
  const seed = window.bootcampSeed;
  const sampleFiles = {};
  const numericId = id => Number(String(id).replace(/^DS-/, ''));
  const datasetUsage = {模型训练:'train', 任务环境:'training_group', 评测:'model_testing_custom', 推理:'inference'};
  const entries = datasets.map(item => {
    const existing = seed.datasets.find(d => String(d.id) === String(item.id));
    const config = item.settings || {};
    const graph = item.mode === '图文';
    const id = isTrain ? numericId(item.id) : item.id;
    const filename = config['上传文件'] || (graph ? 'data.jsonl' : 'sample.jsonl');
    const files = existing?.files || [{id:1, key:item.id+'/'+filename, name:filename, source:'local',
      sizeBytes:parseFloat(config['文件大小'] || 0)*1024, sampleCount:Number(item.count), status:'success'}];
    if (item.sample) sampleFiles[files[0].key] = {name:filename, content:JSON.stringify(item.sample)+'\n'};
    else if (graph) sampleFiles[files[0].key] = {name:filename, content:"{\"messages\": [{\"role\": \"user\", \"content\": \"<image>请描述图中温度与产率的变化趋势。\"}, {\"role\": \"assistant\", \"content\": \"随着温度从20°C升高至80°C，产率总体上升，在80°C附近达到最高点；温度继续升高至120°C时，产率下降。\"}], \"images\": [\"images/chart.png\"]}\n{\"messages\": [{\"role\": \"user\", \"content\": \"第一张图：<image>\\n第二张图：<image>\\n比较实验A与实验B，二者的产率最高点分别对应哪个温度？\"}, {\"role\": \"assistant\", \"content\": \"实验A和实验B的产率最高点都对应80°C。两组实验均表现为随温度升高先上升、后下降。\"}], \"images\": [\"images/chart.png\", \"images/chart-b.png\"]}\n{\"messages\": [{\"role\": \"user\", \"content\": \"<image>这张图中，哪个已测试温度的产率最高？\"}, {\"role\": \"assistant\", \"content\": \"在已测试的温度中，80°C对应的产率最高。\"}, {\"role\": \"user\", \"content\": \"能据此确定所有温度中的最佳温度就是80°C吗？\"}, {\"role\": \"assistant\", \"content\": \"这张图只能说明80°C是已测试温度中产率最高的点。若要更准确确定最佳温度，还需要在80°C附近增加温度采样并进行重复实验。\"}], \"images\": [\"images/chart.png\"]}\n"};
    return {...existing, id, name:item.name, usage:datasetUsage[item.use], files,
      status:item.state==='已发布'?'published':'pending', sampleCount:Number(item.count),
      modalityType:graph?'visual_understanding':'text_generation', trainType:'sft',
      description:config['数据集描述'] ?? existing?.description, createdAt:existing?.createdAt || item.time,
      updatedAt:existing?.updatedAt || item.time};
  });
  // 当前数据集放在第一页。列表由原组件打开，再由原组件发起详情查询。

  seed.datasets = isTrain ? entries : entries.filter(d=>d.id===row.id);
  if (isTrain) {
    const original = seed['training-tasks'].find(t => String(t.id)===row.id);
    const cfg = row.settings || {};
    const refs = label => entries.filter(d=>cfg[label+'ID']?String(cfg[label+'ID']).split(',').some(id=>numericId(id)===d.id):d.name===cfg[label]).map(d=>({datasetId:d.id, usage:'train'}));
    const trainParamConfig = {};
    for (const [key,value] of Object.entries(cfg)) {
      const param = key.match(/（(\w+)）$/)?.[1];
      if (param) trainParamConfig[param] = value;
    }
    const synced = JSON.parse(sessionStorage.getItem('prd1-synced-models') || '[]');
    seed['training-tasks'] = [{...original, id:row.id, name:row.name, modelName:row.model, baseModelName:row.model,
      taskModality:cfg["模态类型"] || (cfg["图文训练集"]?"图文":"文本"),
      status:({queued:'pending',stopped:'cancelled'})[row.status] || row.status, progress:row.progress,
      updatedAt:original?.updatedAt || row.time, description:cfg['任务描述'] ?? original?.description,
      trainMethod:'sft', paramUpdateMethod:(row.method?.split(' / ')[1] || 'lora').toLowerCase(),
      trainingDatasets:cfg['训练数据']?refs('训练数据'):original?.trainingDatasets,
      validationDatasetType:cfg['指定验证集'] && cfg['验证数据']==='独立验证集'?'other':'split',
      validationDatasetSplitPercent:cfg['拆分比例'] || original?.validationDatasetSplitPercent,
      validationDatasets:refs('指定验证集'), trainParamConfig,
      syncedModelId:synced.includes(row.id)?1:undefined}];
  }
  window.detailFixture = {db:seed,files:sampleFiles};
  window.saveDetailState = db => {
    const syncedId = isTrain && db['training-tasks'][0].syncedModelId;
    const model = syncedId && db['ai-models'].find(item=>item.id===syncedId);
    if(model){
      const saved = JSON.parse(sessionStorage.getItem('prd1-models') || '[]');
      sessionStorage.setItem('prd1-models',JSON.stringify([model,...saved.filter(item=>item.id!==model.id)]));
    }
    ctx.onChange(isTrain ? !!db['training-tasks'][0].syncedModelId :
    db.datasets.find(d=>d.id===row.id)?.status==='published');
  };
  let requested = false, opened = false;
  const observer = new MutationObserver(() => {
    if (!isTrain && !requested) {
      const first = document.querySelector('tbody tr[data-row-key]');
      if (first?.getAttribute('data-row-key')===String(row.id)) {
        const button = [...first.querySelectorAll('a,button,span')].find(el=>el.textContent.trim()==='详情');
        if (button) { requested=true; button.click(); }
      }
    }
    if (document.querySelector('.ant-drawer-open')) {
      opened=true;
      window.frameElement.style.visibility='visible';
    } else if (opened) {
      observer.disconnect();
      ctx.close();
    }
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
})();


