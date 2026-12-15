import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import {renderToStaticMarkup} from 'react-dom/server'
import * as contract from '../lib/studio-contract.ts'
import {storefrontFallbackContent} from '../lib/storefront/content-fallbacks.ts'

let announcement
const component={exports:{}}
const host=tag=>({children,className,href,...props})=>React.createElement(tag,{className,href},children)
runInNewContext(ts.transpileModule(readFileSync(new URL('../app/components/Header.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{exports:component.exports,require(name){
 if(name==='react')return React
 if(name==='react/jsx-runtime')return jsx
 if(name==='@/lib/studio-contract')return contract
 if(name==='@/components/studio-runtime')return {useStudio:()=>({hidden:[],content:{announcement}})}
 if(name==='@/contexts/AuthContext')return {useAuth:()=>({user:null,isAuthenticated:false,logout(){}})}
 if(name==='@/contexts/StoreConfigContext')return {useStoreConfig:()=>({config:{name:'Savage Rise',branding:{}}})}
 if(name==='@/lib/store-config-shared')return {getStoreDisplayName:c=>c.name,isFeatureEnabled:()=>false}
 if(name==='@/lib/storefront/content')return {getStorefrontContent:()=>storefrontFallbackContent}
 if(name==='@/lib/store-navigation/resolve-navigation-href')return {resolveNavigationHref:d=>({href:d.path,isExternal:false})}
 if(name==='next/navigation')return {usePathname:()=>'/'}
 if(name==='next/link')return host('a')
 if(name==='next/image')return host('img')
 if(name.startsWith('@/components/ui/'))return new Proxy({}, {get:(_,k)=>host(k==='Button'?'button':'div')})
 if(name==='lucide-react')return new Proxy({}, {get:()=>()=>null})
 if(name==='@/lib/api')return {api:{}}
 if(name.startsWith('./')||name.startsWith('@/components/store-navigation/'))return ()=>null
 throw Error('Unexpected Header dependency: '+name)
}})
const render=value=>{announcement=value;return renderToStaticMarkup(React.createElement(component.exports.default))}
const bannerClass='store-announcement border-b border-border px-3 text-center text-[10px] font-semibold uppercase tracking-[0.12em]'
test('Savage announcement preserves the exact historical messages and desktop/mobile wrapper',()=>{
 const html=render(undefined)
 assert.ok(html.includes(`<div class="${bannerClass}"><span class="hidden sm:inline">${storefrontFallbackContent.announcement.join(' · ')}</span><span class="sm:hidden">${storefrontFallbackContent.announcement[0]}</span></div>`))
 assert.equal(render(null),html)
})
test('explicit published message keeps custom styling; off and whitespace never revive legacy messages',()=>{
 const html=render({enabled:true,message:' Nouveau message '})
 assert.ok(html.includes(`class="${bannerClass}"`));assert.ok(html.includes('Nouveau message'))
 assert.ok(!html.includes(storefrontFallbackContent.announcement[0]))
 for(const value of [{enabled:false,message:'Ancien message'},{enabled:true,message:'  '}])assert.ok(!render(value).includes('class="store-announcement '))
})
