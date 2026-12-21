// Render math with the same two local fonts in HTML and native SVG.
const Diagrams = (() => {
  const A = Algebra, {elements, byId, mul} = A;
  const exp = i => ['', 'r', 'r^2', 'r^3'][i];
  // Chapter 2 uses adjacent axes s=f and t=fr, so st=r.
  const stWords = ['1','st','stst','ts','s','sts','tst','t'];
  function word(x, notation) {
    if (notation==='st') return stWords[x];
    if (x === 0) return '1';
    if (x < 4) return exp(x);
    return notation === 'fr' ? 'f'+exp(-x & 3) : exp(x-4)+'f';
  }
  function name(h,s) {
    if(h.id==='G')return 'D_4';
    const gens=s.notation==='st'?({sides:[4,6],corners:[7,5]})[h.id]||h.gens:h.gens;
    return '⟨'+(gens.map(x => word(x,s.notation)).join(', ') || '1')+'⟩';
  }
  const set = (xs,s) => '{'+xs.map(x => word(x,s.notation)).join(', ')+'}';
  function typeset(str, svg=false) {
    return str.replace(/([_^])([a-zA-Z0-9])|([A-Za-z])/g, (_, pos, script, letter) => {
      const italic = /[A-Za-z]/.test(letter || script);
      if (!svg) {
        const tag = pos === '_' ? 'sub' : 'sup';
        const body = italic ? '<i>'+(letter || script)+'</i>' : script;
        return pos ? `<${tag}>${body}</${tag}>` : body;
      }
      const y = pos === '_' ? 0.22 : -0.56;
      const font = italic ? ' class="mi"' : '';
      return pos ? `<tspan${font} font-size="71%" dy="${y}em">${script}</tspan><tspan dy="${-y*.71}em">​</tspan>` :
        `<tspan${font}>${letter}</tspan>`;
    });
  }
  const math = str => `<span class="math">${typeset(str)}</span>`;
  const plain = str => str.replace(/_([1248])/g,(_,x)=>'₀₁₂₃₄₅₆₇₈₉'[x]).replace(/\^([234])/g,(_,x)=>({2:'²',3:'³',4:'⁴'})[x]);
  const label = (x,y,str,size=23) => `<text x="${x}" y="${y+size*.28}" text-anchor="middle" class="math" font-size="${size}">${typeset(str,true)}</text>`;
  const colors = ['#888','#ed292b','#b74283','#9542be','#204be1','#ec8611','#008e99','#3cac13'];
  const fills = ['#bde8d8','#ffd3b1','#c6dbff','#e2cef8','#fff1ab','#ffcada','#b8e5ef','#e0e2be'];
  const symColors = ['#acb1b5','#ff9696','#e4b7ff','#ff9696','#99bfff','#bbd7b6','#99bfff','#bbd7b6'];
  const actions = ['Identity','90° counterclockwise rotation','180° rotation','90° clockwise rotation',
    'Vertical axis','Rising diagonal','Horizontal axis','Falling diagonal'];
  // Generator colors follow the element even if its word or position changes.
  const palette = () => colors;
  const polar = (i,n,r) => [270+r*Math.cos(i*2*Math.PI/n),196-r*Math.sin(i*2*Math.PI/n)];
  function layout(s) {
    const twoFlips = s.gens.length === 2 && s.gens.every(x => x >= 4) && (s.gens[0]+s.gens[1])%2;
    const rings = s.layout === 'rings' || (s.layout === 'auto' && !twoFlips);
    if (rings) return {rings, pts:elements.map(x => polar(x%4,4,x<4 ? 159 : 79.5))};
    const pts = [];
    let v = 0;
    const step = twoFlips ? s.gens : [4,5];
    for (let i=0; i<8; i++) {
      pts[v] = polar(i,8,166);
      v = mul(v,step[i%2]);
    }
    return {rings, pts};
  }
  const frame = (body, description, cls='') => `<svg class="figure ${cls}" viewBox="${cls==='lattice'?'0 0 540 392':'65 0 410 392'}" role="group" aria-label="${description}">${body}</svg>`;
  const path = (d,color,width=3.1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // Quadratic curves, trimmed at the target circle. Draw the tip in the tangent direction.
  function edge(a,b,color,bend=0,arrow=false,radius=24) {
    const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    const c=[(a[0]+b[0])/2-dy*bend/len,(a[1]+b[1])/2+dx*bend/len];
    if (!arrow) return path(`M${a} Q${c} ${b}`,color);
    const at = t => a.map((v,i) => (1-t)**2*v+2*t*(1-t)*c[i]+t*t*b[i]);
    let lo = 0, hi = 1;
    for (let i=0;i<15;i++) {
      const t=(lo+hi)/2, p=at(t);
      if (Math.hypot(b[0]-p[0],b[1]-p[1]) > radius+1.5) lo=t;
      else hi=t;
    }
    const tip=at(lo), q=a.map((v,i) => v+lo*(c[i]-v));
    const angle=Math.atan2(tip[1]-q[1],tip[0]-q[0])*180/Math.PI;
    const scale=Math.min(1,(len-2*radius)/45);
    return path(`M${a} Q${q} ${tip}`,color)+
      `<path transform="translate(${tip}) rotate(${angle}) scale(${scale})" fill="${color}" d="M1 0 -15 -5.7 -11 0 -15 5.7Z"/>`;
  }
  function arc(a,b,color,radius=23) {
    const R=Math.hypot(a[0]-270,a[1]-196);
    const angle=p=>Math.atan2(p[1]-196,p[0]-270);
    const sign=Math.sign(Math.sin(angle(b)-angle(a)));
    const t=angle(b)-sign*2*Math.asin((radius+2)/(2*R));
    const tip=[270+R*Math.cos(t),196+R*Math.sin(t)];
    return path(`M${a} A${R} ${R} 0 0 ${+(sign>0)} ${tip}`,color)+
      `<path fill="${color}" transform="translate(${tip}) rotate(${t*180/Math.PI+sign*(90-320/R)})" d="M1 0 -16 -5.7 -12 0 -16 5.7Z"/>`;
  }
  function appearance(s,h) {
    const chosen = h?.members;
    const colors = [], focus = [], dim = [], secondary = [];
    let sets;
    if (h && ['left','right','quotient'].includes(s.mode)) {
      sets = A.cosets(chosen, s.mode === 'right' || s.mode==='quotient' ? 'right' : 'left');
      sets.forEach((coset,i) => coset.forEach(v => colors[v]=fills[i]));
    } else if (h && ['normalizer','compare'].includes(s.mode)) {
      elements.forEach(v => colors[v]=byId[h.normalizer].members.includes(v)?'#bfbfff':'#ffbfbf');
    } else if (h && s.mode==='conjugates') {
      h.conjugates.forEach((id,i)=>byId[id].members.forEach(v=>colors[v] = colors[v]?'#fff1ab':fills[i]));
    } else if (s.mode==='product' && h) {
      h.members.forEach(v=>colors[v]=fills[0]);
      byId[s.complement].members.forEach(v=>colors[v]=v ? fills[1] : '#ffef99');
    } else if (h && s.mode==='failure') {
      const {g,y,end}=A.obstruction(h,s.gens);
      [0,y].forEach(v=>colors[v]=fills[0]);
      colors[g]=fills[1]; colors[end]=fills[2];
    } else if (h) {
      chosen.forEach(v=>colors[v]=fills[0]);
      elements.filter(v=>!chosen.includes(v)).forEach(v=>dim[v]=true);
    }
    if(h) chosen.forEach(v=>focus[v]=true);
    if(s.mode==='conjugates' && h) h.conjugates.forEach(id => secondary.push(id));
    if(s.mode==='product') secondary.push(s.complement);
    if(s.mode==='normalizer' && h) secondary.push(h.normalizer);
    return {colors, focus, dim, sets, secondary};
  }
  function square(x,highlight) {
    const fill=['','#ff8989','#fffca7','#99bfff','#9befa4'];
    const coords=[[-19,-19],[0,-19],[0,0],[-19,0]];
    return `<rect class="halo" x="-27" y="-27" width="54" height="54" rx="6"/>
      <rect class="disc" x="-23" y="-23" width="46" height="46" rx="4" fill="${highlight||'white'}"/>
      <g class="tiles">${A.square(x).map((n,i)=>{
        const [a,b]=coords[i];
        return `<rect x="${a}" y="${b}" width="19" height="19" fill="${highlight || fill[n]}"/>
          <text x="${a+9.5}" y="${b+14}" text-anchor="middle" font-size="13" font-weight="600">${n}</text>`;
      }).join('')}</g>`;
  }
  function vertex(x,p,s,look,cycle=false) {
    const w=word(x,s.notation);
    const active=look.focus[x], byClass=s.colorClasses && s.mode==='elements';
    const bg=byClass ? symColors[x] : look.colors[x] || (cycle && s.cycleColor?symColors[x]:'#dfe1e3');
    return `<g transform="translate(${p})" data-v="${x}" tabindex="0" role="button" class="vertex ${look.dim[x]?'dim':''} ${active?'active':''}"
      aria-label="${plain(w)}, ${actions[x]}. Centralizer ${plain(name(A.centralizers[x],s))}. Select its cyclic subgroup.">
      ${s.squares?square(x,byClass?bg:s.mode==='elements'?null:look.colors[x]):`<circle class="halo" r="29"/><circle r="23" class="disc" fill="${bg}"/>
      ${s.bare?'':label(0,0,w,w.length>3?20.5:23)}`}
    </g>`;
  }
  function cayley(s,h) {
    const {pts,rings}=layout(s), look=appearance(s,h), cs=palette(s.gens);
    const failure = h && s.mode==='failure' ? A.obstruction(h,s.gens) : null;
    const gens = failure ? [...new Set([...s.gens, failure.g])] : s.gens;
    let lines='';
    for (const g of gens) for (const x of elements) {
      const y=mul(x,g), arrow=A.order(g)>2;
      if (!arrow && x>y) continue;
      const a=pts[x], b=pts[y], reverse=gens.includes(A.inverse(g)) && arrow;
      const bend = rings ? g===2 && x<4 ? 248 : g===6 ? 108 :
        arrow ? (x<4 ? 42 : -26) : 0 : reverse ? 34 : 0;
      const onEdge = failure && failure.g===g && ([0,failure.y].includes(x)||(!arrow&&[0,failure.y].includes(y)));
      const faded = failure ? !onEdge : look.dim[x] || look.dim[y];
      const line = rings && arrow && !reverse ? arc(a,b,cs[g]) : edge(a,b,cs[g],bend,arrow);
      lines += `<g data-from="${x}" data-to="${y}" data-gen="${g}" class="link ${faded?'dim':''}">${line}</g>`;
    }
    return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of D₄');
  }
  function cycle(s,h) {
    const pts=[[270,142],[163,249],[270,356],[377,249],[101,36],[326,36],[214,36],[439,36]];
    const look=appearance(s,h);
    if(s.mode==='elements' && s.cycleColor)look.colors=[];
    const circles=`<circle cx="270" cy="249" r="107" stroke="#202326" stroke-width="2.2" fill="none"/>`;
    return frame(circles+elements.slice(4).map(x=>path(`M${pts[0]} L${pts[x]}`,'#202326',2.2)).join('')+
      elements.map(x=>vertex(x,pts[x],s,look,true)).join(''),'Cycle graph of D₄');
  }

  // Reflection axes of the square. In the book, group actions are read
  // left to right, so rf fixes the rising diagonal and fr the falling one.
  function axes(s,h) {
    const look=appearance(s,h);
    const lines=[
      [4,270,54,270,361,270,26],
      [6,126,196,414,196,446,196],
      [5,139,327,401,65,425,43],
      [7,139,65,401,327,114,43]
    ];
    function choice(x,body,a,b,color){
      const w=word(x,s.notation);
      const pad=x===1?18:27;
      return `<g role="button" tabindex="0" class="axis-choice ${look.focus[x]?'active':''} ${look.dim[x]?'dim':''}"
        data-v="${x}" style="--axis-color:${color}" aria-label="${plain(w)}, ${actions[x]}. Select its cyclic subgroup.">
        ${body}<rect x="${a-pad}" y="${b-17}" width="${2*pad}" height="34" rx="13" fill="${look.colors[x]||'white'}"/>
        ${label(a,b,w,26)}</g>`;
    }
    const drawn=lines.map(([x,x1,y1,x2,y2,a,b])=>{
      const d=`M${x1} ${y1}L${x2} ${y2}`;
      return choice(x,`<path d="${d}" stroke="transparent" stroke-width="18"/>
        <path d="${d}" class="axis-mark" stroke-dasharray="8 6"/>`,a,b,x%2?'#329a26':'#204be1');
    });
    const rotation=choice(1,`<path d="M330 196A60 60 0 0 0 270 136" stroke="transparent" stroke-width="20" fill="none"/>
      <path class="axis-mark" d="M330 196A60 60 0 0 0 282 137"/><path fill="currentColor" d="M269 136l17-5-4 7 2 6Z"/>`,
      352,145,colors[1]);
    return frame(`<rect x="164" y="90" width="212" height="212" stroke="#172630" stroke-width="2.6" fill="#fbfcfc"/>
      ${drawn.join('')}${rotation}<circle cx="270" cy="196" r="4" fill="#172630" pointer-events="none"/>`,'Four axes of reflection and a quarter-turn of the square','square-axes');
  }

  function miniature(k,s,multi) {
    const points=[[0,-13],[-22,9],[0,31],[22,9],[-27,-31],[9,-31],[-9,-31],[27,-31]];
    return `<g class="miniature" pointer-events="none">
      <circle cx="0" cy="9" r="22" fill="none"/>
      <path d="M-27 -31 0 -13 27 -31M-9 -31 0 -13 9 -31" fill="none"/>
      ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5.6" fill="${k.members.includes(i)?symColors[i]:'white'}"/>`).join('')}
      ${label(0,9,name(k,s),k.gens.length===2&&k.id!=='G'?(s.notation==='fr'&&k.id==='corners'?9.5:10.5):14)}
      ${multi?label(-35,32,'2',15):''}
    </g>`;
  }
  function lattice(s,h) {
    const diagram=s.diagram, look=appearance(s,h), q=s.mode==='quotient' && h && A.quotient(h);
    const pts={}, radii={}, nodes=[], links=[], rings=[];
    const both=s.index && s.order;
    const key = id=>diagram ? ({r2f:'f',r3f:'rf'})[id] || id : id;
    const active = k => !q || A.contains(k.members,h.members);
    const rows=[8,4,2,1];
    const y = n => 48+rows.indexOf(n)*99;
    for(const k of A.subgroups) {
      if(key(k.id)!==k.id) continue;
      const multi=diagram && k.conjugates.length>1;
      const picked=h && key(h.id)===k.id;
      const id= picked ? h.id : k.id;
      const spacing=both ? (k.members.length===4?99:88) : (s.index||s.order)?96:103;
      const x = 270+(Number(!!s.index)-Number(!!s.order))*22+
        (multi?Math.sign(k.col)*1.55:k.col)*spacing;
      const p = [x,y(k.members.length)];
      let str=(multi?'_2':'')+(s.types ? k.type : name(byId[id],s));
      if (q && active(k) && s.collapsed && h.id!=='e') {
        if (k.id==='G') str=q.type;
        else if (s.types) str='C_'+k.members.length/h.members.length;
        else if (k===h) str='⟨N⟩';
        else str='⟨'+word(k.members.find(x=>!h.members.includes(x)),s.notation)+'N⟩';
      }
      const width = str.includes(',')? 94 : str.includes('⟨') && (str.includes('^') && str.includes('f') || multi || str.includes('N') || str.length>4) ? 79 : 60;
      const special=look.secondary.map(key).includes(k.id);
      const cls=[picked?'picked':'',special?'secondary':'',!active(k)?'dim':'',s.normal && k.normal?'normal':''].join(' ');
      const marked=active(k) && q && !picked;
      const contents = s.mini ?
        `<rect x="-40" y="-42" width="80" height="84" rx="12" class="outline ${marked?'interval':''}"/>${miniature(byId[id],s,multi)}` :
        `${marked?`<ellipse rx="${width/2}" ry="20" class="interval"/>`:''}
        <ellipse rx="${width/2}" ry="20" class="outline"/>
        ${label(0,0,str,str.includes(',')?23:24)}`;
      pts[k.id]=p;
      radii[k.id]=width/2;
      nodes.push(`<g role="button" tabindex="0" data-sub="${id}" class="subnode ${cls}" transform="translate(${p})"
        aria-label="${multi?'Conjugacy class of size 2, ':''}${plain(name(byId[id],s))}, ${plain(k.type)}, order ${k.members.length}" aria-pressed="${!!picked}">
        <rect x="${-width/2}" y="-22" width="${width}" height="44" rx="11" class="target"/>
        ${contents}
      </g>`);
    }
    if(s.subClasses && !diagram) {
      const seen=new Set();
      for (const k of A.subgroups) {
        if(seen.has(k.id))continue;
        const xs=k.conjugates.map(id=>pts[id][0]);
        k.conjugates.forEach(id=>seen.add(id));
        const pad=s.mini?42:Math.max(...k.conjugates.map(id=>radii[id]))+4;
        const ry=s.mini?45:25;
        const wide=Math.max(...xs)-Math.min(...xs)+2*pad;
        rings.push(`<rect data-members="${k.conjugates.join(' ')}" class="class-ring ${active(k)?'':'dim'}"
          x="${Math.min(...xs)-pad}" y="${pts[k.id][1]-ry}" width="${wide}" height="${2*ry}" rx="${s.mini?14:ry}"/>`);
      }
    }
    // Terminate the edges just outside each typeset label.
    const seen=new Set();
    for (const k of A.subgroups) for (const par of k.over) {
      const id=key(k.id), target=key(par);
      if (seen.has(id+'-'+target)) continue;
      seen.add(id+'-'+target);
      const p=pts[id], b=pts[target], diff=b[0]-p[0];
      const trim=(v,other,n) => {
        const d=s.mini ? Math.min((s.normal||h||q||s.subClasses)?43:38,42*99/Math.abs(diff)) :
          Math.min(n, Math.abs(diff)>0 ? 31*99/Math.abs(diff) : n);
        return v.map((z,i)=>z+(other[i]-z)*d/99);
      };
      const gap=s.subClasses && !diagram ? 26 : s.normal||q||h?23:18;
      const from=trim(p,b,gap);
      const to=trim(b,p,gap);
      links.push(`<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}"
        class="cover ${q?(active(k)?'strong':'dim'):''}" data-bottom="${id}" data-top="${target}"/>`);
    }
    const divisor=q && s.collapsed ? h.members.length : 1;
    const scale=(title,x,value)=>`<g class="axis"><text x="${x}" y="19">${title}</text>${rows.filter(n=>n>=divisor).map(n=>
      `<text x="${x}" y="${y(n)+5}">${value(n)}</text>`).join('')}</g>`;
    const axis=(s.index?scale('Index',26,n=>8/n):'')+(s.order?scale('Order',514,n=>n/divisor):'');
    return frame(`<g class="${s.mini?'decorated':''}">`+links.join('')+rings.join('')+nodes.join('')+axis+'</g>',diagram?'Subgroup diagram by conjugacy class':'Subgroup lattice of D₄','lattice');
  }
  function quotientPositions(h) {
    if(!h.normal) return [0,1,2,3].map(i=>polar(i,4,121));
    return h.index===4 ? [[158,91],[382,91],[158,301],[382,301]]:
      h.index===2 ? [[145,196],[395,196]]:[[270,196]];
  }
  function actionGraph(s,h) {
    const pts=quotientPositions(h), {sets,permutations}=A.action(h);
    const lines=[];
    for(const g of s.gens) permutations[g].forEach((j,i)=>{
      const a=pts[i], b=pts[j], color=colors[g];
      const pair=permutations[g][j]===i;
      if(pair && i>j)return;
      let body;
      if(i===j) {
        if(s.hideLoops)return;
        // Each fixed coset gets its own outward loop, as in Chapter 5.
        body=`<g transform="translate(${a}) rotate(${-90*i})">
          ${path('M28 -15 C82 -53 82 53 28 15',color)}
          <path transform="translate(28 15) rotate(215)" fill="${color}" d="M1 0 -14 -5 -10 0 -14 5Z"/></g>`;
      } else if(!pair) {
        body=g===3 && s.gens.includes(1) ? edge(a,b,color,34,true,31) : arc(a,b,color,31);
      } else {
        const duplicate=s.gens.some(k=>k<g && permutations[k][i]===j && permutations[k][j]===i);
        body=edge(a,b,color,duplicate?34:0);
      }
      lines.push(`<g class="action-edge" data-from="${i}" data-to="${j}" data-gen="${g}">${body}</g>`);
    });
    const nodes=sets.map((c,i)=>`<g transform="translate(${pts[i]})" data-coset="${i}" class="quotient-node" role="button" tabindex="0"
      aria-label="Right coset ${plain(set(c,s))}"><circle r="31" fill="${fills[i]}" stroke="#213441" stroke-width="1.6"/>
      ${label(0,0,i?'H'+word(c[0],s.notation):'H',22)}</g>`);
    return frame(lines.join('')+nodes.join(''),'Action graph on the right cosets of '+plain(name(h,s)));
  }
  function collapsed(s,h) {
    if(!h.normal)return actionGraph(s,h);
    const q=A.quotient(h);
    if(h.id==='e') return cayley(s,h);
    const pts=quotientPositions(h);
    const cs=palette(s.gens), edges=new Map();
    // Parallel colors may have the same image. Retain both, but omit identity loops.
    for (const g of s.gens) q.sets.forEach((_,i)=>{
      const j=q.table[i][q.of[g]];
      if (i>=j) return;
      const key=i+','+j;
      if (!edges.has(key)) edges.set(key,[]);
      edges.get(key).push(g);
    });
    let lines='';
    for(const [key,list] of edges) {
      const [i,j]=key.split(',').map(Number);
      list.forEach((g,k)=>{lines+=edge(pts[i],pts[j],cs[g],(k-(list.length-1)/2)*19)});
    }
    return frame(lines+q.sets.map((set,i)=>`<g transform="translate(${pts[i]})" data-coset="${i}" class="quotient-node" role="button" tabindex="0" aria-label="Coset ${plain('{'+set.map(x=>word(x,s.notation)).join(', ')+'}')}">
      <circle r="37" stroke="#213441" stroke-width="1.6" fill="${fills[i]}"/>
      ${label(0,0,i ? word(set[0],s.notation)+'N' : 'N',23)}
      ${label(0,pts[i][1]<196?-62:62,'{'+set.map(x=>word(x,s.notation)).join(', ')+'}',q.sets.length===1?22:18)}
    </g>`).join(''),'Quotient graph, '+plain(q.type));
  }
  // Calculate box spans from element positions, independent of how words are printed.
  function boxes(grid,groups,notation,style,describe) {
    return `<div class="boxes">${groups.map((members,i)=>{
      const cells=members.map(x=>grid.flat().indexOf(x));
      const rows=cells.map(j=>Math.floor(j/4)), cols=cells.map(j=>j%4);
      const row=Math.min(...rows), col=Math.min(...cols);
      const height=Math.max(...rows)-row+1, width=Math.max(...cols)-col+1;
      const coords=`grid-area:${row+1}/${col+1}/span ${height}/span ${width};grid-template-columns:repeat(${width},1fr)`;
      const title=describe(members,i);
      const caption=title && members.length>1?`<span class="box-label ${width>1?'aside':''}">${math(title)}</span>`:'';
      const labels=grid.flat().filter(x=>members.includes(x)).map(x=>math(word(x,notation))).join('');
      return `<button class="box ${style(members)}" style="${coords}" data-box="${members.join(',')}" aria-pressed="false"
        aria-label="${plain((title?title+' = ':'')+set(members,{notation}))}">${caption}${labels}</button>`;
    }).join('')}</div>`;
  }
  function classPartition(s) {
    return boxes([[0,1,4,6],[2,3,5,7]],A.elementClasses,s.notation,
      group=>group.length===1?'central':'noncentral',()=>'');
  }
  function shoebox(h,side,s={}) {
    const plan=A.shoeboxes(h), left=side==='left';
    // Put the representative first on the left and last on the right.
    const notation=s.notation==='st'?'st':(h.id==='rot'?!left:left)?'rf':'fr';
    return boxes(plan.grid,plan[side].sets,notation,
      c=>'coset '+(byId[h.normalizer].members.includes(c[0])?'common':'different'),
      (c,i)=>!i?'H':left?word(c[0],notation)+'H':'H'+word(c[0],notation));
  }
  function table(s,h) {
    const sorted=s.sort && h;
    const part=sorted ? A.partition(h,s.sort) : null;
    const order=sorted?part.sets.flat():elements;
    const look=appearance(s,h);
    const cut=i=>sorted && i % h.members.length===0;
    const head=(x,i,col)=>`<th scope="${col?'col':'row'}" class="${cut(i)?col?'vcut':'hcut':''}" data-${col?'col':'row'}="${x}">
      <button data-v="${x}" title="Select the subgroup generated by ${plain(word(x,s.notation))}">${math(word(x,s.notation))}</button></th>`;
    const body=order.map((x,i)=>`<tr class="${cut(i)?'break':''}">${head(x,i,false)}${order.map((y,j)=>{
      const z=mul(x,y), color=part?fills[part.of[z]]:s.colorClasses && s.mode==='elements'?
        symColors[z]:look.colors[z] || (h?'#fafbfc':symColors[z]);
      return `<td class="${cut(j)?'vcut':''} ${!part&&look.dim[z]?'muted':''}" style="--cell:${color}" data-product="${z}"><button data-cell="${x},${y}"
        aria-label="${plain(word(x,s.notation))} times ${plain(word(y,s.notation))} equals ${plain(word(z,s.notation))}">${math(word(z,s.notation))}</button></td>`;
    }).join('')}</tr>`).join('');
    return `<div class="table-wrap"><table aria-label="Cayley table, row times column"><thead><tr><th>·</th>${order.map((x,i)=>head(x,i,true)).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  return {math,plain,name,word,set,actions,fills,palette,cayley,cycle,axes,collapsed,lattice,table,layout,appearance,quotientPositions,shoebox,classPartition};
})();
if (typeof module !== 'undefined') module.exports = Diagrams;
