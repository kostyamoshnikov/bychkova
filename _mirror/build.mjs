import {build} from 'rolldown'
for(const [input,name] of [['sync.ts','edition'],['home.tsx','portfolio'],['archive.ts','archive']]){
 await build({input,external:['./edition.js'],platform:'browser',transform:{jsx:{runtime:'automatic'},define:{'process.env.NODE_ENV':'"production"'}},output:{file:'../'+name+'.js',format:'es',minify:true}})
}
