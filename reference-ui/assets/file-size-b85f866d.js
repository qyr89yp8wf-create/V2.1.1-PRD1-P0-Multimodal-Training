const o=(r,n="-")=>!r||r<=0?n:r>=1073741824?`${(r/1073741824).toFixed(1)}G`:r>=1048576?`${(r/1048576).toFixed(1)}M`:`${Math.max(1,Math.round(r/1024))}K`;export{o as f};
