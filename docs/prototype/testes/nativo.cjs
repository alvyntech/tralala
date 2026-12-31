const {resolve}=require('node:path')
const fs=require('node:fs')
if(!process.env.TRALALA)throw Error('Informe TRALALA com a pasta do projeto Expo')
const repo=process.env.TRALALA
const ts=require(resolve(repo,'node_modules/typescript'))
const files=['integracao/Ilustracao.tsx','integracao/escolha.ts','integracao/teo.tsx','integracao/lia.tsx','integracao/dani.tsx'].map(f=>resolve(f))
files.push(resolve(repo,'nativewind-env.d.ts'))
const config={
 noEmit:true,strict:true,noUncheckedIndexedAccess:true,noImplicitOverride:true,noFallthroughCasesInSwitch:true,skipLibCheck:true,jsx:ts.JsxEmit.ReactJSX,allowSyntheticDefaultImports:true,
 moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,
 baseUrl:repo,paths:{'@/*':['src/*'],'@ui/*':['components/ui/*'],'react':['node_modules/@types/react'],'react/*':['node_modules/@types/react/*'],'*':['node_modules/*']},
 typeRoots:[resolve(repo,'node_modules/@types')],types:['react']
}
const host=ts.createCompilerHost(config)
const old=host.resolveModuleNames
host.resolveModuleNames=(names,from)=>names.map(n=>{
 const base=from===files[0]?resolve(repo,'src/features/ilustracoes/Ilustracao.tsx'):from
 if(n==='./redesign/escolha')return {resolvedFileName:files[1],extension:ts.Extension.Ts}
 return ts.resolveModuleName(n,base,config,host).resolvedModule
})
const prog=ts.createProgram(files,config,host)
const all=ts.getPreEmitDiagnostics(prog)
if(all.length){
 console.log(ts.formatDiagnostics(all.slice(0,8),host))
 process.exitCode=1
}else console.log('OK • cinco fontes da integração e dependências, sem emissão de arquivos')
