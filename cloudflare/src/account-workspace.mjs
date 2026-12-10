// Account sync contains preferences and favorites only; never document data or history.
export const LANGUAGES=Object.freeze(['ar','en','fr','es']);
export const THEMES=Object.freeze(['system','light','dark']);
const slug=s=>typeof s==='string'&&s.length<=64&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function validateWorkspace(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 if(Object.keys(value).sort().join(',')!=='favorites,language,theme')return null;
 if(!Array.isArray(value.favorites)||value.favorites.length>12||!value.favorites.every(slug)||new Set(value.favorites).size!==value.favorites.length)return null;
 if(!LANGUAGES.includes(value.language)||!THEMES.includes(value.theme))return null;
 return {favorites:[...value.favorites],language:value.language,theme:value.theme};
}
export function validRevision(v){return Number.isSafeInteger(v)&&v>=0&&v<Number.MAX_SAFE_INTEGER;}
export const emptyWorkspace=()=>({favorites:[],language:'en',theme:'system'});
