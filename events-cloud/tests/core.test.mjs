import test from 'node:test';
import assert from 'node:assert/strict';
import {score} from '../src/rubric.js';
import {planAssignments} from '../src/operations.js';
import {evaluateNacho} from '../src/nacho.js';
test('rubric bounds and weights',()=>{assert.equal(score([4,4,4,4,4]),20);assert.equal(score([1,1,1,1,1]),5);assert.equal(score([4,3,4,3,4]),18.25);assert.throws(()=>score([5,4,4,4,4]));});
test('assignment capacity and uniqueness',()=>{const j=Array.from({length:20},(_,i)=>({id:'j'+i})),p=Array.from({length:56},(_,i)=>({id:'p'+i}));const r=planAssignments(j,p);assert.equal(r.assignments.length,60);assert.equal(new Set(r.assignments.map(a=>JSON.stringify(a))).size,60);assert.ok(j.every(x=>r.assignments.filter(a=>a.juror_id===x.id).length===3));assert.ok(Object.values(r.coverage).every(x=>x>=1));});
test('Nacho validates model output and remains advisory',async()=>{const env={AI:{run:async()=>({response:JSON.stringify({values:[4,4,4,4,4],reasons:Array(5).fill('evidence'),limitations:'limited'})})}};const r=await evaluateNacho(env,{title:'test'},'Impacto');assert.equal(r.score,20);assert.equal(r.advisory,true);env.AI.run=async()=>({response:'invalid'});await assert.rejects(()=>evaluateNacho(env,{},'Impacto'));});
