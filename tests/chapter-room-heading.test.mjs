import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../myon-house/chapter-layout.js',import.meta.url),'utf8');
class Element {
 constructor(id=''){this.id=id;this.children=[];this.parentNode=null;this.hidden=false;this.dataset={};}
 detach(node){if(node.parentNode)node.parentNode.children.splice(node.parentNode.children.indexOf(node),1);node.parentNode=this;}
 append(...nodes){for(const node of nodes){this.detach(node);this.children.push(node);}}
 prepend(...nodes){for(const node of [...nodes].reverse()){this.detach(node);this.children.unshift(node);}}
 after(node){const parent=this.parentNode;parent.detach(node);parent.children.splice(parent.children.indexOf(this)+1,0,node);}
 querySelector(selector){return this.children.find(node=>selector==='.'+node.className)||null;}
}
test('room heading keeps the same title, back button and event handler on every round trip',()=>{
 const body=new Element(),frame=new Element(),copy=new Element(),title=new Element('title'),back=new Element('back'),kicker=new Element('kicker'),tabs=new Element('tabs');
 copy.className='copy';frame.append(copy);copy.append(back,kicker,title,tabs);
 let clicks=0;back.onclick=()=>clicks++;
 const ids={title,back,kicker,tabs};let observer;
 vm.runInNewContext(source,{Set,document:{body,querySelector:()=>frame,getElementById:id=>ids[id],createElement:()=>new Element()},MutationObserver:class{constructor(cb){observer=cb;}observe(){}}});
 const heading=frame.children[0];
 for(const room of ['study','prayer','work','collab','living','table','bed']){
  body.dataset.scene=room;observer();assert.equal(title.parentNode,heading);assert.equal(back.parentNode,heading);assert.equal(heading.hidden,false);
  back.onclick();
  body.dataset.scene='door';observer();assert.equal(heading.hidden,true);assert.equal(title.parentNode,copy);assert.equal(copy.children[0],back);assert.equal(copy.children[2],title);assert.equal(tabs.parentNode,copy);
 }
 assert.equal(clicks,7);assert.equal(frame.children.filter(node=>node===heading).length,1);
});
test('embedded TALK surfaces with no room frame remain untouched',()=>{
 vm.runInNewContext(source,{document:{querySelector:()=>null,getElementById:()=>null}});
});
