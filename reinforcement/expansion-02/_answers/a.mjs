export function mergeDraft(base,local,incoming) {
  const values={},conflicts=[];
  for(const field of ['name','email','note']) {
    const changed=local[field]!==base[field];
    values[field]=changed?local[field]:incoming[field];
    if(changed && incoming[field]!==base[field] && incoming[field]!==local[field]) conflicts.push(field);
  }
  return {values,conflicts};
}
