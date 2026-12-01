const id = name => document.getElementById(name);
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function link(text,url){const a=node('a',text);a.href=url;return a}
function cards(target,rows,empty,label){
  const box=id(target);box.replaceChildren();
  if(!rows.length && empty)box.append(node('p',empty));
  for(const row of rows){
    const card=node('article','');
    card.append(node('small',[row.year,row.category,row.language].filter(Boolean).join(' · ')),node('h3',row.title));
    if(row.summary)card.append(node('p',row.summary));
    if(row.issuer)card.append(node('p',row.issuer));
    if(row.url)card.append(link(label+' ↗',row.url));
    if(row.demo)card.append(' ',link('Live demo ↗',row.demo));
    box.append(card);
  }
}
function tabs(target,labels,select){
  const box=id(target);
  for(const label of labels){
    const button=node('button',label);box.append(button);
    button.onclick=()=>{for(const b of box.children)b.setAttribute('aria-pressed',String(b===button));select(label)};
  }
  box.firstChild.click();
}
const {research,projects,achievements,email,publicKeyUrl}=portfolio;
cards('pinned',research.filter(x=>x.featured).slice(0,3),'','Read publication');
tabs('rf',['All','Academic Papers','Bug Bounty Write-ups'],label=>{
 const rows=research.filter(x=>label==='All'||x.category===label);
 cards('archive',rows.slice(0,4),'No publications listed yet.','Read publication');
 id('more').hidden=rows.length<=4;
 id('more').onclick=()=>{cards('archive',rows,'','Read publication');id('more').hidden=true};
});
cards('showcase',projects.filter(x=>x.featured).slice(0,2),'Featured work will appear here.','Source code');
tabs('pf',['Cyber Security Tools','Academic & Hackathon Projects'],label=>cards('list',projects.filter(x=>x.category===label),'No entries in this collection yet.','Source code'));
cards('highlights',achievements.filter(x=>x.featured).slice(0,3),'','Verify credential');
cards('ledger',[...achievements].sort((a,b)=>b.year-a.year),'No achievements listed yet.','Verify credential');
id('stats').textContent=[[research.length,'publications'],[projects.length,'tools & projects'],[achievements.length,'achievements']].filter(([n])=>n).map(pair=>pair.join(' ')).join(' · ');
if(email){const b=node('button','Copy email');b.onclick=async()=>{try{await navigator.clipboard.writeText(email);b.textContent='Copied'}catch{b.textContent='Select and copy the address'}};id('contact').append(link(email,'mailto:'+email),b)}
if(publicKeyUrl)id('contact').append(link('PGP public key',publicKeyUrl));
const nav=document.querySelector('nav');
id('menu').onclick=()=>id('menu').setAttribute('aria-expanded',String(nav.classList.toggle('open')));
nav.onclick=()=>{nav.classList.remove('open');id('menu').setAttribute('aria-expanded','false')};
