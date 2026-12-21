// Element i + 4j represents r^i f^j. The right Cayley graph follows words left to right.
const Algebra = (() => {
  const elements = Array.from({length: 8}, (_, i) => i);
  const mul = (a, b) => ((a + (a & 4 ? -b : b)) & 3) | ((a ^ b) & 4);
  const inverse = a => a & 4 ? a : (-a & 3);
  // Number corners clockwise from the upper left. Undo the left/right
  // flip first, then undo the rotation to find each corner's original tile.
  const square = a => [0,1,2,3].map(i => 1 + (((a & 4 ? 1-i : i) + a) & 3));
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const contains = (a, b) => b.every(x => a.includes(x));
  const conjugate = (g, x) => mul(mul(g, x), inverse(g));
  function closure(generators) {
    const found = new Set([0]);
    for (const a of found) for (const b of generators) found.add(mul(a, b));
    return elements.filter(a => found.has(a));
  }
  const order = a => closure([a]).length;
  function cosets(H, side = 'left') {
    const sets = [];
    for (const g of elements) {
      if (sets.some(s => s.includes(g))) continue;
      sets.push(H.map(h => side === 'left' ? mul(g, h) : mul(h, g)));
    }
    return sets;
  }
  // The book's generator choices and horizontal positions within each order.
  const subgroups = [
    ['G', [1,4], 'D_4', 0],
    ['sides', [2,4], 'V_4', -1], ['rot', [1], 'C_4', 0], ['corners', [2,5], 'V_4', 1],
    ['f', [4], 'C_2', -2], ['r2f', [6], 'C_2', -1], ['center', [2], 'C_2', 0],
    ['r3f', [7], 'C_2', 1], ['rf', [5], 'C_2', 2], ['e', [], 'C_1', 0]
  ].map(([id, gens, type, col]) => ({id, gens, type, col, members: closure(gens)}));
  const byId = Object.fromEntries(subgroups.map(h => [h.id, h]));
  const find = set => subgroups.find(h => same(h.members, set));
  const generated = gens => find(closure(gens));
  for (const h of subgroups) {
    const conjugates = elements.map(g => find(h.members.map(x => conjugate(g,x))));
    h.conjugates = [...new Set(conjugates.map(k => k.id))];
    h.normalizer = find(elements.filter(g => conjugates[g] === h)).id;
    h.normal = h.normalizer === 'G';
    h.index = 8 / h.members.length;
    h.over = subgroups.filter(k => k.members.length === 2 * h.members.length &&
      contains(k.members, h.members)).map(k => k.id);
  }
  function partition(h, side) {
    const sets = cosets(h.members,side);
    return {sets, of:elements.map(x => sets.findIndex(c => c.includes(x)))};
  }
  // Right multiplication descends to the *right* cosets for every H.
  function action(h) {
    const {sets,of}=partition(h,'right');
    const permutations=elements.map(g=>sets.map(c=>of[mul(c[0],g)]));
    return {sets,of,permutations};
  }
  function orbitCount(h,gens) {
    const {sets,permutations}=action(h), seen=new Set();
    let count=0;
    for(let i=0;i<sets.length;i++){
      if(seen.has(i))continue;
      count++;
      for(const g of closure(gens))seen.add(permutations[g][i]);
    }
    return count;
  }
  const elementClasses=[];
  for(const x of elements) {
    if(elementClasses.some(c=>c.includes(x)))continue;
    elementClasses.push([...new Set(elements.map(g=>conjugate(g,x)))].sort());
  }
  // In both shoeboxes an element occupies the same cell. Order the
  // common cosets first. In the other two columns, group by rows on the right.
  function shoeboxes(h) {
    const left=partition(h,'left'),right=partition(h,'right');
    const common=c=>byId[h.normalizer].members.includes(c[0]);
    const cols=left.sets.filter(common).concat(left.sets.filter(c=>!common(c)));
    let grid;
    if(h.members.length===2) {
      const bottom=cols.map(c=>c[0]),top=cols.map(c=>c[1]);
      if(!h.normal) [bottom[3],top[3]]=[top[3],bottom[3]];
      grid=[top,bottom];
    } else if(h.members.length===4) grid=[cols[1],cols[0]];
    else grid=[elements.slice(4),elements.slice(0,4)];
    return {grid,left,right};
  }
  function quotient(h) {
    if (!h.normal) return null;
    const {sets, of} = partition(h);
    const table = sets.map(a => sets.map(b => of[mul(a[0],b[0])]));
    return {sets, of, table, type:({1:'C_1',2:'C_2',4:'V_4',8:'D_4'})[h.index]};
  }
  function obstruction(h, generators) {
    if (h.normal) return null;
    const {of} = partition(h);
    const g = [...generators, ...elements].find(x => h.members.some(y => of[mul(y,x)] !== of[x]));
    const y = h.members.find(y => of[mul(y,g)] !== of[g]);
    return {g, y, end:mul(y,g)};
  }
  const center = find(elements.filter(x => elements.every(y => mul(x,y) === mul(y,x))));
  const centralizers = elements.map(x => find(elements.filter(y => mul(x,y) === mul(y,x))));
  // An automorphism sends r to either generator of the rotation subgroup
  // and f to one of the four reflections. Store images in element order.
  const automorphisms = [1,3].flatMap(r => [4,5,6,7].map(f => {
    const images=elements.map(x=>mul((r*(x%4))%4,x>=4?f:0));
    const inner=elements.some(g=>elements.every(x=>conjugate(g,x)===images[x]));
    return {images,inner};
  }));
  const derived = generated(elements.flatMap(x => elements.map(y => mul(conjugate(x,y),inverse(y)))));
  const complements = subgroups.filter(n => n.normal && n.index > 1 && n.index < 8)
    .flatMap(n => subgroups.filter(k => k.members.length === n.index &&
      k.members.every(x => !x || !n.members.includes(x))).map(k => [n,k]));
  const productClasses=[];
  const conjugateSub=(g,h)=>find(h.members.map(x=>conjugate(g,x)));
  for(const [n,k] of complements) {
    if(productClasses.some(pairs=>pairs.some(([a,b])=>a===n && b===k)))continue;
    const orbit=[];
    for (const g of elements) {
      const a=conjugateSub(g,n), b=conjugateSub(g,k);
      if(!orbit.some(([u,v])=>a===u && b===v))orbit.push([a,b]);
    }
    productClasses.push(orbit);
  }
  return {elements,mul,inverse,square,same,contains,conjugate,closure,order,cosets,subgroups,byId,
    find,generated,partition,action,orbitCount,elementClasses,shoeboxes,quotient,obstruction,center,centralizers,
    automorphisms,derived,complements,productClasses};
})();
if (typeof module !== 'undefined') module.exports = Algebra;
