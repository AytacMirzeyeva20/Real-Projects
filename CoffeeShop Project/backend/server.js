import http from "http";
import { readFile,writeFile,appendFile } from "node:fs/promises";
const server=http.createServer(async(req,res)=>{
    if(req.url === "/"){
     res.end("Welcome to CoffeeShop!");
    }else if(req.url ==="/products" && req.method ==="POST"){
let body="";
req.on("data",(chunk)=>{
    body+=chunk;  
});
req.on("end",async ()=>{
try{
let product;
try{
    product=JSON.parse(body);
}catch(error){
    res.writeHead(400,{"Content-Type":"application/json"});
    res.end(JSON.stringify({error:"Invalid JSON"}));
    return;
}
    if(product.price === undefined || product.price === "" || isNaN(Number(product.price)) || Number(product.price) <= 0){
        res.writeHead(400,{"Content-Type":"application/json"});
        res.end(JSON.stringify({error:"Price must be a number"}));
        return;
    }
    if (typeof product.name !== "string" || product.name.trim() === "") {
  res.writeHead(400, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Product name is required" }));
  return;
}
    if (typeof product.category !=="string" || product.category.trim() === "") {
  res.writeHead(400, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Product category is required" }));
  return;
}
    const data=await readFile(
        new URL("../db.json",import.meta.url),"utf-8"
    );
const db = JSON.parse(data);
db.products.push(product);
await writeFile( new URL("../db.json",import.meta.url),JSON.stringify(db,null,2),"utf-8");
await appendFile(new URL("./logs.txt", import.meta.url),`New product added:${product.name}\n`)
console.log(product);
res.setHeader("Content-Type", "application/json; charset=utf-8");
res.end(JSON.stringify(product));
}catch(error){
console.log(error.message);
res.writeHead(500, {"Content-Type":"application/json"});
res.end(JSON.stringify({error: "Internal Server Error"}));
}
});
    }else if(req.url === "/products" && req.method === "GET"){
        try{
            const data=await readFile( new URL("../db.json",import.meta.url),"utf-8")
        const db = JSON.parse(data);
res.setHeader("Content-Type","application/json; charset=utf-8");
res.end(JSON.stringify(db.products));
        }catch(error){
            console.log(error.message);
        res.writeHead(500, {"Content-Type": "application/json"});
        res.end(JSON.stringify({error: "Internal Server Error"}));
        }
    }else if(req.url.startsWith("/products/") && req.method === "GET"){
const parts=req.url.split("/");
const id=parts[2];
try{
const data = await readFile(new URL("../db.json", import.meta.url), "utf-8");
const db = JSON.parse(data);
const product=db.products.find((item)=>item.id === id);
console.log(product);
if(!product){
res.statusCode = 404;
    res.end("Product Not Found");
    return;
}
res.setHeader("Content-Type", "application/json; charset=utf-8");
res.end(JSON.stringify(product));
}catch(error){
    console.log(error.message);
    res.writeHead(500, {"Content-Type": "application/json"});
    res.end(JSON.stringify({error: "Internal Server Error"}));
}
    }else if(req.url.startsWith("/products/") && req.method === "PATCH"){
const parts=req.url.split("/");
const id=parts[2];
let body="";
req.on("data",(chunk)=>{
    body+=chunk;
});
req.on("end",async ()=>{
    let updates;
try{
    updates=JSON.parse(body);
}catch(error){
    res.writeHead(400,{"Content-Type" : "application/json"});
    res.end(JSON.stringify({error:"Invalid JSON"}));
    return;
}
try{
 const data = await readFile(new URL("../db.json", import.meta.url), "utf-8");
    const db = JSON.parse(data);
    const productIndex=db.products.findIndex((item)=>item.id === id);
    if(productIndex === -1){
        res.statusCode = 404;
        res.end("Product Not Found");
        return;
    }
    db.products[productIndex]={...db.products[productIndex],...updates};
    await writeFile( new URL("../db.json",import.meta.url),JSON.stringify(db,null,2),"utf-8");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(db.products[productIndex]));
}catch(error){
        console.log(error.message);
    res.writeHead(500, {"Content-Type": "application/json"});
    res.end(JSON.stringify({error: "Internal Server Error"}));
    }
});
    }else if(req.url.startsWith("/products/") && req.method ==="PUT"){
const parts=req.url.split("/");
const id=parts[2];
let body="";
req.on("data",(chunk)=>{
    body += chunk;
})
req.on("end",async()=>{
    let newProduct;
try{
    newProduct=JSON.parse(body);
}catch(error){
    res.writeHead(400, {"Content-Type": "application/json"});
    res.end(JSON.stringify({error: "Invalid JSON"}));
    return;
}
try{
 const data = await readFile(new URL("../db.json", import.meta.url), "utf-8");
 const db = JSON.parse(data);
const productIndex=db.products.findIndex((item)=>item.id === id);

 if(productIndex === -1){
        res.statusCode = 404;
        res.end("Product Not Found");
        return;
    }
db.products[productIndex]=newProduct;
await writeFile(new URL("../db.json",import.meta.url),JSON.stringify(db,null,2),"utf-8");
res.setHeader("Content-Type","application/json ; charset=utf-8");
res.end(JSON.stringify(db.products[productIndex]));
}catch(error){
console.log(error.message);
res.writeHead(500, {"Content-Type": "application/json"});
    res.end(JSON.stringify({error: "Internal Server Error"}));
}
    })
    }
    else{
        res.statusCode=404;
        res.end("404- Page Not Found");
    }
    
})
const PORT=process.env.PORT || 3001;
server.listen(PORT , ()=>{
console.log(`Server is running on port ${PORT}`);
})