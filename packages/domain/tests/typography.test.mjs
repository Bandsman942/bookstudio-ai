import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,paragraphLayout,plainText} from '../src/index.ts';
const p=attrs=>({type:'paragraph',attrs,content:[{type:'text',text:'Texte scientifique'}]});
const doc=(...content)=>({type:'doc',content});
test('legacy and bounded typography retain identical plain text',()=>{
 assert.deepEqual(paragraphLayout(undefined),{textAlign:null,firstLineIndent:null,lineSpacing:null});
 const formatted=doc(p({textAlign:'justify',firstLineIndent:24,lineSpacing:1.5}));
 assertValidDocument(formatted);assert.equal(plainText(formatted),'Texte scientifique');
});
test('arbitrary styles, coercion and unsupported nested paragraph styles fail closed',()=>{
 for(const attrs of [{textAlign:'left;position:fixed'},{firstLineIndent:-1},{firstLineIndent:'12'},{lineSpacing:99},{lineSpacing:'1.5'}])assert.throws(()=>assertValidDocument(doc(p(attrs))),/DOCUMENT_TYPOGRAPHY_INVALID/);
 assert.throws(()=>assertValidDocument(doc({type:'blockquote',content:[p({textAlign:'right'})]})),/DOCUMENT_TYPOGRAPHY_INVALID/);
 assert.doesNotThrow(()=>assertValidDocument(doc({type:'blockquote',content:[p({textAlign:null,firstLineIndent:null,lineSpacing:null})]})));
});
