export function makeHandler(store:{
  read(id:string):Promise<{data:unknown; etag:string} | null>
  write(id:string, data:unknown, etag?:string | null):Promise<boolean>
}, now?:()=>number):(
  req:{method:string; headers:Record<string,string>; body:unknown},
  res:{statusCode:number; setHeader(key:string,value:string):void; end(body:string):void},
)=>Promise<void>
