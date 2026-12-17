'use strict';
const fs=require('node:fs');
function checkCarousel(files){
 const images=files.filter(name=>/\.png$/i.test(name));
 if(images.length<5||images.length>9)throw Error('图文含封面须有 5–9 张 PNG');
 const numbers=images.map(name=>Number(name.match(/^([0-9]+)/)?.[1])).sort((a,b)=>a-b);
 if(numbers.some((n,i)=>n!==i+1))throw Error('图片须从 01 连续编号，不得重复或漏页');
 return images.length;
}
module.exports={checkCarousel};
if(require.main===module){
 try{
  const names=fs.readdirSync(process.argv[2],{withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name);
  console.log(checkCarousel(names)+' 张，数量和编号通过，请另行逐页审图');
 }catch(error){console.error(error.message);process.exitCode=1;}
}
