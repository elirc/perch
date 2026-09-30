export function readRetry({method,status,attempt,retryAfterMs=0}) {
  if(!['GET','HEAD'].includes(method)||![0,429,502,503,504].includes(status)||attempt>=2) return {retry:false,delayMs:0};
  return {retry:true,delayMs:Math.min(30000,Math.max(250*2**attempt,retryAfterMs))};
}
