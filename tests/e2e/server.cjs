const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');

const root = path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

http.createServer(async (request, response) => {
    try {
        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const file = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
        const relative = path.relative(root, file);
        const extension = path.extname(file);
        if (relative.startsWith('..') || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith('.')) || !mime[extension]) {
            response.writeHead(403).end();
            return;
        }
        const contents = await readFile(file);
        response.writeHead(200, { 'Content-Type': mime[extension] + '; charset=utf-8', 'Cache-Control': 'no-store' });
        response.end(contents);
    } catch {
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(await readFile(path.join(root, '404.html')));
    }
}).listen(4173, '127.0.0.1', () => console.log('E2E server ready on http://127.0.0.1:4173'));
