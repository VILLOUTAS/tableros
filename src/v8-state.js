import {internalUser} from './v51-domain.js';
export const v8={trips:[],draft:null,search:'',status:'',error:'',listLoaded:false};
export async function load8(ctx){if(internalUser(ctx.user)){v8.trips=(await ctx.api('/api/v8/trips')).trips;v8.listLoaded=true;}else{v8.trips=[];v8.draft=null;v8.listLoaded=false;}}
