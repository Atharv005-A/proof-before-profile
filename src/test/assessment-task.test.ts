import { describe,it,expect } from 'vitest';
import { taskDraftSchema, weightedRubric, needsAIReview } from '@/lib/assessment-task';
const task={title:'Practical task',brief:'Build a pure function for this role.',starterCode:'function solve(input) {}',functionName:'solve',tests:[{id:'t1',name:'Empty',input:'[]',expected:'[]'},{id:'t2',name:'One',input:'[1]',expected:'[1]'},{id:'t3',name:'Two',input:'[1,2]',expected:'[1,2]'}],rubric:[{id:'logic',label:'Logic',weight:50},{id:'syntax',label:'Syntax',weight:30},{id:'explanation',label:'Explanation',weight:20}]};
describe('assessment rules',()=>{
 it('requires rubric weights to total 100',()=>{expect(taskDraftSchema.safeParse(task).success).toBe(true);expect(taskDraftSchema.safeParse({...task,rubric:[{id:'logic',label:'Logic',weight:99}]}).success).toBe(false);});
 it('uses 50/30/20 weights and scales rubric to 40',()=>{expect(weightedRubric([{score:100,weight:50},{score:50,weight:30},{score:0,weight:20}])).toBe(26);});
 it('requires valid JSON validation cases',()=>{expect(taskDraftSchema.safeParse({...task,tests:task.tests.map(t=>({...t,input:'bad'}))}).success).toBe(false);});
 it('routes low confidence to review without rejecting',()=>{expect(needsAIReview(69,100)).toBe(true);expect(needsAIReview(70,100)).toBe(false);});
 it('routes contradictory explain-back to review',()=>{expect(needsAIReview(100,59)).toBe(true);expect(needsAIReview(100,60)).toBe(false);});
 it('holds unavailable AI evaluation for a human',()=>{expect(needsAIReview(null,null)).toBe(true);});
});
describe('workspace contracts',()=>{
 it('defaults legacy tasks to JavaScript editor',()=>{const t=taskDraftSchema.parse(task);expect(t.workspace).toBe('editor');expect(t.codeLanguage).toBe('javascript');});
 it('requires SQL language and workspace together',()=>{expect(taskDraftSchema.safeParse({...task,codeLanguage:'sql'}).success).toBe(false);expect(taskDraftSchema.safeParse({...task,workspace:'sql',codeLanguage:'python'}).success).toBe(false);});
 it('requires terminal stdin and stdout strings',()=>{expect(taskDraftSchema.safeParse({...task,workspace:'terminal'}).success).toBe(false);expect(taskDraftSchema.safeParse({...task,workspace:'terminal',tests:task.tests.map(t=>({...t,input:'"hello"',expected:'"hello\\n"'}))}).success).toBe(true);});
 it('validates SQL seed and result rows',()=>{expect(taskDraftSchema.safeParse({...task,workspace:'sql',codeLanguage:'sql',tests:task.tests.map(t=>({...t,input:'{"seed":"CREATE TABLE t(x);"}',expected:'[[1]]'}))}).success).toBe(true);});
});
