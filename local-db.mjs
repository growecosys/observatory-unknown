import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function database(path){const db=new DatabaseSync(path);db.exec('PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS applied(file TEXT PRIMARY KEY)');
 for(const file of readdirSync('drizzle').sort()){if(db.prepare('SELECT 1 FROM applied WHERE file=?').get(file))continue;db.exec('BEGIN');try{db.exec(readFileSync('drizzle/'+file,'utf8'));db.prepare('INSERT INTO applied VALUES(?)').run(file);db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error}}
 return {close:()=>db.close(),prepare(sql){const stmt=db.prepare(sql);function query(args){return {bind:(...values)=>query(values),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}return query([])}}}
