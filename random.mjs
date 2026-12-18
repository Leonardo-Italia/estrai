export const rules={all:'Qualsiasi',even:'Solo pari',odd:'Solo dispari'};
export function compile(g){
 const vals=[g.min,g.max,g.count], n=vals.map(Number);
 if(vals.some(v=>!(/^[+-]?\d+$/.test(String(v).trim()))) || n.some(x=>!Number.isSafeInteger(x))) throw Error('Inserisci numeri interi.');
 const [min,max,count]=n;
 if(Math.abs(min)>1e9||Math.abs(max)>1e9) throw Error('Usa estremi tra −1 miliardo e 1 miliardo.');
 if(max<min) throw Error('Il massimo deve essere almeno pari al minimo.');
 if(count<1||count>100) throw Error('Scegli una quantità da 1 a 100.');
 let start=min, step=1;
 if(g.rule==='even'||g.rule==='odd'){step=2;const parity=g.rule==='odd'?1:0;if(Math.abs(start%2)!==parity)start++;}
 const size=Math.floor((max-start)/step)+1;
 if(size<1)throw Error('Nessun numero soddisfa questa regola.');
 if(!g.repeat&&count>size)throw Error('Ci sono solo '+size+' numeri diversi disponibili.');
 return {start,step,size,count};
}
export function below(n,next){
 const top=4294967296, limit=top-(top%n);
 let x; do{x=next()}while(x>=limit);
 return x%n;
}
export function draw(g,next){
 if(!next){const a=new Uint32Array(1);next=()=>globalThis.crypto.getRandomValues(a)[0]}
 const {start,step,size,count}=compile(g), remap=new Map(), out=[];
 for(let i=0;i<count;i++){
  const remaining=g.repeat?size:size-i, j=below(remaining,next);
  const index=g.repeat?j:(remap.get(j)??j);
  if(!g.repeat){const last=remaining-1;remap.set(j,remap.get(last)??last);remap.delete(last);}
  out.push(start+step*index);
 }
 return g.sort?out.sort((a,b)=>a-b):out;
}
