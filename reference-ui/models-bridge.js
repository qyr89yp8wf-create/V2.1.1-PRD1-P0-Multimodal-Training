(() => {
  const key = 'prd1-models';
  const seed = window.bootcampSeed;
  const deleted = JSON.parse(sessionStorage.getItem('prd1-hidden-models') || '[]');
  const added = JSON.parse(sessionStorage.getItem(key) || '[]');
  const base = seed['ai-models'][0];
  const original = [...seed['ai-models'], {...base,...PRDModels.examples[1],baseModelId:undefined,trainingTaskId:undefined,trainingTaskName:'图表理解 SFT（示例）',storagePath:'demo/chart-lora'}];
  seed['ai-models'] = [...added, ...original.filter(m => !added.some(a => a.id === m.id))].filter(m => !deleted.includes(m.id));
  window.detailFixture = {db:seed};
  window.saveDetailState = db => {
    const models = db['ai-models'];
    sessionStorage.setItem(key,JSON.stringify(models));
    sessionStorage.setItem('prd1-hidden-models',JSON.stringify(original.filter(m => !models.some(a => a.id===m.id)).map(m => m.id)));
  };
  const shell=document.getElementById('models-shell');
  shell.insertAdjacentHTML('afterbegin',renderSidebar('我的模型'));
  shell.querySelectorAll('.bc-sidebar a[href]:not([href="#"])').forEach(link=>{
    link.href=new URL('../'+link.getAttribute('href'),location.href).href;
  });
  setupPrototypeSidebar();
  function returnToPrototype(){
    const [route, query] = location.hash.slice(1).split('?');
    if(route === '/data/datasets') location.replace('../index.html');
    if(route === '/model/train'){
      const id = new URLSearchParams(query).get('taskId');
      location.replace('../training.html' + (id ? '?detail='+encodeURIComponent(id) : ''));
    }
  }
  // React Router changes the hash through the History API when a task source is opened.
  for (const method of ['pushState','replaceState']){
    const originalMethod = history[method].bind(history);
    history[method] = (...args) => {
      const result = originalMethod(...args);
      returnToPrototype();
      return result;
    };
  }
  window.addEventListener('hashchange',returnToPrototype);
  window.addEventListener('popstate',returnToPrototype);
})();

