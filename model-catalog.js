(() => {
  const both = ['文本', '图文理解'];
  const preset = [
    ...['Qwen3-0.6B','Qwen3-4B-Instruct-2507','Qwen3-4B-Thinking-2507','Qwen3-8B'].map(name => ({name, caps:['文本']})),
    ...['Intern-S1-mini','Intern-S2-Preview'].map(name => ({name, caps:both})),
    ...['0.8B','2B','4B','9B','27B'].map(size => ({name:'Qwen3.5-'+size, caps:both, planned:true}))
  ];
  const examples = [
    {id:1001, name:'科研问答 LoRA', baseModelName:'Qwen3-8B'},
    {id:1002, name:'科研图表理解 LoRA', baseModelName:'Intern-S1-mini'}
  ];
  const caps = name => preset.find(m => m.name === String(name).split('（')[0])?.caps || [];
  const own = () => {
    const saved=JSON.parse(sessionStorage.getItem('prd1-models') || '[]');
    const hidden=JSON.parse(sessionStorage.getItem('prd1-hidden-models') || '[]');
    return [...saved,...examples.filter(e=>!saved.some(m=>m.id===e.id))]
      .filter(m=>!hidden.includes(m.id)).map(m=>({...m, caps:caps(m.baseModelName)}));
  };
  window.PRDModels = {preset,examples,own,caps,displayMode:value=>['图文','图文理解','视觉理解'].includes(value)?'图文理解':'文本'};
})();