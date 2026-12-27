// chrome.mjs — un Chrome (CHROME, o google-chrome) por su tubería: sin puerto y sin dependencias
import fs from'node:fs';import os from'node:os';import path from'node:path';import{spawn}from'node:child_process';
export const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'panel-')),chrome=spawn(process.env.CHROME||'google-chrome',['--headless','--remote-debugging-pipe','--no-first-run','--no-sandbox','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+perfil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe'],env:{...process.env,DBUS_SESSION_BUS_ADDRESS:'disabled:'}});
export const cerrado=new Promise(r=>chrome.once('close',r)),oyen=new Set;const espera=new Map;let id=0,resto='';
chrome.once('error',e=>{console.error('No se pudo abrir Chrome: '+e.message);process.exit(1)});cerrado.then(()=>{for(const q of espera.values())q.mal(Error('Chrome se cerró'))});
chrome.stdio[4].setEncoding('utf8').on('data',d=>{const l=(resto+d).split('\0');resto=l.pop();for(const x of l){const m=JSON.parse(x),q=espera.get(m.id);if(q){espera.delete(m.id);m.error?q.mal(Error(m.error.message)):q.bien(m.result)}else for(const f of oyen)f(m)}});
export const manda=(method,params={},sessionId)=>new Promise((bien,mal)=>{espera.set(++id,{bien,mal});chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')});
