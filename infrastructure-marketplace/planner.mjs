export function plan(catalog, target) {
 if(catalog.mode !== 'planning' || catalog.productionHold !== true || catalog.additionalSpendLimit !== 0) throw Error('Unsafe catalog');
 const services = new Map();
 for(const s of catalog.services) {
  if(services.has(s.id) || s.activationAllowed !== false || !Array.isArray(s.dependencies)) throw Error('Invalid service');
  services.set(s.id,s);
 }
 const visiting=new Set(), done=new Set(), order=[];
 function visit(id) {
  if(visiting.has(id)) throw Error('Dependency cycle');
  if(done.has(id)) return;
  const s=services.get(id); if(!s) throw Error('Unknown dependency: '+id);
  visiting.add(id); for(const d of s.dependencies) visit(d);
  visiting.delete(id); done.add(id); order.push({id,action:'verify',executionAllowed:false});
 }
 visit(target);
 return {mode:'dry-run',order,executionAllowed:false,additionalSpend:0};
}
