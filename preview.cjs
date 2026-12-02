const http = require('node:http');
const {readFile} = require('node:fs/promises');
const {resolve, relative, extname, isAbsolute} = require('node:path');

const root = __dirname;
const port = Number(process.argv[2] || 4173);
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.png':'image/png',
  '.csv':'text/csv; charset=utf-8', '.pdf':'application/pdf',
  '.md':'text/markdown; charset=utf-8', '.txt':'text/plain; charset=utf-8',
  '.webp':'image/webp', '.jpg':'image/jpeg', '.jpeg':'image/jpeg'
};

http.createServer(async (request,response) => {
  if (!['GET','HEAD'].includes(request.method)) return response.writeHead(405).end();
  try {
    const pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    const resolved = resolve(root,'.'+(pathname.endsWith('/') ? pathname+'index.html' : pathname));
    const name = relative(root,resolved);
    const type = types[extname(name).toLowerCase()];
    if (!type || isAbsolute(name) || name.split(/[\\/]/).some(part => part.startsWith('.'))) {
      return response.writeHead(404).end();
    }
    const body = await readFile(resolved);
    response.writeHead(200,{'Content-Type':type,'Content-Length':body.length,'Cache-Control':'no-store'});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port,'127.0.0.1',() => console.log('http://127.0.0.1:'+port+'/'));
