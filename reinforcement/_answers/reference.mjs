export function initialSearch() { return {requestId:0,query:'',status:'idle',items:[],error:null}; }
export function reduceSearch(state,event) {
  if (event.type === 'start') {
    if (event.requestId <= state.requestId) return state;
    return {requestId:event.requestId,query:event.query,status:'loading',items:[],error:null};
  }
  if (event.requestId !== state.requestId || state.status !== 'loading') return state;
  if (event.type === 'success') return {...state,status:'success',items:[...event.items],error:null};
  if (event.type === 'failure') return {...state,status:'error',items:[],error:event.error};
  return state;
}
