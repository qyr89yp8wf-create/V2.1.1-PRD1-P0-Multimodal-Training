window.PreviewStore = {
  async access(key, files) {
    const db = await new Promise((resolve,reject)=>{
      const req=indexedDB.open('prd1-visual-previews',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('archives');
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
    try {
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('archives',files?'readwrite':'readonly'), store=tx.objectStore('archives');
        const req=files?store.put(files,key):store.get(key);
        tx.oncomplete=()=>resolve(req.result); tx.onabort=()=>reject(tx.error);
      });
    } finally { db.close(); }
  }
};