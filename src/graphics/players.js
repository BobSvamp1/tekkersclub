/* ---------- players: a jointed body with a printed shirt, driven by speed, run phase and the sim's poses ---------- */
const G3K={a:.085};
/* knee bend through the swing: zero when the foot leaves and when it lands (thigh fully forward), peak early in the swing */
const G3sw=ph=>{let q=((ph+Math.PI/2)/Math.PI)%2;if(q<0)q+=2;return q<=1?Math.sin(Math.PI*Math.pow(q,.72))**1.15:.12*Math.sin(Math.PI*(q-1))};const G3B={hip:.93,th:.45,sh:.44,sp:.08,tor:.5,shX:.2,shY:.43,ua:.29,fa:.26};
// The same card always gets the same silhouette. Never consume match RNG.
function g3Build(p){
 const id=p.ref?-1:p.id;
 if(p.build?.id===id)return p.build;
 const card=P[id],seed=hsh(card?.graduate?.seed??id);
 const cu=!p.ref&&card&&card.cust,[width,height,limb]=p.ref?[1,1,1]:cu?[cu.w??1,cu.h??1,cu.m??1]:[
  [.91,1.035,.91],[1.02,.93,1.06],[1,1,1],[1.105,1.02,1.12],[.965,1.095,.99]
 ][seed%5];
 return p.build={id,width,height,limb,face:.95+(seed>>>8)%11*.01,
  boot:(seed>>>13)%8,style:p.ref?0:hairOf({id,look:{...p.lk}})};
}
// Assemble static details once. Colour multipliers work with every skin tone.
/* what each portrait looks like, measured from the card: hair style, skin colour, hair colour (13 characters per portrait) */
const G3LOOK='se0a68dd6b791kdea691aa8d76Cdba289957e5cadca38dc8ad91wdca186816a53adda48cceb18bCe4a992d9c4a1wdda3888c775bwe1a690d6ba97qdea58eac926bbdda48b72563fwd99f86a9936dqdca18accb38fadea78f866d55wdea68edec49ecdca38bb49d6eqe0a890caad84cdca38cb59f72ke2ab93cfac8awe1a890d7ba95adea58d5c473dkdfa78ebca182bdea790ad8d70Ce0a68ed6ba91wdca289937c5bmdaa185e5d7bewdba287b89e78cdfa68e886e57Cd79e82aa9571se0a992ddbe98kdea78fb0967cadea68e4c3a2ecdfa48cecd3aeae3aa95a68a6dwdea4899c8161ce2a58de3c8a0qe3ac93d9be96wdba088b79773adfa68db49777wdca289bc9e78adda38be2d5c1Cdba087bea077bdea48b473527kdfa58dc4ad8badda189a48868adea48bbda282cdea289dec39dwdda58b9b795er9f7661292423f906b5d21201ddad7c651e1a1aba67968221d1fr9a7266332c2ef8d6c62211e1bt90695b211f1ef9672691e1c1cua176653e3638f997163211e1cd9b72622f2c2cc967165201f1dt9e75644e3c30f9a7263201c1cd9b74654d4749fa1796a22201era97b652c2624ta47661221f1db8b6a5e25211ft987060232120ra678642d2929ca176642c2422c906d61c7b89fd836760241e20f936e601a1818r98705f292322c886b62292521raa7c682b2828f9b75671e1c1bd956b57272122faf806a1f1c1bt816661181414r936d5e262122fa77966221f1dcb1826fa7907ad916b5d27221fra377662b2424f9c73661f1c1bf99705e201d1bt986f5d1d1919c9d756726201era376652b2424c9c75681d1c1bt906f6624211fr8e6a5e252121c886a6225221fra577642b2424da579692f2b29cdb9a7e2c2a24bd8997c3b2f2awdc9b7b1f1e1bCcd8f7335302bae1a58b2f2c29we1a184372d26bd69577392b25Cdc9e80282622we1a082231e1acc98a6d6e5c46udb96734e413fwdd9c80544432cdb9c7e2f2926cdb9b813e362bCd99c81272520wdc9b803c342dwd9987f342c2bcde9d7e3a3028Ccd8f71373229adfa184302723wdc9d844e3f32Cdb9a7e2c2922md6987a3a3531be09f863d322cCd597782b2a22ae0a4872b2827wdf9e7c40342dce09e7e322a21Cda9b803a3128Cc98a6c38312cbde9e823c302dwdf9e7f342c27cd79878ead9bewd695772a2622Cde9d7f2f2723cdc9c81392e29Cdb997f493c2fae1a3883e3832qd9987a242220Cda987c44362eCd693742a2824adf9e832d2927wdf9d7e332c26bdd9b804d3c34Cd897782d2925ke2a488322b29Ce0a0876b5a44ae0a184362e29Cd39578221f1fCd0987b2c2a26             bd3988035302f             ud29679464042ccf977ee5c8aaCcc92773a342fbd69a7f363233             ad49c7f2b2a2aLd69d81242322acf967837363bCcf977c34312ewd19677242422wd2997a74675bCca8f712c2a28bcf95798e7569Cc1876640322drc2886c2c2b2dcd4997adcc9aa             ad39a821e1f1fad59c83242120wd9a18738322cbd89e83333233mc78d7439393cCd39c8134312bac88972212122bd1997f222021             kd3977f302d32cd49c832a2a28Lcf9578302e2bcd39a7ad9c7ab             cd89f8431302bbd2987e82645accd9678272723                          kca8f724b4c55Cc58c722d2b27bd4997e473c33             cd0977b483f34ad8a185222220ad69d852a2421wd79c83241f1cwc78e732b231d                                                                                           wd99d801d1c19             md89b82281f1fae0a58f1c1a18mcf977d504036                          mcd93772e2d2amd99f85332721be1a0861d1715wd6987fb19773kdda288232122             Cd39982322e29udea089453e39md69d833c2f2b                                                                              md899822b211e                          Cd49a8634302c             wdb9e851a1515wd7997b523827                          kdda0891c1918ae0a48cd5b490                          md89d87302d2a             cba857226211fmda9e84473d30Cd89c812f2b28kd79980403536Cc78a6f2e2a25ad6987d3c3631Cd298794c3d2eqd196771d1a17Cca8f6e5a4632ad5997b33302eudb9a7fd9a990Cc98d722f2c26             Cd094773c3429ad79a7f2b2623wd69a7e534536ad194762c2925ccb8e6f302d28ada9e83332b26cdb9d7e312c26wd99b7e2c2820bd99a7d523f35Cc4896d3a352awd294794f4135qda9b7f302a28cd296775a4533Ccb8e75766447ad99a7c2a231eCd1967f2b2624ad1967a3b322e             wd4997a30261fkdda089463f3cCd5967a534333wd6997e534132Cca9173393128qda9f84242220ad4957b44382eccc917456453aCd2967a292420bdb9c813e3128Cc78c6e58483aCd59a7e302c25ada9b82251e1cCd69a7f504034ad99a80312b29             cd0967422201cCd094772f2b25wd7997e3b2f26we4ac97ae9472bdca28d856e59cd5967e91825fke1a491bb9987mdba2899d8467bdb9e8a8d7268cd69b81d2b791wdea492aa937awdea38cc9af8dCdfa38a91805fbd69c8288705dcd89d84a6906awe4aa93d6c298cd29a84c6ab8bwdea4907e6e56adfa5929c846ecdca18ee6cea8kd8a289baa581wdca18bb69c7fae2a69175604dCd9a08ac8ac87udfa392d7a094cdaa287aa936fwe2a790958362we0a48b7e6e53cd79f86c1ad88bdea18e776254wdba189c2aa87we0a3909b8561cd39981b29e7bwdd9e8a92805dwe2a892d7c098we0a691c5ac88ada9d886c6356cd1947bc9a686ke2a591b09882kdfa18f9e8773wdfa690d0b68fbe0a6917e6558cdca28acaad8cqdda38cb99d82we0a794bea882qdb9f8b947a61Cd2987d94825eae0a68ed8c2a0adea38a746456adea18dad926fcdfa390ab8f6df997062252322Cd79c7f1c1b1bmdba486262220wdaa28a806648r9d6d5a2f2726cd1977a1f1c1acdda38c95774fcd79b811d1c1bbd99e85453732d906958353230wdca38c3f362bCd1977a232320ad59e7de1cfaeo976f602c2826wd89e86342e23rc0886c302a28ad69b7e242223cdba18ac7ad8dmd49f803e3633f987164252423udda48a514a46Ccc9075212120bd2957e3d2e28md49c8024211fcab7b68e2d8c4we0a48e4e4236cd59b7e2c2826ccd92772a2522             wd59c8556483ad987064221e1fadda287282623md8a085272523b996f61352b2acdea48cb59775wda9f8423221ef9d72641f1e1dwdba28b473e3a             kd99f824a4340oc08669302a27cd2977c232121cdba3872c2a28             cdda38ec3a686kda9f833d3733f9c71641b1a19Lc98f7738302craa765c332b29Cdda0868e6c3ebdaa081c49d89wdca17e1c1a18x966b5587604cbdda388433229md39c7b383432Cce957322231fxdda38ac7937cwe3a47c22211dda6776036332foce93768f7445xcf9978bb896ccaa7e6a262524wdc9f84806a47caf7d5fe2d5b8             xd8a084c39077Cd39b7c30302dx8f6a5a816051Cdea38aa27c48             wdaa1844b3f2fzd59b7c33302boc88e6b776446wd99d7b252422bdfa48aa38879dad7c63292624             Cda9c80ab8d58ad79e7f292626x9f76638f6a59xe0aa92ca9984cd196712a2a25ta77968222320wdfa18b7e6c47xdea58ac8957cudba07c44413dce2a889b69e7d             kdc9f7b333231x936f5f846456Cd39980b18a53Cd3967822221ebe0a28a816b60cd99e7f302e2a             oc88e6e40382eda26f5b594d4ewdba188564133ad39a7c282424Cc58a713c3732             qdea28a423630h946d60342f2cldfa28f8e765frcb8c6b3e322fcd79e83cbad8dLd59a803a322cccf9579cdb48dad69c827c6552d86665c2b292a             ccc997f4a3f3awd49b7c2d2927ta47565262221             udfa38c554845rb983652f2727wd79b82d9bb9bkd09576231f20Ld3977929241ff90685b211d1cadca28d7e6354dbe85663c312dcdba089ceb294Ccd9376332d2ccb37e671b1717ad19577c4baaakdca38a2f2829Ld89e81413731kdea78e2c2626Cd093772b2a27d9f7365625856wd49880886c54cc58c70211e1dcda9f864c3e39qdea38d2e2c2ccd19b7e36312ble2a995dac09fd906457272020we0a48c564635rcd9272352c2bCcc8f73443c33ad99d834e3c33obe82634c3c32rae755c2f2423we6a37e1e1b1cmd39a78363432be6a585453326ccf8f70dacfbcfa97760292524Ce1a1843a3028ad49c7fe0ddd7be0a58daa8e7dda87561302e2d             cad7e6c2a2626Cd6997bdfd7c0ke3a78fd0b0a2Ccc896f232322rdaa187363030me0a8884b423cqe6aa92967c5dae3a888dbc4a1Cd9977a222322t9c756b6b5a46mdaa4833a3431rb67d622e2625             ta274661e1d1bce6a687c1a481we2a081846546ae4a4832e2a28rdb9f80363431add9e8652473fca97661dfcdb3Cdfa3852b2724qe9a78af6eddcb956b5bc8baae             rdc9c82423938oad78642f2a27bd89379342b2awe0a48adccfb7da5705d282625cde9e81282622r976c5e272122wdca181a19c8fbd69a82a08676Cd69474302b26bdfa586231e1ad9a6e609d8d85ke3a68c383334rb1775e3a3131we7a6841e1b19md49e7d373432be1a185423128Cda9a7c3a352fc9e7365312e2eke0a283534541c976e60eaddc9bdea086c1a89dda676633d3836             cac7e6f302c2amdfa788473e3cqe4a890a68a6cae2a785deceb7Cd9987d20211fta9796b1e1d1dce1a283bca086we6a688806a4aae5a7882e2b28oae7966443d38             ae4a68b4d4138             wdb9a7d847252rb17b62352b2acdda083342f2dc9b7062bbbbbcwe6a78c4f3e2fc9d73681e1d1eqd99d7a24201abe3a58f4c3d37wdc9d7e2f2c27h976d5f262524Cdc9c7ed8c0a0md89e7d2c2828cdfa0832e2a25dab7a692f2928we2a5898c7658cc1876e1a1918we2a7861f1c19qe6aa93413939oa67262383430ce3a289876e56be1a5853b2e27ke5ac924c413cfa274681c1919cdb9b7f25211erb07a60312a29cd5a0878e6a3ewd59a7c35332ac9c7261292726mcd95733a3939udea38e8c7261Cc38a6d2d2b27bde9f81423125we2a47d232020da5745c363532             wd1987d564735             ccb97809e7a4bcd09778342e29zd49977171814bd99e87a38e80Lcc927236312at9e74626d583awce977a3c382d             o9d74652e2c25cca9377cab492ad69a79252221mdca2824a423cqe0a48d836b4ffa17261262422Cd59a7e2c2a25adda482d8c29fudb9d804a4241dac7960423734Cd79c88e7d8beccd9579282624wdaa08644392eoc38562564433rb58169393130cd49d89826c50cc38b6734322dt9e7261181614wd9a08ca89074             da376642a2626wd2987c2e2b24od397793c3327Cca90782d2b27ad89e87554232t917061191918wdaa08540362dra16f5c362e2dwdc9c7a252321             bd89e80403224bd49d84a69182d966a5735312e             c9b73642e2b27             qdda58d907a5d             Ccf91752c2b2af946d6022201fcdda384b8a085wd99d8081654aadca081342f2cwcd9e8e94825fkca9a88453a2cmc99d8ebcac8fcc0907d443a29bce9b8879604dCbb9083a7885cwc99a8374644fub78b73b5a283aca9d8d453d2fwcda08ab09e80cca9f8c3f372bscf9f92b09f7cacfa194a68964wc99a887b6a51xcb9c8db78d7fccc9d90d4c2a3sc89b8e937f68cbd947f7c6e55ac29483998669wc496868c7b62ccc9d8ccebc9dwc6998553483ccc79c8dcea875dc19681353433wcd9f93b29d83zca9e907f7059Cc59d8d4a4435ad0a194c3af94lcb9c8c6e6451cc29785ab9678sca9d8e6f6958acd9e90ac9c80wbe8f7b4e4135aca9a8ea89680acfa1944f4335kca9b8bd1a89eCbc907eab9d79bcc9d8f997f72ac89c8d6a605cwc99d92b29c80c887270232422c816d6bdac89cd7c68611f2020b7965621f1f21t816f6ed8c59ec866f6b2f2d2ad856e6a2c2a30b7c6866212022o827070353432r93766c252427x89706a7c655ft87706a181a19b7e6966212022d8f72683e3b3bc7e6b68262724r76645f212021t8e71691a1a1bb8a6d68242223t84716e1f2021x866f6a786460r7a6662201f21b77686c222022';
/* dark skin was measured in the cool light of the portraits and went grey on the pitch: same depth, its own warm hue */
const skWarm=h=>{const c0=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),l0=(c0[0]+c0[1]+c0[2])/3,dk=1-.19*clamp((156-l0)/26,0,1),c=c0.map(v=>v*dk),l=l0*dk,t=.75*clamp((165-l)/45,0,1);return'#'+c.map((v,i)=>Math.round(v+(l*[1.27,.93,.80][i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* a player somebody has put together piece by piece (the career): skin, hair, beard, eyes, the shape of the face, body and boots.
   The number stands for everything that is painted on the head, sid for its shape, so each is only worked out again when it changes */
const CUST0=9000,custOf=id=>P[id]&&P[id].cust;
function custLook(k){const t=[k.sk,k.st,k.hr,k.bd,k.bk,k.ey,k.br,k.bh].join(),id=CUST0+hsh(t2n(t))%8e5,sid=t2n(JSON.stringify(k.s));if(!HDCF.has(id)){const w=(k.bk??50)/50;HDCF.set(id,{s:k.s,e:k.ey,b:.45+(k.br??50)/100*1.15,bd:HDBD[k.bd||0].map(v=>v*w),hr:k.hr,bh:k.bh||null,l:cuMix(k.sk,'#a03c3c',.34)})}return{id,sid,s:k.s,st:k.st,sk:k.sk,hr:k.hr,va:k.va||0}}
const t2n=t=>{let h=7;for(let i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)|0;return h>>>0},cuMix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const custPal=(p,C)=>{const k=!p.ref&&p.slot&&custOf(p.id);if(!k)return C;if(k.bc)C[8]=g3Hex(k.bc);if(k.gl){C[11]=g3Hex(k.gl);C[13]=[1,C[13][1],C[13][2]]}if(k.ls){C[12]=k.ls==='kit'?C[3]:g3Hex(k.ls);C[13]=[C[13][0],1,C[13][2]]}return C};
const g3LookOf=p=>{if(p.look3)return p.look3;const cu=!p.ref&&custOf(p.id);if(cu)return p.look3=custLook(cu);const id=p.ref?[137,97,16][hsh((M.B&&M.B.name||'').length)%3]:!P[p.id]?-1:PORTRAIT_IDS[P[p.id].fid??p.id]??natPortrait(P[p.id]),q=id<0?'':G3LOOK.substr(id*13,13).trim();return p.look3=q?{id,st:q[0],sk:skWarm(q.slice(1,7)),hr:'#'+q.slice(7)}:{id:-1,st:'a',sk:SKIN[p.lk?.s??1],hr:HAIR[p.lk?.h??0]}};
function g3Parts(g){g.P={card:g3Mesh(g.gl,g3Box(.012,.13,.09))};
 /* shirt prints: kit pattern, collar, number on the back, crest on the chest */
 g.shirt=new Map();g.bootC=['#15171c','#f4f4f4','#d8ef2e','#e8304f','#1f9ad0','#f07a12','#15171c','#f4f4f4'];}
/* the club badge painted on a shirt */
function crestCv(x,c,X,Y,w){const U=bdOf(c);if(U){x.drawImage(U.im,X,Y,w,w*1.15);return}const E=emOf(c);if(E)return emCanvas(x,c,E,X,Y,w);const sh=new Path2D(EMB_SH[c.sh]||EMB_SH.shield),c1=c.c1,c2=c.c2;x.save();x.translate(X,Y);x.scale(w/40,w/40);x.fillStyle=c2;x.fill(sh);x.translate(2.300,2.600);x.scale(.885,.885);x.fillStyle=c1;x.fill(sh);x.clip(sh);x.fillStyle=c2;
 const f=(...r)=>x.fillRect(...r);if(c.pat==='halves')f(20,0,22,46);else if(c.pat==='stripes')for(const k of[6.500,14.500,22.500,30.500])f(k,0,4,46);else if(c.pat==='hoops')for(const k of[9,19,29,39])f(0,k,40,5);else if(c.pat==='quarters'){f(20,0,20,23);f(0,23,20,23)}else if(c.pat==='cross'){f(16.500,0,7,46);f(0,17,40,7)}else if(c.pat==='sash')x.fill(new Path2D('M-4 12 6 2 44 40 34 50Z'));else if(c.pat==='chevron')x.fill(new Path2D('M-2 40 20 25 42 40V50L20 35-2 50Z'));
 const sm=(EMB_SYM[c.sym]||EMB_SYM.none)(c1),sy=sm.match(/ d="([^"]+)"/),st=sm.match(/translate\((\S+) (\S+)\) scale\((\S+)\)/),t=(a,y,z)=>{x.font=`800 ${z}px 'Big Shoulders TC','Arial Narrow',sans-serif`;x.textAlign='center';x.lineJoin='round';x.lineWidth=2;x.strokeStyle=c1;x.strokeText(a,20,y);x.fillStyle=c2;x.fillText(a,20,y)};
 if(sy){const q=new Path2D(sy[1]);x.save();if(st){x.translate(+st[1],+st[2]);x.scale(+st[3],+st[3])}x.lineWidth=st?2/+st[3]:2;x.strokeStyle=c1;x.stroke(q);x.fill(q,st?'nonzero':'evenodd');x.restore()}t(c.ab||'',sy?36:29,sy?10:15);x.restore()}
function shDrop(g){const U=g.shU;let o=null;for(const e of U)if(!o||e[1]<o[1])o=e;if(o[1]>=g.frame-120)return;const q=g.shirt.get(o[0]);if(q)g.gl.deleteTexture(q);g.shirt.delete(o[0]);U.delete(o[0])}
/* creases of the shirt, drawn once: they go into the alpha of every print and the shader darkens the cloth by them, sleeves too */
let G3FOLD=null;function g3Fold(){if(G3FOLD)return G3FOLD;const W=512,H=256,c=g3Cv(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),h=new Float32Array(W*H),TP=6.28318/W,r=mulberry(23);
 /* one soft crease from a to b, a little bowed; the front is mirrored with other sizes so nothing repeats */
 const rid=(ax,ay,bx,by,bow,w,k)=>{const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;for(let y=Math.max(0,Math.min(ay,by)-40|0);y<Math.min(H,Math.max(ay,by)+40);y++)for(let q=Math.min(ax,bx)-40|0;q<Math.max(ax,bx)+40;q++){const u=((q-ax)*dx+(y-ay)*dy)/L/L;if(u<0||u>1)continue;const d=(q-ax)*nx+(y-ay)*ny-bow*Math.sin(u*3.1416),e=Math.sin(u*3.1416);h[y*W+((q%W)+W)%W]+=k*e*Math.exp(-d*d/(w*w*(.6+.8*u)))}};
 for(const o of[0,256])for(const s of[-1,1]){const X=v=>o+128+s*v;
  /* from the armpit across the chest, and hanging from the shoulder */for(let i=0;i<5;i++)rid(X(100-3*i),72+i*17,X(48-14*r()),92+i*25+10*r(),s*(6+8*r()),5+2.5*r(),1.1-.14*i);
  for(let i=0;i<3;i++)rid(X(84-15*i),40+6*r(),X(70-24*i),100+26*r(),-s*5*r(),6+2*r(),.55);
  /* bunched above the hem, at the sides most */for(let i=0;i<4;i++){const y=168+i*19+12*r();rid(X(122-14*r()),y,X(74-44*r()),y+22-26*r(),s*(8-16*r()),4+4*r(),.45+.45*r())}
  for(let i=0;i<4;i++)rid(X(92-24*i+6*r()),252,X(86-25*i+8*r()),186-20*r(),4-8*r(),5+3*r(),.75)}
 for(let y=0,i=0;y<H;y++)for(let q=0;q<W;q++,i++)h[i]+=.16*Math.sin(q*TP*9+2.2*Math.sin(y*.031))*Math.sin(y*.052+1.4*Math.sin(q*TP*4))+.10*Math.sin(q*TP*21+y*.06);
 /* lit from above and a little from one side */for(let y=0,i=0;y<H;y++)for(let q=0;q<W;q++,i++){const u=h[(y?y-1:0)*W+q]-h[(y<H-1?y+1:y)*W+q],v=h[y*W+(q+W-1)%W]-h[y*W+(q+1)%W],e=clamp((y-22)/26,0,1);im.data[i*4+3]=255*clamp(.84-(u*.62+v*.42)*e*.95+.030*h[i]*e,.58,1)}
 x.putImageData(im,0,0);return G3FOLD=c}
/* a sponsor in one light colour would vanish on a light shirt: a picture with a clear background is then drawn in ink instead */
function spoIm(b,body){try{if(b.sl===undefined){const c=g3Cv(40,16),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b.im,0,0,40,16);const d=x.getImageData(0,0,40,16).data;let n=0,l=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>90){n++;l+=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255}b.sl=n&&n<520?l/n:-1}
 const L=lum(body);if(b.sl<0||Math.abs(b.sl-L)>.2)return b.im;const w=b.im.naturalWidth||320,h=b.im.naturalHeight||120,c=g3Cv(w,h),x=c.getContext('2d');x.drawImage(b.im,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=L>.55?'#10141f':'#fff';x.fillRect(0,0,w,h);return c}catch(e){return b.im}}
function g3Shirt(g,p,near){const sk=!!g.sk,big=M.hq||near,em=M.hq?M.crest:p.ref?null:p.side?M.B:M.A,key=(p.ref?'ref':p.side+'-'+p.slot+(p.slot===0?'g':'')+'-'+p.id)+(big?'b':'');if(big&&g.shU)g.shU.set(key,g.frame);if(!p.cv&&g.shirt.has(key))return g.shirt.get(key);
 const kit=p.ref?refKit():M.kits[p.side],gk=p.slot===0&&!p.ref,Q=big?4:2,c=g3Cv(256*Q,128*Q),x=c.getContext('2d'),body=gk?kit.gk:kit.body,trim=gk?shd(kit.gk,-.45):kit.trim;x.scale(Q,Q);
 x.fillStyle=body;x.fillRect(0,0,256,128);
 if(!gk&&!p.ref&&kit.pat&&kit.pat!=='plain'){for(const ox of[0,128]){x.save();x.beginPath();x.rect(ox,0,128,128);kitPat(x,kit,ox-2,12,132,0,0,118);x.restore()}}
 /* side seams and a subtle fabric fold shading */
 if(!sk){const sg=x.createLinearGradient(0,0,256,0);[[0,.12],[.12,0],[.38,0],[.5,.12],[.62,0],[.88,0],[1,.12]].forEach(([o,a])=>sg.addColorStop(o,`rgba(0,0,0,${a})`));x.fillStyle=sg;x.fillRect(0,0,256,128)}
 const own2=!gk&&!p.ref&&kit.tx&&BDG.get(kit.tx);if(own2)x.drawImage(own2.im,0,0,256,128);
 // Shoulder piping and side panels follow the existing kit colours.
 if(!own2){
 // Tonal raglan seams and double topstitching, baked once alongside the print.
 if(sk){
  x.save();
  for(const mid of [64,192])for(const side of [-1,1]){
   x.save();x.translate(mid,0);x.scale(side,1);
   x.beginPath();x.moveTo(20,5);x.bezierCurveTo(27,22,44,31,49,58);x.quadraticCurveTo(46,91,49,126);
   x.globalAlpha=.58;x.lineWidth=1.25;x.strokeStyle='rgba(0,0,0,.24)';x.stroke();
   x.lineWidth=.55;x.strokeStyle='rgba(255,255,255,.25)';x.stroke();
   x.setLineDash([.86,.64]);x.lineWidth=.32;x.strokeStyle='rgba(0,0,0,.56)';x.stroke();
   x.restore();
  }
  x.restore();
 }
 x.fillStyle=trim;
 for(const ox of [0,128]){
  x.save();x.globalAlpha=.78;
  for(const dx of [6,118])x.fillRect(ox+dx,sk?52:17,4,sk?76:103);
  x.restore();
  if(!sk){x.fillRect(ox+14,11,30,4);x.fillRect(ox+84,11,30,4)}
 }
 if(!sk){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,118,256,4);x.fillStyle=kit.co==='none'?body:trim;x.fillRect(0,0,256,7);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,12,256,2)}
 if((kit.co==='v'||kit.co==='vneck')){x.fillStyle=trim;x.beginPath();if(sk){/* the insert under the collar, darker, with its two edges */x.moveTo(176,8);x.lineTo(192,34);x.lineTo(208,8);x.fill();x.fillStyle=shd(trim,-.3);x.beginPath();x.moveTo(180.5,8);x.lineTo(192,27);x.lineTo(203.5,8)}else{x.moveTo(176,0);x.lineTo(192,26);x.lineTo(208,0)}x.fill()}
 if(kit.co==='polo'&&!p.ref){x.fillStyle=trim;const y=sk?14:0;for(const d of[-1,1]){x.beginPath();x.moveTo(192,2+y);x.lineTo(192+d*17,2+y);x.lineTo(192+d*11,19+y);x.closePath();x.fill()}x.fillRect(190.500,8+y,3,22);if(sk){x.fillStyle=shd(trim,lum(trim)>.5?-.45:.5);for(const v of[17,24])x.fillRect(191.2,v+y-3,1.7,2)}}
 }
 const n0=p.slot===0?1:[0,2,5,4,3,6,8,10,7,11,9][p.slot]||p.slot+1,own=M.cr&&!p.side&&P[M.cr.id]?P[M.cr.id].num:0,/* the career: he wears the number you picked, and nobody else in the team does */num=p.ref?'':String(own&&p.id===M.cr.id?own:own===n0?12+p.slot:n0);
 if(num){const F9="'Big Shoulders TC','Arial Narrow',sans-serif",ink=gk?(lum(body)>.4?'#111':'#fff'):kit.num||(lum(body)>.62?'#111':'#fff'),nm=sk&&P[p.id]&&P[p.id].last?P[p.id].last.toUpperCase():'',Y=nm?71:66;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  /* thin edge in the shirt's own darker shade; on a pattern a wider one, so the number never drowns */const pt=!gk&&(own2||kit.pat&&kit.pat!=='plain');x.strokeStyle=pt?(lum(ink)>.5?shd(body,lum(body)>.3?-.6:-.2):lum(body)>.4?body:'#f2f2f2'):lum(body)>.6?'rgba(0,0,0,.30)':'rgba(0,0,0,.40)';x.lineWidth=pt?7:4;
  x.save();x.translate(64,Y);x.scale(1.22,1);x.font='900 60px '+F9;x.strokeText(num,0,0);x.fillStyle=ink;x.fillText(num,0,0);x.restore();
  if(nm){let fs=15;x.font=`800 ${fs}px ${F9}`;const tw=c=>x.measureText(c).width*1.2+1.1,w=[...nm].reduce((a,c)=>a+tw(c),0),k=Math.min(1,74/w);x.lineWidth=pt?4:2;/* a slight arch over the number */let a=-w*k/2;for(const ch of nm){const w1=tw(ch)*k,q=a+w1/2;x.save();x.translate(64+q,31+q*q*.0022);x.rotate(q*.0044);x.scale(1.2*k,1);if(pt)x.strokeText(ch,0,0);x.fillStyle=ink;x.fillText(ch,0,0);x.restore();a+=w1}}}
 /* crest on the left chest, sponsor bar across the front */
 if(p.ref&&sk){/* a round badge on the pocket */x.fillStyle=trim;x.beginPath();x.arc(213,33,6.5,0,7);x.fill();x.fillStyle=body;x.beginPath();x.arc(213,33,4.8,0,7);x.fill();x.fillStyle=trim;x.fillRect(210.2,30.4,5.6,5.2)}
 else if(em&&em.c1&&em.sh)crestCv(x,em,203,25,22);
 else if(sk&&!own2){
  // Woven club monogram on shirts without a supplied crest.
  x.save();x.translate(213,34);x.scale(.81,.81);x.strokeStyle=trim;
  for(const r of [9.4,7.9]){x.lineWidth=r>9?1.1:.48;x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.stroke()}
  x.transform(1,0,-.14,1,0,0);x.lineWidth=1.65;
  x.beginPath();x.moveTo(-5.4,-2.8);x.lineTo(.1,-2.8);x.moveTo(-2.7,-2.8);x.lineTo(-2.7,3.7);
  x.moveTo(5.2,-2.8);x.lineTo(1.5,-2.8);x.lineTo(1.5,2.8);x.lineTo(5.2,2.8);x.stroke();x.restore();
 }
 else if(!own2){x.fillStyle=trim;x.beginPath();x.moveTo(205,29);x.lineTo(223,29);x.lineTo(222,41);x.lineTo(214,48);x.lineTo(206,41);x.fill();
 x.fillStyle=body;x.fillRect(212,32,4,10)}
 x.fillStyle=trim;if(sk)for(const d of[0,1]){/* maker's mark */x.beginPath();x.moveTo(166+d*6,37);x.lineTo(170+d*6,30);x.lineTo(173.5+d*6,30);x.lineTo(169.5+d*6,37);x.fill()}else x.fillRect(165,33,12,4);
 const spo=!p.ref&&em&&em.kt,spi=!kit.ns&&spo&&em.kt.sp&&BDG.get(em.kt.sp);if(spi){const w=spi.im.naturalWidth||320,h=spi.im.naturalHeight||120,q=Math.min(58/w,22/h);x.drawImage(own2?spi.im:spoIm(spi,body),192-w*q/2,64-h*q/2,w*q,h*q)}else if(kit.ns||own2&&!(spo&&spo.tx)){/* the picture has everything on it, or it is a training top with nothing across the chest */}
 else if(!p.ref&&(sk||!gk)){x.fillStyle=lum(body)>.55?'#10141f':'#fff';x.font="800 17px 'Big Shoulders TC','Arial Narrow',sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText(spo&&spo.tx?spo.tx.slice(0,12):p.side?SPON[hsh((M.B&&M.B.name||'').length*7+3)%SPON.length].toUpperCase().slice(0,9):'TEKKERS',192,62,spo&&spo.tx?66:72)}
 else if(!sk){x.fillStyle='rgba(255,255,255,.3)';x.fillRect(164,61,56,6)}
 else{/* the referee: two chest pockets with flaps, no sponsor */x.strokeStyle=shd(body,lum(body)>.3?-.35:.22);x.lineWidth=1;for(const X of[160,202]){x.strokeRect(X,42,22,25);x.beginPath();x.moveTo(X,42);x.lineTo(X,47);x.lineTo(X+11,51);x.lineTo(X+22,47);x.lineTo(X+22,42);x.stroke()}}
 if(p.cv)return c;
 if(sk){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(g3Fold(),0,0,c.width,c.height)}
 if(big&&!M.hq){/* 2.7 MB each: beyond a dozen, one that has not been close to the lens for two seconds goes */const U=g.shU||(g.shU=new Map([[key,g.frame]]));if(U.size>12)shDrop(g)}
 const t=g3Tex(g.gl,c);/* the picture goes all the way round him: without this there is a dashed line where its ends meet */g.gl.bindTexture(g.gl.TEXTURE_2D,t);g.gl.texParameteri(g.gl.TEXTURE_2D,g.gl.TEXTURE_WRAP_S,g.gl.REPEAT);g.shirt.set(key,t);return t}
/* joint angles for one player this frame */
const matchMotion=matchMedia('(prefers-reduced-motion: reduce)');
// The simulation owns ball release. Sample the same motion from pose time in live play and replays.
const strikeStyles={
 // backswing, follow-through, torso rotation, forward lean, open instep
 short:[.55,.8,.22,.15,.44],
 driven:[.74,.92,.31,.2,.14],
 placed:[.8,1.05,.66,.17,.52],
 power:[1.18,1.34,.48,.36,0],
 loft:[.85,.99,.37,-.07,.18],
 cross:[.76,.88,.48,.04,.32],
 shot:[1,1.16,.56,.26,.04],
 clear:[.96,1.24,.32,-.12,.08]
};
/* the ball played back with the heel: he does not turn round for it, only looks over his shoulder */
function g3Heel(J,p,u){const R=((p.g3&&p.g3.kd)||p.dd)>=0,hit=clamp((p.kickTo?.hit??105)/(p.pd||300),.15,.62),E=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},a=E(u/hit*1.6)*(1-E((u/hit-.55)/.45)),b=E((u/hit-.55)/.45)*(1-E((u-hit)/(1-hit))),q=Math.max(a,b),t=R?'tr':'tl',k=R?'kr':'kl';
 J.plant=R?1:-1;J.plantWeight=q;J[t]=-.62*a+.55*b;J[k]=.35*a+1.05*b;J[R?'fur':'ful']=.35*b;J[R?'tl':'tr']*=1-q;J[R?'kl':'kr']+=(.32-J[R?'kl':'kr'])*q;J.lean=.12+.18*b;J.tw=(R?-1:1)*.42*b;J.hy=(R?-1:1)*.95*b;J.hp=.25;J.abL=J.abR=.55*q;J.al=J.ar=-.15;J.el=J.er=.45;J.drop=Math.max(J.drop,.05*q)}
function g3Touch(J,p,u,trap,v){
 const side=((p.g3&&p.g3.kd)||p.dd)<0?-1:1,rt=side>0;
 const [power,reach,twist,lean,open]=strikeStyles[p.kickTo?.style]||strikeStyles.driven;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const hit=trap?.24:clamp((p.kickTo?.hit??105)/(p.pd||300),.15,.62);
 const load=ease(u/(hit*.48)),strike=ease((u-hit*.48)/(hit*.52));
 const back=load*(1-strike),follow=ease((u-hit)/((1-hit)*.48));
 const weight=load*(1-ease((u-hit-(1-hit)*.48)/((1-hit)*.52)));
 const blend=(v,target)=>v+(target-v)*weight;
 // Keep the pivot leg on the pitch while the other ankle opens or drives through.
 J.plant=side;J.plantWeight=weight;
 J.drop=blend(J.drop,trap?.048:.019+.025*power*back);
 J.lift*=1-weight;
 const bend=Math.acos(1-J.drop/(G3B.th+G3B.sh));
 const thigh=trap?-.74+.31*follow:.27*power*back-.46*strike-(reach-.46)*follow;
 const knee=trap?.89-.22*follow:.55+1.23*power*back-.21*strike+.16*follow;
 const t=rt?'tr':'tl',k=rt?'kr':'kl';
 J[t]=blend(J[t],thigh+bend);J[k]=blend(J[k],knee-2*bend);
 J.bootTurn=side*(trap?v===2?-.55:v===1?.05:.48:open)*weight;
 const swing=trap?.12*(1-2*follow):twist*(back-.42*strike-.58*follow);
 J.tw=blend(J.tw,side*swing);J.roll=blend(J.roll,-side*(trap?.11:.055+.09*power));
 J.lean=blend(J.lean,trap?.17:.09*back+lean*strike);J.hp=blend(J.hp,.32-.17*follow);
 J.al=blend(J.al,-.12-side*swing);J.ar=blend(J.ar,-.12+side*swing);
 J.abL=blend(J.abL,rt?.58:.24);J.abR=blend(J.abR,rt?.24:.58);
 J.el=blend(J.el,.53);J.er=blend(J.er,.53);
}
