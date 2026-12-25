import {bindings,defineConfig} from 'cf/config'
import * as entrypoint from './functions/worker.js' with { type:'cf-worker' }
export default defineConfig(()=>({worker:{
 name:'petmusclearms-api',compatibilityDate:'2026-10-01',entrypoint,
 env:{DB:bindings.d1({id:'05fcc075-478e-4522-a91d-ff4447df6d8d'}),
 OPENAI_API_KEY:bindings.secret(),BUDGET_MICRO_USD:bindings.text('9800000'),
 LIMIT:bindings.rateLimit({namespace:'318596',simple:{limit:6,period:60}})}
}}))
