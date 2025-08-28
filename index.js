import http from 'http';
import fs from 'fs';
import url from 'url';
import path from 'path';

// خواندن JSON محصولات
const data = fs.readFileSync('./data/products.json', 'utf-8');
const page = fs.readFileSync('./data/page.json', 'utf-8');

const server = http.createServer((req, res) => {

    // فعال کردن CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    const parsedUrl = url.parse(req.url, true);
    const queryId = parsedUrl.query.id ? parseInt(parsedUrl.query.id) : null;

    // سرو کردن فولدر images
    if(parsedUrl.pathname.startsWith('/images/')) {
        const filePath = path.join('./images', parsedUrl.pathname.replace('/images/', ''));
        fs.readFile(filePath, (err, fileData) => {
            if(err){
                res.writeHead(404, {'Content-Type':'text/plain'});
                res.end('Image not found');
            } else {
                const ext = path.extname(filePath).toLowerCase();
                let contentType = 'image/jpeg';
                if(ext === '.png') contentType = 'image/png';
                else if(ext === '.gif') contentType = 'image/gif';
                else if(ext === '.webp') contentType = 'image/webp';
                res.writeHead(200, {'Content-Type': contentType});
                res.end(fileData);
            }
        });
        return;
    }

    // مسیر /products
    if(parsedUrl.pathname === '/products') {
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(data);

    // مسیر /page?id=ID
    } else if(parsedUrl.pathname === '/page') {
        res.writeHead(200, {'Content-Type':'application/json'});
        if(queryId){
            const details = JSON.parse(page).find(p => p.id === queryId);
            if(details){
                res.end(JSON.stringify(details));
            } else {
                res.writeHead(404, {'Content-Type':'application/json'});
                res.end(JSON.stringify({error:"Product not found"}));
            }
        } else {
            res.writeHead(400, {'Content-Type':'application/json'});
            res.end(JSON.stringify({error:"ID not specified"}));
        }

    } else {
        res.writeHead(404, {'Content-Type':'text/plain'});
        res.end('Not Found');
    }

});

server.listen(8000, '127.0.0.1', () => {
    console.log('Server started on port 8000');
});
