// Local comparison only. No catalogue audit or remote requests until explicitly enabled.
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { html, rows } = require("./local.cjs");
const preview = require("../ymove-preview.cjs");
const port = Number(process.env.PORT || 8095);
const files = new Set(rows.flatMap(r=>r.frames.map(f=>f.slice(2))));
const font = "/node_modules/@expo-google-fonts/archivo/600SemiBold/Archivo_600SemiBold.ttf";
const serve = preview((req,res)=>{
  if(req.url==="/"){
    res.setHeader("Content-Type","text/html; charset=utf-8");
    return res.end(html);
  }
  if(!files.has(req.url) && req.url!==font)return res.writeHead(404).end();
  res.setHeader("Content-Type",req.url===font?"font/ttf":"image/webp");
  res.end(fs.readFileSync(path.join(__dirname,"../..",req.url)));
});
http.createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  if(req.headers.host!==`127.0.0.1:${port}` || req.headers["sec-fetch-site"]==="cross-site" || req.method!=="GET")return res.writeHead(403).end();
  try{await serve(req,res)}catch{res.writeHead(503).end()}
}).listen(port,"127.0.0.1",()=>console.log(`http://127.0.0.1:${port}`));
