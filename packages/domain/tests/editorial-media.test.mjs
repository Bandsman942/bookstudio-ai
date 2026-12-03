import test from 'node:test';
import assert from 'node:assert/strict';
import {parseEditorialMediaPatch,isEditorialImageType,mediaRegistryCursor} from '../src/index.ts';
const id='123e4567-e89b-42d3-a456-426614174000',generation='123e4567-e89b-42d3-a456-426614174001';
const patch={id,generation,revision:0,title:'  Figure 1  ',altText:'Illustration',credit:''};
test('image registry accepts only raster MIME allowlist and normalizes bounded metadata',()=>{
 assert.ok(['image/png','image/jpeg','image/webp'].every(isEditorialImageType));assert.ok(['image/svg+xml','application/pdf','image/gif',null].every(v=>!isEditorialImageType(v)));
 assert.deepEqual(parseEditorialMediaPatch(patch),{...patch,title:'Figure 1',credit:null});assert.equal(mediaRegistryCursor(null),undefined);assert.equal(mediaRegistryCursor(id),id);
});
test('media registry rejects malformed revisions, unsafe IDs, extra binary/security fields and control characters',()=>{
 for(const v of [{...patch,generation:'../x'},{...patch,revision:-1},{...patch,revision:'0'},{...patch,title:'x'.repeat(181)},{...patch,altText:'a\nB'},{...patch,scanStatus:'SCANNED_CLEAN'},{...patch,url:'https://example.test'},{...patch,credit:null}])assert.throws(()=>parseEditorialMediaPatch(v),/MEDIA_METADATA_INVALID/);
 assert.throws(()=>mediaRegistryCursor(''),/MEDIA_CURSOR_INVALID/);
});
