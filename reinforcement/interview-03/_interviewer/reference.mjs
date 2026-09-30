const normalized=items=>[...new Set(items.map(s=>s.trim().toLowerCase()).filter(Boolean))];
export function rankCandidates(required,candidates) {
  const needed=normalized(required);
  return candidates.map(candidate=>{
    const skills=new Set(normalized(candidate.skills));
    const matched=needed.filter(s=>skills.has(s));
    return {id:candidate.id,score:matched.length,matched,missing:needed.filter(s=>!skills.has(s))};
  }).sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
}
