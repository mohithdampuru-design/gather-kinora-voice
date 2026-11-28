export function validateActions(actions) {
  if (!Array.isArray(actions) || actions.length > 10) throw Error('Expected at most 10 actions.');
  return actions.map(a => {
    if (!['task','expense'].includes(a.type)) throw Error('Unknown action type.');
    const title = String(a.title || '').trim();
    if (!title || title.length > 200) throw Error('Each item needs a title of at most 200 characters.');
    const amount = a.type === 'expense' ? Number(a.amount) : null;
    if (a.type === 'expense' && (!Number.isFinite(amount) || amount <= 0 || amount > 10000000)) throw Error('Enter a valid positive expense amount.');
    const date = a.date || null;
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date)) throw Error('Enter a valid date.');
    return {type:a.type,title,amount,date};
  });
}
export const schema = {type:'object',additionalProperties:false,properties:{actions:{type:'array',maxItems:10,items:{type:'object',additionalProperties:false,properties:{type:{type:'string',enum:['task','expense']},title:{type:'string'},amount:{type:['number','null']},date:{type:['string','null']}},required:['type','title','amount','date']}},question:{type:['string','null']}},required:['actions','question']};
