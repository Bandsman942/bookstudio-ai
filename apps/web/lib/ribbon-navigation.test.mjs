import test from 'node:test';
import assert from 'node:assert/strict';
import {availableRibbonTabs,visibleRibbonTab,nextRibbonTab} from './ribbon-navigation.ts';
test('editable studio exposes the seven real Word-like tabs in order',()=>{
 const tabs=availableRibbonTabs(true,false,false,true,true);
 assert.deepEqual(tabs,['file','home','insert','layout','references','review','view']);
 assert.equal(visibleRibbonTab(tabs,'references'),'references');
 assert.equal(nextRibbonTab(tabs,'file','ArrowLeft'),'view');
 assert.equal(nextRibbonTab(tabs,'view','ArrowRight'),'file');
 assert.equal(nextRibbonTab(tabs,'layout','Home'),'file');assert.equal(nextRibbonTab(tabs,'layout','End'),'view');
});
test('read only, A4 and resource workspaces never expose mutation tabs',()=>{
 for(const [edit,paged,resource] of [[false,false,false],[true,true,false],[true,false,true]]){
  const tabs=availableRibbonTabs(edit,paged,resource,true,true);
  assert.deepEqual(tabs,['file','review','view']);assert.equal(visibleRibbonTab(tabs,'insert'),'view');
  assert.equal(nextRibbonTab(tabs,'file','ArrowRight'),'review');
 }
 assert.deepEqual(availableRibbonTabs(true,false,false,false,false),['home','insert','layout','references']);
 assert.equal(nextRibbonTab([],'home','ArrowRight'),null);
});
