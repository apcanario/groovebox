import fs from 'fs';import {execSync} from 'child_process';
const files=execSync('find old-src -name "*.tsx" | grep -v test').toString().trim().split('\n');
const lits=e=>{let w=[];for(const m of e.matchAll(/"([^"]*)"|'([^']*)'/g))w.push(...(m[1]??m[2]).split(/\s+/));w.push(...e.replace(/\$\{/g,' ').split(/[\s`}{]+/));return [...new Set(w.filter(x=>/^[a-z][\w-]*$/i.test(x)))]};
const ST={rec:['armed','recording','finishing','idle'],drop:['off','build','on','wind','tile','pending'],shell:['landscape','portrait','tablet'],card:['playing','pending','queued'],dials:['n1','n2','n3','n4','n5','n6','n7','n8','kickdials','fxdials','macros','lead','sounddials'],tile:['on','off','pending'],insttab:['simple','adv','whole','roomy','layertab','chordtab','drumwhole','mixtab','lead','together','harmony'],hstop:['pending'],playtab:['harmony','song','nowview']};
export const groups=[];
for(const f of files){const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/\bclass=(["{])/g)){let i=m.index+7,e;if(m[1]=='"')e=s.slice(i-1,s.indexOf('"',i)+1);else{let d=1,j=i;while(d){if(s[j]=='{')d++;if(s[j]=='}')d--;j++}e=s.slice(i,j-1)}
  let k=m.index,d=0;while(k>0){const c=s[k];if(c=='}')d++;else if(c=='{')d--;else if(c=='<'&&d==0&&/[A-Za-z]/.test(s[k+1]))break;k--}
  const tag=/^<([\w.]+)/.exec(s.slice(k))[1];const w=lits(e);for(const x of [...w])if(ST[x])w.push(...ST[x]);groups.push({tag:/^[A-Z]/.test(tag)?'*':tag,w:new Set(w),f})}}
const st=['button','i','b','span','small','label','input','h2','em','svg','path','div','section','p','table','td','th','tr','html','body','circle','rect','a','main','header','textarea','li','ul','ol','pre','rect','line','g','kbd'];for(const t of st)groups.push({tag:t,w:new Set()});
export function feasible(classes,tags){if(new Set(tags).size>1)return false;const t=tags[0];return groups.some(g=>(!t||g.tag=='*'||g.tag==t)&&classes.every(c=>g.w.has(c)))}
