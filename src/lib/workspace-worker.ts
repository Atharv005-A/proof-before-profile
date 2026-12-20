// Worker source kept as text: remote WASM runtimes are loaded only in the candidate's browser.
export const WORKSPACE_WORKER = `
self.onmessage = async function(e) {
 const {code,tests,functionName,language,workspace} = e.data;
 let runtime=null, SQL=null;
 try {
  if(language==='python') {importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});}
  if(language==='sql') {importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/sql-wasm.js');SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/'+f});}
  self.fetch=function(){throw new Error('Network access is disabled during execution');};self.XMLHttpRequest=undefined;self.WebSocket=undefined;
  self.postMessage({ready:true});
  const results=[];
  for(const test of tests) {
   let db=null;
   try {
    let output;
    if(language==='sql') {
     db=new SQL.Database();const setup=test.input;
     if(!setup||typeof setup.seed!=='string')throw new Error('SQL input must be an object with a seed SQL string.');
     db.exec(setup.seed);const rows=db.exec(code);output=rows.length?rows[rows.length-1].values:[];
    } else if(language==='python') {
     const prefix='import json, sys, io\\n';
     const input=JSON.stringify(JSON.stringify(test.input));
     if(workspace==='terminal') {output=await runtime.runPythonAsync(prefix+'sys.stdin=io.StringIO('+JSON.stringify(test.input)+')\\nsys.stdout=io.StringIO()\\n'+code+'\\n__output=sys.stdout.getvalue()\\nsys.stdout=sys.__stdout__\\n__output');}
     else {const json=await runtime.runPythonAsync(prefix+code+'\\njson.dumps('+functionName+'(json.loads('+input+')))');output=JSON.parse(json);}
    } else if(workspace==='terminal') {
     let stdout='';const input=test.input;new Function('stdin','print','console',code)(input,(...v)=>{stdout+=v.join(' ')+'\\n';},{log:(...v)=>{stdout+=v.join(' ')+'\\n';}});output=stdout;
    } else {const fn=new Function(code+'\\n;return typeof '+functionName+'=== "function" ? '+functionName+' : null;')();if(!fn)throw new Error(functionName+' is not defined');output=await fn(JSON.parse(JSON.stringify(test.input)));}
    const normalize=value=>workspace==='terminal'?String(value).trimEnd():value;
    const passed=JSON.stringify(normalize(output))===JSON.stringify(normalize(test.expected));
    results.push({id:test.id,passed,output:(workspace==='terminal'?String(output):JSON.stringify(output)).slice(0,2000),error:passed?null:'Returned '+JSON.stringify(output).slice(0,200)});
   } catch(error) {results.push({id:test.id,passed:false,error:String(error.message||error).slice(0,300)});} finally {if(db)db.close();}
  }
  self.postMessage({results});
 }catch(error){self.postMessage({error:String(error.message||error)});}
};
`;
