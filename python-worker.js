const BASE='https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
let enginePromise=null;
async function engine(){if(!enginePromise)enginePromise=(async()=>{importScripts(BASE+'pyodide.js');const py=await loadPyodide({indexURL:BASE});postMessage({type:'ready'});return py})();return enginePromise}
self.onmessage=async e=>{if(e.data.type!=='run')return;try{const py=await engine();py.globals.set('student_code',e.data.code);const result=await py.runPythonAsync(`import io,sys,traceback,ast
_buffer=io.StringIO()
_old_out,_old_err=sys.stdout,sys.stderr
try:
    sys.stdout=sys.stderr=_buffer
    try:
        _tree=ast.parse(student_code)
        if _tree.body and isinstance(_tree.body[-1],ast.Expr):
            _last=ast.Expression(_tree.body.pop().value)
            exec(compile(_tree,'<alumno>','exec'),globals())
            _value=eval(compile(_last,'<alumno>','eval'),globals())
            if _value is not None: print(repr(_value))
        else:
            exec(compile(_tree,'<alumno>','exec'),globals())
    except BaseException:
        traceback.print_exc()
finally:
    sys.stdout,sys.stderr=_old_out,_old_err
_buffer.getvalue()`);postMessage({type:'result',output:String(result),error:String(result).includes('Traceback (most recent call last)')})}catch(err){postMessage({type:'error',output:String(err)})}};
