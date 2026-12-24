"use strict";
/* いえまるの敷地。野原から始まり、解体・基礎・建て方・足場を経て家が建ち、外構が育つ。
   作り方は 02_work/いえまる/敷地/組み立て.py（このファイルを直接直さない）。IE.home / IE.scene / IE.HOUSE を置きかえる */
(() => {
const O="#5b4030",W=.95,X0=190,Y0=172;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const P=(x,y,z=0)=>[(X0+(x-y)).toFixed(1),(Y0+(x+y)/2-z).toFixed(1)],pg=(a,f,s=O,w=W,t="")=>`<path d="M${a.map(p=>p.join(" ")).join("L")}Z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" ${t}/>`;
const ln=(a,c=O,w=W,t="")=>`<path d="M${a.map(p=>p.join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${t}/>`;
// 左手前の面(y一定)・右手前の面(x一定)
const fy=(x,y,z,w,h)=>[P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],fx=(x,y,z,w,h)=>[P(x,y,z),P(x,y-w,z),P(x,y-w,z+h),P(x,y,z+h)];
const box=(x,y,z,w,d,h,[t,l,r])=>pg(fy(x,y+d,z,w,h),l)+pg(fx(x+w,y+d,z,d,h),r)+pg([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],t);
const sh=(x,y,rx,ry=rx*.5,o=.2)=>{const p=P(x,y);return `<ellipse cx="${+p[0]+rx*.28}" cy="${+p[1]+ry*.12}" rx="${rx}" ry="${ry}" fill="#2f5a2a" opacity="${o}"/>`};
const shp=(a,o=.2)=>pg(a.map(p=>P(...p)),"#2f5a2a","none",0,`opacity="${o}"`);
// 葉のかたまり。輪郭→塗り→光の順に重ねる
const LEAF={g:["#5f9e45","#8cc864","#b9e08a"],d:["#3f7f4c","#63a865","#97cf8b"],p:["#e58fa6","#f7b9c8","#ffe0e6"],o:["#d9822f","#f2a94c","#ffd489"]};
function puff(c,k){const[a,b,l]=LEAF[k];return c.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+W*.8}" fill="${O}"/>`).join("")+c.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`).join("")+c.map(([x,y,r])=>`<circle cx="${x-r*.13}" cy="${y-r*.15}" r="${r*.84}" fill="${b}"/>`).join("")+c.map(([x,y,r])=>`<circle cx="${x-r*.3}" cy="${y-r*.36}" r="${r*.44}" fill="${l}" opacity=".75"/>`).join("")}
function tree(x,y,s=1,k="g"){const[a,b]=P(x,y).map(Number),q=(u,v,r)=>[a+u*s,b+v*s,r*s];return sh(x,y,19*s,8*s)+`<path d="M${a-3.4*s} ${b}q1.500 ${-12*s} ${.4*s} ${-24*s}h${6*s}q-1 ${12*s} ${1.600*s} ${24*s}q${-4*s} ${2.500*s} ${-8*s} 0z" fill="#a8764b" stroke="${O}" stroke-width="${W}"/>`+`<path d="M${a+1.500*s} ${b-1*s}q.8 ${-10*s} .3 ${-20*s}" stroke="#855735" stroke-width="${1.600*s}" fill="none"/>`+puff([q(-11,-29,11),q(11,-28,10.500),q(0,-24,11),q(-6,-42,11.500),q(7,-41,11),q(0,-53,9)],k)}
const pine=(x,y,s=1)=>{const[a,b]=P(x,y).map(Number);let o=sh(x,y,14*s,6*s)+`<rect x="${a-2.200*s}" y="${b-9*s}" width="${4.400*s}" height="${10*s}" fill="#9a6a42" stroke="${O}" stroke-width="${W}"/>`;[[15,-7,20],[12.500,-19,18],[9.500,-30,17]].forEach(([w,v,h])=>{o+=`<path d="M${a-w*s} ${b+v*s}Q${a} ${b+(v+5)*s} ${a+w*s} ${b+v*s}Q${a+w*.35*s} ${b+(v-h*.5)*s} ${a} ${b+(v-h)*s}Q${a-w*.35*s} ${b+(v-h*.5)*s} ${a-w*s} ${b+v*s}z" fill="#4f9060" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/><path d="M${a-w*.78*s} ${b+(v-.5)*s}Q${a-w*.3*s} ${b+(v-h*.45)*s} ${a-.5*s} ${b+(v-h*.86)*s}Q${a-w*.05*s} ${b+(v-h*.3)*s} ${a-w*.1*s} ${b+(v+1)*s}z" fill="#86c287"/>`});return o};
const bush=(x,y,s=1,k="g")=>{const[a,b]=P(x,y).map(Number);return sh(x,y,11*s,5*s)+puff([[a-6*s,b-4*s,6*s],[a+6*s,b-4*s,5.600*s],[a,b-7*s,7*s]],k)};
const fl=(x,y,c)=>{const[a,b]=P(x,y).map(Number);return `<path d="M${a} ${b}v-5" stroke="#4e8a3c" stroke-width="1.200"/>`+[0,1,2,3,4].map(i=>`<circle cx="${a+1.900*Math.cos(i*1.257)}" cy="${b-6.500+1.900*Math.sin(i*1.257)}" r="1.500" fill="${c}"/>`).join("")+`<circle cx="${a}" cy="${b-6.500}" r="1.200" fill="#f6b73c"/>`},fls=(x,y,n,w=10)=>Array.from({length:n},(_,i)=>[x+rnd()*w,y+rnd()*w,["#fff","#f58ea6","#ffd34d","#b79cf0"][Math.floor(rnd()*4)]]).sort((p,q)=>p[0]+p[1]-q[0]-q[1]).map(p=>fl(...p)).join("");
const tuft=(x,y)=>{const[a,b]=P(x,y).map(Number);return `<path d="M${a-2.500} ${b-3}l1.500 3M${a} ${b-4.500}v4.500M${a+2.500} ${b-3}l-1.500 3" stroke="#5f9e45" stroke-width="1" stroke-linecap="round"/>`};
const stone=(x,y,r=7)=>{const p=P(x,y);return `<ellipse cx="${p[0]}" cy="${+p[1]+1.300}" rx="${r}" ry="${r*.5}" fill="#a79d90"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r}" ry="${r*.5}" fill="#e6dfd3" stroke="${O}" stroke-width=".7"/>`};
const S=180,T=42;   // 敷地の一辺と厚み
function land(bare){let s="";const edge=(f,n)=>{let d="";for(let i=0;i<=n;i++){const t=i/n,q=f(t,i%2?11+rnd()*5:6+rnd()*2.500);d+=(i?`Q${f(t-.5/n,i%2?14:12).join(" ")} `:"L")+q.join(" ")}return d};
 s+=`<ellipse cx="${X0}" cy="${Y0+S/2+T+30}" rx="168" ry="52" fill="#4d7d62" opacity=".2" filter="url(#ig-bl)"/>`;
 s+=pg(fy(0,S,-T,S,T),"url(#ig-sl)")+pg(fx(S,S,-T,S,T),"url(#ig-sr)");
 // 地層
 const lay=(z,h,l,r)=>pg([P(0,S,-z),P(S*.3,S,-z-2),P(S*.65,S,-z+2),P(S,S,-z),P(S,S,-z-h),P(S*.6,S,-z-h+2),P(S*.25,S,-z-h-2),P(0,S,-z-h)],l,"none")+pg([P(S,S,-z),P(S,S*.6,-z+2),P(S,S*.3,-z-2),P(S,0,-z),P(S,0,-z-h),P(S,S*.4,-z-h+2),P(S,S*.7,-z-h-1),P(S,S,-z-h)],r,"none");s+=lay(27,18,"#a87449","#8b5c39");
 for(let i=0;i<16;i++){const L=rnd()<.5,u=10+rnd()*(S-20),z=18+rnd()*21,p=L?P(u,S,-z):P(S,u,-z);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${2+rnd()*2.600}" ry="${1.400+rnd()*1.200}" fill="${L?"#d9b48a":"#b98d62"}" opacity=".8"/>`}
 s+=ln([P(0,S),P(0,S,-T),P(S,S,-T),P(S,0,-T),P(S,0)])+ln([P(S,S),P(S,S,-T)],"#6d4629",.8);
 s+=pg([P(0,0),P(S,0),P(S,S),P(0,S)],bare?"url(#ig-gb)":"url(#ig-gt)");
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)s+=pg([P(i*30,j*30),P(i*30+30,j*30),P(i*30+30,j*30+30),P(i*30,j*30+30)],"#fff","none",0,'opacity=".075"');
 const e1=edge((t,h)=>P(S*t,S,-h),16),e2=edge((t,h)=>P(S,S-S*t,-h),16);
 s+=`<path d="M${P(0,S).join(" ")}${e1}L${P(S,S).join(" ")}Z" fill="#79b84f" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/><path d="M${P(S,S).join(" ")}${e2}L${P(S,0).join(" ")}Z" fill="#5c9a40" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>`;
 s+=ln([P(0.500,S-.5),P(S-.5,S-.5),P(S-.5,.5)],"#d6f0a6",1.500);
 for(let i=0;i<26;i++)s+=tuft(6+rnd()*168,6+rnd()*168);return s}
const who=(w,n,m,x,y,s,z=0,c="",cos)=>{const p=P(x,y,z);return (z?"":sh(x,y,s*.27,s*.09,.24))+`<svg x="${p[0]-s/2}" y="${p[1]-s*.976}" width="${s}" height="${s}" viewBox="-26 -50 252 252" overflow="visible"><g class="${c}">${IE.fig(w,n,m,9,cos).replace(/^<svg[^>]*>|<\/svg>$/g,"").replace(/<ellipse cx="99" cy="197"[^>]*>/,"")}</g></svg>`};
// 土の断面から顔を出すもぐら
function mole(x,n,m="smile"){const p=P(x,S,-34).map(Number),k=`transform="translate(${p[0]} ${p[1]}) skewY(26.6)"`;return `<g ${k}><ellipse cx="0" cy="0" rx="21" ry="16" fill="#6b452b" stroke="${O}" stroke-width="${W}"/><ellipse cx="1.500" cy="1" rx="17.500" ry="13" fill="#3c2719"/></g><svg x="${p[0]-22}" y="${p[1]-26}" width="44" height="38" viewBox="0 0 44 38" overflow="hidden"><svg x="-5" y="-13" width="54" height="54" viewBox="-26 -50 252 252"><g class="ieM">${IE.fig("mole",n,m,9).replace(/^<svg[^>]*>|<\/svg>$/g,"")}</g></svg></svg><path d="M${p[0]-20} ${p[1]+5}q5-5 10 0 5-3 10 2 6-3 10 3 6-1 9 5l-2 6q-18 2-35-10z" fill="#b98354" stroke="${O}" stroke-width="${W}"/>`}
/* 窓と扉 */
const win=(f,x,y,z,w,h,n=2,lit=0)=>{const q=(a,b,c,d)=>f?fx(x,y-a,z+b,c,d):fy(x+a,y,z+b,c,d);let s=pg(q(-1.300,-1.300,w+2.600,h+2.600),"#fffdf6")+pg(q(0,0,w,h),lit?"url(#ig-lit)":f?"#8fbcd6":"#a9d4ea",O,.7);const g=q(0,0,w,h);s+=pg([q(w*.12,0,0,h)[0],q(w*.4,0,0,h)[0],q(w*.28,h,0,0)[0],q(0,h,0,0)[0]],"#fff","none",0,'opacity=".45"');for(let i=1;i<n;i++)s+=ln([q(w*i/n,0,0,0)[0],q(w*i/n,h,0,0)[0]],"#fffdf6",1.500);return s};
function cottage(){const x=26,y=22,w=76,d=58,h=34,x1=x+w,y1=y+d,ym=y+d/2,R=h+31,o=6;let s=shp([[x1,y1],[x1+20,y1-4],[x1+20,y-6],[x1,y]],.22)+shp([[x,y1],[x1,y1],[x1+10,y1+8],[x+6,y1+8]],.16);
 s+=box(x-1.500,y-1.500,0,w+3,d+3,5,["#cfc6b8","#c9bfb0","#a89d8e"]);
 s+=pg(fy(x,y1,5,w,h-5),"url(#ig-wl)")+pg([P(x1,y1,5),P(x1,y,5),P(x1,y,h),P(x1,ym,R-2),P(x1,y1,h)],"url(#ig-wr)");
 s+=win(0,x+9,y1,14,19,14,2,1)+win(0,x+52,y1,14,16,14,2);
 // 扉とひさし・段
 s+=pg(fy(x+34,y1,5,13,22),"#b9743f")+ln([P(x+38.300,y1,6),P(x+38.300,y1,26)],"#8e552b",.8)+ln([P(x+42.600,y1,6),P(x+42.600,y1,26)],"#8e552b",.8)+`<circle cx="${P(x+45,y1,15)[0]}" cy="${P(x+45,y1,15)[1]}" r="1" fill="#ffd34d"/>`;
 s+=box(x+31,y1,0,19,9,3.500,["#e6dfd3","#d3cabc","#b5aa9b"]);
 s+=win(1,x1,y1-9,14,15,14,2)+win(1,x1,y1-35,14,14,14,2)+win(1,x1,ym+1,38,10,9,2,1);
 // 屋根（左手前の面）と、右の妻の厚み
 const E=h-4,yE=y1+o,xa=x-o,xb=x1+o;
 s+=pg([P(xb,yE,E),P(xb,ym,R+1),P(xb,y-o,E),P(xb,y-o,E-4),P(xb,ym,R-3.500),P(xb,yE,E-4)],"#b4532d");
 s+=pg([P(xa,yE,E),P(xb,yE,E),P(xb,ym,R+1),P(xa,ym,R+1)],"url(#ig-rf)")+pg([P(xa,yE,E),P(xb,yE,E),P(xb,yE,E-4),P(xa,yE,E-4)],"#c9613a");
 const rp=(u,v)=>P(xa+(xb-xa)*u,yE+(ym-yE)*v,E+(R+1-E)*v);for(let r=1;r<7;r++){s+=ln([rp(0,r/7),rp(1,r/7)],"#b9532c",.9,'opacity=".8"')}for(let r=0;r<7;r++)for(let c=0;c<11;c++){const u=(c+(r%2?.5:1))/11;if(u<1)s+=ln([rp(u,r/7),rp(u,(r+1)/7)],"#b9532c",.7,'opacity=".55"')}s+=ln([rp(0,1),rp(1,1)],"#f7a276",2);
 s+=box(x+54,ym+1,R-12,11,10,25,["#d8cfc4","#c9b9a8","#a08e7e"])+box(x+52.500,ym-.5,R+13,14,13,4,["#efe7dc","#d9cdbf","#b3a595"]);return s}
function arrch(){const G="#4c4a4b",dk=["#6b686a","#565355","#3f3d3f"];let s=shp([[118,92],[140,86],[140,16],[118,14]],.22)+shp([[20,96],[118,96],[128,104],[28,104]],.16);
 // 1階
 const x=18,y=16,w=100,d=74,h=31,y1=y+d,x1=x+w;s+=box(x-1,y-1,0,w+2,d+2,3,["#bdb6ab","#b3aa9e","#958c80"])+pg(fy(x,y1,3,w,h),"url(#ig-wl)")+pg(fx(x1,y1,3,d,h),"url(#ig-wr)");
 const wood=(f,a,b,z,W_,H,n)=>{let q=pg(f?fx(a,b,z,W_,H):fy(a,b,z,W_,H),f?"#a26a3c":"#c98d56");for(let i=1;i<n;i++){const t=W_*i/n;q+=ln(f?[P(a,b-t,z),P(a,b-t,z+H)]:[P(a+t,b,z),P(a+t,b,z+H)],f?"#824f28":"#a56c3b",.7)}return q};
 s+=win(0,x+8,y1,4,42,24,3,1)+wood(0,x+56,y1,3,38,h,13)+pg(fy(x+66,y1,3,13,24),"#3f3a38")+ln([P(x+76.500,y1,10),P(x+76.500,y1,20)],"#d8b15c",1.200)+wood(1,x1,y1,3,22,h,8)+win(1,x1,y1-32,14,26,12,2);
 s+=box(x-6,y-6,34,w+12,d+12,4,dk);
 // 2階（片流れ）
 const a=x+8,b=y+4,c=58,e=48,z=38,l=20,r=33;s+=pg([P(a,b+e,z),P(a+c,b+e,z),P(a+c,b+e,z+r),P(a,b+e,z+l)],"url(#ig-wl)")+pg(fx(a+c,b+e,z,e,r),"url(#ig-wr)")+win(0,a+20,b+e,z+5,32,15,3,1)+win(1,a+c,b+e-10,z+9,20,14,2);
 const u=(X,Y,k=0)=>P(X,Y,z+l-1+(X-a)/c*(r-l)+k);s+=pg([u(a-6,b+e+6),u(a+c+6,b+e+6),u(a+c+6,b+e+6,4.500),u(a-6,b+e+6,4.500)],dk[1])+pg([u(a+c+6,b+e+6),u(a+c+6,b-5),u(a+c+6,b-5,4.500),u(a+c+6,b+e+6,4.500)],dk[2])+pg([u(a-6,b+e+6,4.500),u(a+c+6,b+e+6,4.500),u(a+c+6,b-5,4.500),u(a-6,b-5,4.500)],"url(#ig-mr)");for(let i=1;i<9;i++)s+=ln([u(a-6+(c+12)*i/9,b+e+6,4.500),u(a-6+(c+12)*i/9,b-5,4.500)],"#4a484a",.7);
 // 木のデッキ
 let q=box(x+4,y1+1,0,50,17,4,["#d8a56f","#b67d49","#93602f"]);for(let i=1;i<5;i++)q+=ln([P(x+4,y1+1+17*i/5,4),P(x+54,y1+1+17*i/5,4)],"#a56c3b",.7);return s+q}
const tent=(x,y)=>{const a=P(x,y),b=P(x+30,y),c=P(x+15,y,30),d=P(x+30,y-34),e=P(x+15,y-34,30);return shp([[x+30,y],[x+42,y-6],[x+42,y-34],[x+30,y-34]])+pg([b,d,e,c],"#d8c39a")+pg([a,b,c],"#fbf0d3")+pg([P(x+10,y),P(x+20,y),c],"#7a5a3e")+pg([P(x+10,y),c,P(x+5,y,3)],"#fff8e4")+ln([c,P(x+15,y,34)],O,1.600)+ln([e,P(x+15,y-34,34)],O,1.600)};
const rope=(a)=>{let s=ln([...a,a[0]].map(p=>P(p[0],p[1],6)),"#fff",1.600);for(const[x,y]of a)s+=box(x-1.200,y-1.200,0,2.400,2.400,9,["#e9c493","#d2a46b","#a9793f"]);return s};
const fire=(x,y)=>{const[a,b]=P(x,y).map(Number);return `<circle cx="${a}" cy="${b-6}" r="19" fill="url(#ig-gw)"/>`+[[-7,1],[0,3.500],[7,1],[-4,-2],[4,-2]].map(([u,v])=>`<ellipse cx="${a+u}" cy="${b+v}" rx="3.600" ry="2.600" fill="#c3bab0" stroke="${O}" stroke-width=".8"/>`).join("")+`<path d="M${a} ${b-17}q8 7 5 13-2 4-5 4t-5-4q-1-5 2-7 2-2 3-6z" fill="#ff9d33" stroke="${O}" stroke-width=".9"/><path d="M${a} ${b-9}q3 3 2 6-2 3-4 0 0-3 2-6z" fill="#ffe27a"/>`};
const sign=(x,y)=>box(x,y,0,2.500,2.500,14,["#d2a46b","#c08f55","#94683a"])+pg(fy(x-9,y+3,11,21,12),"#f3dcae")+ln([P(x-6,y+3,19),P(x+9,y+3,19)],"#a5784b",1.100)+ln([P(x-6,y+3,15),P(x+5,y+3,15)],"#a5784b",1.100);
const fence=(y,a,b)=>{let s=ln([P(a,y,5),P(b,y,5)],"#efe5d2",2.200)+ln([P(a,y,10),P(b,y,10)],"#efe5d2",2.200);for(let i=a;i<=b;i+=8)s+=box(i,y,0,3,2,13,["#fffaf0","#f7edd9","#cdbfa6"]);return s};
const wall=(x,y,d)=>box(x,y,0,6,d,19,["#f3eee6","#e2dacd","#c3b9aa"])+box(x-1,y-1,19,8,d+2,3,["#7b7779","#656163","#4b494a"]);
const nest=(x,y,z)=>{const[a,b]=P(x,y,z).map(Number);return `<path d="M${a-10} ${b-4}q10 6 20 0l-3 7q-7 3-14 0z" fill="#b98a4e" stroke="${O}" stroke-width=".9"/>`};
const DEF=()=>`<defs><linearGradient id="sv-l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#efebe1"/></linearGradient><linearGradient id="sv-r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e1ded7"/><stop offset="1" stop-color="#c8c4bb"/></linearGradient>${ND}<filter id="ig-bl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><filter id="ig-b2"><feGaussianBlur stdDeviation="5"/></filter>`+[["gt","#b9df7c","#8fcb5e",0],["gb","#cfd99a","#a9cc77",0],["sl","#cf9a67","#b98050",1],["sr","#a87448","#8f5e39",1],["wl","#fffaf0","#f4e7d1",1],["wr","#dfcfb8","#cdbba2",1],["rf","#f08d5d","#dc6d3f",1],["mr","#8b888a","#6b686a",0],["lit","#ffe9a8","#ffcf73",1],["dl","#77736f","#676361",1],["dr","#55514f","#494644",1],["wt","#a9dcea","#5fa6c4",0],["ww","#ffffff","#f1eee8",1],["wz","#e3dfd8","#d1ccc3",1]].map(([i,a,b,v])=>`<linearGradient id="ig-${i}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("")+`<radialGradient id="ig-gw"><stop stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><radialGradient id="ig-sun"><stop stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
const sc=(k,x,y,q)=>{const p=P(x,y);return `<g transform="translate(${p[0]*(1-k)} ${p[1]*(1-k)}) scale(${k})">${q}</g>`};
/* ---- ARRCHらしい家（グレージュの塗り壁・中庭・奥まった玄関・細い黒の屋根端）と外構 ---- */
const PL=["#d9cec1","url(#ig-pl)","url(#ig-pr)"],CC=["#cfcfca","#c6c5bf","#9f9e98"],DK=["#5b585a","#4d4a4c","#393739"],WD=["#d59a62","#c08349","#94602f"];
const flat=(x,y,w,d,z)=>[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)];
// 塗り壁の箱。上は細い黒の笠木と、少し沈んだ屋根
function vol(x,y,w,d,h,c=PL){return box(x,y,0,w,d,2.500,["#aaa","#a59d92","#857d73"])+pg(fy(x,y+d,2.500,w,h-2.500),c[1])+pg(fx(x+w,y+d,2.500,d,h-2.500),c[2])+box(x-.7,y-.7,h,w+1.400,d+1.400,2,DK)+pg(flat(x+1.800,y+1.800,w-3.600,d-3.600,h+2),"#8d8a8a",O,.6)+pg([P(x+1.800,y+1.800,h+2),P(x+w-1.800,y+1.800,h+2),P(x+w-1.800,y+5,h+2),P(x+5,y+5,h+2),P(x+5,y+d-1.800,h+2),P(x+1.800,y+d-1.800,h+2)],"#6f6c6d","none")}
const lines=(q,n,c,w=.6)=>{let s="";for(let i=1;i<n;i++)s+=ln(q(i/n),c,w);return s};
// 株立ちの木。細い幹が数本、葉はすき間を空ける
function kabu(x,y,s=1,k="g",z=0){const[a,b]=P(x,y,z).map(Number),q=(u,v,r)=>[a+u*s,b+v*s,r*s];let o=z?"":sh(x,y,15*s,6*s,.2);[[-9,-34],[-3,-44],[4,-40],[10,-31]].forEach(([u,v],i)=>{const d=`M${a+(i-1.500)*1.300*s} ${b}Q${a+u*.25*s} ${b+v*.45*s} ${a+u*s} ${b+v*s}`;o+=`<path d="${d}" stroke="${O}" stroke-width="${3*s}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a07a57" stroke-width="${1.500*s}" fill="none" stroke-linecap="round"/>`});
 const L=[[-15,-30,3.200],[-10,-33,4],[-13,-37,3.200],[-5,-36,3.400],[13,-28,3.300],[9,-32,3.800],[15,-33,3],[4,-34,3.200],[-7,-45,3.600],[-2,-48,4.200],[-4,-53,3.200],[3,-52,3],[8,-41,3.700],[12,-44,3],[5,-45,3.200],[-12,-42,2.600]];return o+[L.slice(0,4),L.slice(4,8),L.slice(8,12),L.slice(12)].map(g=>puff(g.map(l=>q(...l)),k)).join("")}
const rock=(x,y,s=1)=>{const[a,b]=P(x,y).map(Number);return `<path d="M${a-6*s} ${b+1.500*s}l${1.500*s} ${-5*s} ${4.500*s} ${-2.500*s} ${5*s} ${2*s} ${1.500*s} ${4.500*s} ${-4*s} ${2.500*s}z" fill="#b9a48c" stroke="${O}" stroke-width=".8" stroke-linejoin="round"/><path d="M${a-4*s} ${b-3*s}l${4*s} ${-2.200*s} ${4*s} ${1.700*s} ${-4*s} ${1.800*s}z" fill="#dccbb4"/>`};
const gr=(x,y,s=1,c="#7fae5c")=>{const[a,b]=P(x,y).map(Number);return [-6,-3.500,-1,1.500,4,6.500].map((u,i)=>`<path d="M${a+u*.25*s} ${b}Q${a+u*.4*s} ${b-6*s} ${a+u*s} ${b-(i%2?8:10.500)*s}" stroke="${i%2?c:"#4f8347"}" stroke-width="${1.300*s}" fill="none" stroke-linecap="round"/>`).join("")};
const LV=["g","d","r"];LEAF.r=["#a14c3c","#c96f56","#e6a183"];LEAF.s=["#7f9a86","#a9c0ab","#d0dfd0"];
function gravel(a,c="#c9c6c1"){let s=pg(a.map(p=>P(...p)),c,"#9d968d",.7);const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),inn=(x,y)=>{let r=0;for(let i=0,j=a.length-1;i<a.length;j=i++){const[X,Y]=a[i],[U,V]=a[j];if((Y>y)!==(V>y)&&x<(U-X)*(y-Y)/(V-Y)+X)r=!r}return r};
 for(let i=0,n=0;i<1400&&n<260;i++){const x=Math.min(...xs)+rnd()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+rnd()*(Math.max(...ys)-Math.min(...ys));if(!inn(x-1,y-1)||!inn(x+1,y+1))continue;n++;const p=P(x,y);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${.8+rnd()*.7}" ry="${.5+rnd()*.4}" fill="${["#a7a39d","#e6e3dd","#8f8c88"][n%3]}"/>`}return s}
// 家。lv=外構の段階（中庭の木は植栽の段階から）
function home2(lv){let s=shp([[118,92],[140,84],[140,20],[118,12]],.24)+shp([[92,92],[118,92],[128,99],[98,99]],.16);
 // 奥の棟（リビング。軒を深く出した薄い屋根）
 s+=vol(26,12,90,32,37)+win(0,58,44,3,33,25,3,1)+win(1,116,38,22,22,9,3,1);
 s+=box(20,6,40,102,42,1.600,WD)+box(20,6,41.600,102,42,2.600,DK)+pg(flat(20,6,102,42,44.200),"url(#ig-mr)")+lines(t=>[P(20+102*t,6,44.200),P(20+102*t,48,44.200)],14,"#4a484a");
 // 中庭
 s+=pg(flat(56,48,36,24,0),"#d9d5ce")+lines(t=>[P(56+36*t,48),P(56+36*t,72)],5,"#b5afa6")+ln([P(56,60),P(92,60)],"#b5afa6",.6);
 // 左の棟（道路側に窓をつけない）
 s+=vol(18,50,38,46,31);
 // 塗り壁のコテむら
 for(let i=0;i<9;i++){const x=21+rnd()*28,z=6+rnd()*20;s+=ln([P(x,96,z),P(x+3+rnd()*5,96,z+rnd()*2-1)],"#fff",1,'opacity=".22"')}
 if(lv>3)s+=kabu(75,62,.92,"g");
 // 玄関まわり（杉板模様のコンクリートと木の玄関）
 s+=pg(fy(56,82,0,38,26),CC[1])+lines(t=>[P(56,82,26*t),P(94,82,26*t)],8,"#aaa8a1");for(let i=0;i<9;i++){const x=58+rnd()*32,z=26/8*Math.floor(rnd()*8);s+=ln([P(x,82,z),P(x,82,z+3.250)],"#aaa8a1",.6)}
 s+=pg(fy(58,82,0,15,23),"#b8753d")+lines(t=>[P(58+15*t,82,0),P(58+15*t,82,23)],6,"#8d5426")+ln([P(70.500,82,7),P(70.500,82,17)],"#2f2c2b",1.500);
 s+=box(56,82,0,38,8,2,["#e4e0d9","#cfcac2","#a9a49c"]);
 s+=box(55,72,26,40,16,1.600,WD)+box(55,72,27.600,40,16,2.400,DK)+pg(flat(55,72,40,16,30),"#777475");
 // 右の棟
 s+=vol(94,50,24,36,28)+win(1,118,80,7,5,17,1,1)+win(1,118,68,17,13,6,2);return s}
// 門塀（インターホン・表札・ポストの口）
const gate=()=>`<g transform="translate(-3 15)">`+shp([[136,104],[146,100],[146,95],[136,99]],.2)+box(88,99,0,48,5,17,["#e5dccf","url(#ig-pl)","url(#ig-pr)"])+box(87.500,98.500,17,49,6,1.300,DK)+pg(fy(93,104,8,3,5),"#3b393a",O,.5)+pg(fy(99,104,9.500,10,2.600),"#3b393a",O,.5)+ln([P(116,104,12),P(127,104,12)],"#8c7f70",1.300)+"</g>";
const bench=()=>box(128,54,0,2,2,5,DK)+box(128,78,0,2,2,5,DK)+box(126,52,5,8,30,2,WD)+sh(148,68,9,4)+box(142,62,0,12,12,5,CC)+fire(148,68).replace(/<ellipse[^>]*>/g,'');
const terr=()=>pg(flat(119,44,46,48,.5),"#dedad3")+lines(t=>[P(119,44+48*t),P(165,44+48*t)],6,"#b9b3aa")+lines(t=>[P(119+46*t,44),P(119+46*t,92)],5,"#b9b3aa");
const wfence=()=>{let s="";for(let i=0;i<12;i++)s+=box(171,8+i*7,0,2,6.200,20,WD);return s};
const lamp=(x,y)=>box(x,y,0,2,2,7,DK)+pg(fy(x,y+2,4.500,2,2),"#ffe08a","none");
const PA=[[8,112],[54,112],[54,177],[8,177]],AP=[[61,90],[80,90],[128,177],[104,177]];
function gaikou2(lv,hi=8,wt=0){let s=land(0);
 if(lv<2){s+=pg([[4,4],[176,4],[176,176],[4,176]].map(p=>P(...p)),"#d3b48a","#a98a62",.8);for(let i=0;i<60;i++){const p=P(8+rnd()*164,8+rnd()*164);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${1+rnd()*1.600}" ry=".8" fill="${i%2?"#bb9a6e":"#e6cda8"}"/>`}}
 else{s+=gravel([[5,5],[175,5],[175,175],[5,175]])}
 if(lv>3){// 植栽帯（土）と芝
  s+=pg([[103,124],[175,124],[175,175],[131,175]].map(p=>P(...p)),"#93cc62","#5d8f3f",.8)+pg([[10,97],[54,97],[58,110],[10,110]].map(p=>P(...p)),"#a98563","#7d5d40",.7)+pg([[56,112],[62,97],[101,175],[56,175]].map(p=>P(...p)),"#a98563","#7d5d40",.7)}
 if(lv>1){s+=pg(PA.map(p=>P(...p)),"#ece9e3","#a8a299",.8);const j=lv>3?"#7fb557":"#aaa49b",w=lv>3?1.800:.8;s+=ln([P(8,148),P(54,138)],j,w)+ln([P(29,112),P(33,177)],j,w);
  s+=pg(AP.map(p=>P(...p)),"#f4f2ed","#a8a299",.8)+[.17,.33,.5,.67,.83].map(t=>ln([P(61+43*t,90+87*t),P(80+48*t,90+87*t)],"#c3beb5",.8)).join("")}
 if(lv>4)s+=terr()+wfence();
 if(lv>3)s+=kabu(10,30,1.050,"d")+kabu(156,16,1.050,"d");
 s+=H[hi].f(lv);
 if(lv>4)s+=bench();
 if(lv>3)s+=bush(14,99,.5,"s")+gr(24,100,.8)+rock(33,100,.8)+gr(41,100,.7,"#c9b26a")+rock(48,101,.6);
 if(lv<2)s+=[[96,118],[104,122],[100,112]].map(([x,y])=>box(x,y,0,14,3,3,WD)).join("");
 if(lv>2)s+=gate();if(wt)s+=pool(112,132,46,38);
 if(lv>3)s+=gr(104,121,.7)+rock(136,121,.8)+gr(144,121,.9,"#c9b26a")+rock(61,106,.9)+gr(66,116,.9)+(H[hi].k==="hiraya"?kabu(65,130,1.050,"g"):H[hi].k==="hanhira"?kabu(65,130,1.050,"d"):kabu(65,130,1.100,"r"))+rock(77,137,.9)+gr(62,142,.9)+bush(64,152,.6,"s")+gr(84,154,.9,"#c9b26a")+rock(66,166,1)+gr(76,168,.8);
 if(lv>4)s+=lamp(92,130)+lamp(108,158)+(wt?"":fls(150,128,9,14))+kabu(171,134,1.050,"g")+bush(166,160,.65,"s")+(wt?"":rock(150,158,.9)+gr(158,166,.9));
 return s}
const glow=(x,y,z,rx,ry=rx,o=.9)=>{const p=P(x,y,z);return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${rx}" ry="${ry}" fill="url(#ig-gl)" opacity="${o}"/>`};
const ND=`<linearGradient id="ig-nb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1e2c52"/><stop offset="1" stop-color="#4b6088"/></linearGradient><linearGradient id="ig-pl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d2c5b6"/><stop offset="1" stop-color="#c0b2a2"/></linearGradient><linearGradient id="ig-pr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a99b8c"/><stop offset="1" stop-color="#968879"/></linearGradient><radialGradient id="ig-gl"><stop stop-color="#ffdf96"/><stop offset=".45" stop-color="#ffb84f" stop-opacity=".5"/><stop offset="1" stop-color="#ff9d2e" stop-opacity="0"/></radialGradient>`;
const dark=(q,h)=>`${q}<path d="M190 172L370 262V304L190 394 10 304V262Z" transform="translate(0 -92)" fill="none"/><g style="mix-blend-mode:multiply"><rect x="-900" y="-100" width="2200" height="700" fill="#8a99d2" opacity=".7"/></g><g style="mix-blend-mode:screen">${[glow(75,46,14,40,32),glow(66,88,12,32,24),glow(65,130,16,28,36),glow(75,60,24,20,26),glow(36,98,8,34,24),glow(122,118,8,38,18),glow(93,131,5,18,12),glow(109,159,5,18,12),glow(171,134,14,24,32),glow(118,78,12,18,20),glow(127,28,26,22,16),glow(148,68,8,26,20),glow(10,30,16,20,30),glow(156,16,16,20,28)].join("")}</g>`;

/* ---- 建て替えの現場 ---- */
const soil=()=>{let s=pg([[4,4],[176,4],[176,176],[4,176]].map(p=>P(...p)),"#d3b48a","#a98a62",.8);for(let i=0;i<60;i++){const p=P(8+rnd()*164,8+rnd()*164);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${1+rnd()*1.600}" ry=".8" fill="${i%2?"#bb9a6e":"#e6cda8"}"/>`}return s};
// 仮囲い（奥の2辺は白い鋼板、手前は低い柵）
const kakoi=()=>{let s="";for(let i=0;i<12;i++)s+=pg(fx(5,175-i*14.200,0,14.200,24),i%2?"#dfe3e6":"#eef1f3",O,.7);for(let i=0;i<12;i++)s+=pg(fy(5+i*14.200,5,0,14.200,24),i%2?"#f3f5f6":"#fff",O,.7);return s+pg(fx(5,175,20,170.400,4),"#4d9a63",O,.6)+pg(fy(5,5,20,170.400,4),"#5fb277",O,.6)};
const bari=(x,y,f)=>{const q=(t,z)=>f?P(x,y-t,z):P(x+t,y,z);let s=ln([q(1,0),q(1,11)],"#7d8790",1.500)+ln([q(19,0),q(19,11)],"#7d8790",1.500)+pg([q(0,6),q(20,6),q(20,10),q(0,10)],"#ffd23f",O,.7);for(let i=0;i<4;i++)s+=pg([q(1.500+i*5,6),q(4+i*5,6),q(5.500+i*5,10),q(3+i*5,10)],"#3a3637","none");return s};
const baris=()=>[8,30,52,74].map(x=>bari(x,172)).join("")+[172,150,128,106,84,62].map(y=>bari(172,y,1)).join("");
const cone=(x,y)=>{const[a,b]=P(x,y).map(Number);return `<ellipse cx="${a}" cy="${b}" rx="4.200" ry="2.100" fill="#d9532c" stroke="${O}" stroke-width=".7"/><path d="M${a-2.700} ${b-.5}L${a-.7} ${b-9.500}h1.400L${a+2.700} ${b-.5}z" fill="#f2703d" stroke="${O}" stroke-width=".7"/><path d="M${a-1.800} ${b-4}h3.600l-.5-2.300h-2.600z" fill="#fff"/>`};
const pile=(x,y,n,c,s=1)=>Array.from({length:n},(_,i)=>{const u=(rnd()-.5)*26*s,v=(rnd()-.5)*16*s;return[x+u,y+v,Math.max(0,8*s-Math.abs(u)*.45-Math.abs(v)*.5)]}).sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]).map(([a,b,z],i)=>box(a,b,z,3+rnd()*4,2+rnd()*3,2+rnd()*1.500,c[i%c.length])).join("");
const arm=(pts,w,c)=>ln(pts,O,w+1.900)+ln(pts,c,w);
const YL=["#ffd35a","#f7b52c","#d18f1a"];
// 重機。kind 1=ショベル 2=クレーン
function kiki(x,y,k){let s=sh(x+11,y+9,22,10)+box(x,y,0,24,5,5,["#6a6668","#4a4748","#343233"])+box(x,y+12,0,24,5,5,["#6a6668","#4a4748","#343233"]);const up=box(x+2,y+1,5.500,20,15,8,YL)+box(x+3,y+9,13.500,9,7,9,["#ffe08a","#bfe0ee","#8fb9cc"]);
 if(k==1){const a=P(x+4,y+4,13),b=P(x-16,y+2,38),c=P(x-32,y+2,20);return s+arm([a,b],4,"#f7b52c")+arm([b,c],3,"#ffc84a")+`<path d="M${+c[0]-5} ${+c[1]-1}l9 1q1 8-6 9-5-1-6-5z" fill="#5a5658" stroke="${O}" stroke-width=".9"/>`+up}
 const a=P(x+12,y+4,14),b=P(x-30,y-14,116),h=P(x-30,y-14,88);return s+up+arm([a,b],3.400,"#f7b52c")+ln([a,b],"#c98a14",.8,'stroke-dasharray="3 3"')+ln([b,h],"#4a4748",.9)+box(x-44,y-15,82,28,2.400,2.400,WD)+ln([h,P(x-40,y-14,84)],"#4a4748",.7)+ln([h,P(x-20,y-14,84)],"#4a4748",.7)}
// 壊している途中の家
// 基礎（家Bと同じ形）
const VOL=[[26,12,90,32,37],[18,50,38,46,31],[56,72,38,14,26],[94,50,24,36,28]];
const CN=["#e3e2de","#cbcac5","#a6a5a0"];
function kiso2(VV,rebar=1){let s=VV.map(([x,y,w,d])=>pg(flat(x-6,y-6,w+12,d+12,0),"#bd9a6c","none")).join("");s+=VV.filter(v=>v[4]<56||VV.length<2).map(([x,y,w,d])=>{let q=box(x,y,0,w,d,3,CN);const H=5.500,t=3;q+=box(x,y,3,w,t,H,CN)+box(x,y+t,3,t,d-2*t,H,CN);const n=Math.max(1,Math.round(w/24));for(let i=1;i<n;i++)q+=box(x+w*i/n,y+t,3,t,d-2*t,H,CN);q+=box(x+w-t,y+t,3,t,d-2*t,H,CN)+box(x,y+d-t,3,w,t,H,CN);if(rebar)for(let i=0;i<w-4;i+=8)q+=ln([P(x+2+i,y+d-1.500,8.500),P(x+2+i,y+d-1.500,12)],"#6d6a6b",1);return q}).join("");return s}
// 建て方（木の骨組み）
const st=(x,y,z,w,d,h)=>{const c=["#efc48e","#dba566","#b27c42"];return pg(fy(x,y+d,z,w,h),c[1],O,.55)+pg(fx(x+w,y+d,z,d,h),c[2],O,.55)+pg(flat(x,y,w,d,z+h),c[0],O,.55)};
function hone2(VV,kb=1){let s=kb?kiso2(VV,0):"";for(const[x,y,w,d,h]of VV){const nx=Math.round(w/15),ny=Math.max(1,Math.round(d/15)),z=kb?8.500:0,B=2.200,a=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)if(!i||!j||i==nx||j==ny||(i%2==0&&j%2==0))a.push([x+(w-B)*i/nx,y+(d-B)*j/ny]);a.sort((p,q)=>p[0]+p[1]-q[0]-q[1]);
  s+=st(x,y,z,w,B,1.500)+st(x,y,z,B,d,1.500);for(const[u,v]of a)s+=st(u,v,z,B,B,h-z);s+=st(x+w-B,y,z,B,d,1.500)+st(x,y+d-B,z,w,B,1.500);
  // 筋かい
  s+=ln([P(x+2,y+d,z+1),P(x+w/nx,y+d,h-1)],"#c08a50",1.700)+ln([P(x+w-2,y+d,z+1),P(x+w-w/nx,y+d,h-1)],"#c08a50",1.700);
  s+=st(x,y,h,w,B,3)+st(x,y+B,h,B,d-B,3);for(let i=1;i<nx;i++)s+=st(x+(w-B)*i/nx,y+B,h,B,d-B,2.500);s+=st(x+w-B,y+B,h,B,d-B,3)+st(x,y+d-B,h,w,B,3);
  if(h>36||VV.length<2)for(let i=0;i<=11;i++)s+=st(x-3+(w+4)*i/11,y-5,h+3,1.500,d+10,1.800)}return s}
// 足場と飛散防止シート
function ashiba2(X,Y,X1,Y1,H){const pipe=(q,n,m)=>{let s="";for(let i=0;i<=n;i++)s+=ln([q(i/n,0),q(i/n,H+4)],"#6f7a84",1.400);for(let j=1;j<=m;j++)s+=ln([q(0,H*j/m),q(1,H*j/m)],"#8b97a1",1.100);return s},f=(t,z)=>P(X+(X1-X)*t,Y1,z),g=(t,z)=>P(X1,Y1-(Y1-Y)*t,z);
 const sheet=(q,n,c)=>{let s="";for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;s+=`<path d="M${q(a+.004,2).join(" ")}L${q(b-.004,2).join(" ")}L${q(b-.004,H).join(" ")}Q${q((a+b)/2,H-2.500).join(" ")} ${q(a+.004,H).join(" ")}Z" fill="${c}" opacity=".86" stroke="#7f95a6" stroke-width=".7"/>`;s+=ln([q((a+b)/2,5),q((a+b)/2,H-5)],"#fff",1.600,'opacity=".28"')+[H/3,H*2/3].map(z=>ln([q(a,z),q(b,z)],"#8fa5b5",.7,'opacity=".7"')).join("")}return s};
 const c=P(X+36,Y1,36);return sheet(f,6,"#d3e2ec")+sheet(g,5,"#b3c7d5")+pipe(f,6,3)+pipe(g,5,3)+`<g transform="translate(${c[0]} ${c[1]}) skewY(26.565)"><rect x="-1" y="-15" width="42" height="19" fill="#fff" stroke="${O}" stroke-width=".8"/><text x="20" y="-2.600" text-anchor="middle" font-size="8.500" letter-spacing="1" font-family="Georgia,serif" fill="#3c3a3b">ARRCH</text></g>`}
const bd=(x,y)=>pg(fy(x,y,3,24,15),"#fff")+pg(fy(x,y,14,24,4),"#4d9a63",O,.7)+ln([P(x+3,y,10.500),P(x+20,y,10.500)],"#9aa0a5",1)+ln([P(x+3,y,7),P(x+15,y,7)],"#9aa0a5",1)+ln([P(x+3,y,0),P(x+3,y,3)],O,1.300)+ln([P(x+21,y,0),P(x+21,y,3)],O,1.300);
const lum=(x,y)=>[0,1,2].map(i=>[0,1,2].map(j=>st(x,y+j*4,i*3,26,3.400,2.600)).join("")).join("");

/* ---- 使い回す部品 ---- */
const mv = (dx, dy, q) => `<g transform="translate(${dx - dy} ${(dx + dy) / 2})">${q}</g>`;
const quad = a => a.map(p => P(...p));
// 切妻の家。棟は x の向き。o: 壁の色 wl/wr、屋根 rf=[面,線,端,厚み]、窓 fw/sw=[横,高さ,幅,丈,分け,明かり]、扉 dr=[横,色]
function gable(x, y, w, d, h, rise, o = {}) {
  const x1 = x + w, y1 = y + d, ym = y + d / 2, R = h + rise, e = o.e ?? 6, b = o.b ?? 5, [f, l, g, k] = o.rf || ["url(#ig-rf)", "#b9532c", "#c9613a", "#b4532d"], E = h - 4, yE = y1 + e, xa = x - e, xb = x1 + e;
  let s = shp([[x1, y1], [x1 + 20, y1 - 4], [x1 + 20, y - 6], [x1, y]], .22) + shp([[x, y1], [x1, y1], [x1 + 10, y1 + 8], [x + 6, y1 + 8]], .16);
  if (b) s += box(x - 1.5, y - 1.5, 0, w + 3, d + 3, b, ["#cfc6b8", "#c9bfb0", "#a89d8e"]);
  s += pg(fy(x, y1, b, w, h - b), o.wl || "url(#ig-wl)") + pg([P(x1, y1, b), P(x1, y, b), P(x1, y, h), P(x1, ym, R - 2), P(x1, y1, h)], o.wr || "url(#ig-wr)");
  if (o.pl) { for (let i = 1; i < w / 5; i++) s += ln([P(x + i * 5, y1, b), P(x + i * 5, y1, h)], o.pl, .8); for (let i = 1; i < d / 5; i++) s += ln([P(x1, y1 - i * 5, b), P(x1, y1 - i * 5, h + (rise - 3) * (1 - Math.abs(i * 5 - d / 2) / (d / 2)))], o.pl, .8); }
  if (o.lo) for (let z = b + 5; z < h; z += 5) s += ln([P(x, y1, z), P(x1, y1, z)], o.lo, 1) + ln([P(x1, y1, z), P(x1, y, z)], o.lo, 1);
  if (o.br) { s += pg(fy(x, y1, b, w, 10), "#d08a63") + pg(fx(x1, y1, b, d, 10), "#ab6a48"); for (let r = 0; r < 3; r++) { s += ln([P(x, y1, b + r * 3.4), P(x1, y1, b + r * 3.4), P(x1, y, b + r * 3.4)], "#f0cdb4", .7); for (let i = r % 2 ? 4 : 0; i < w; i += 8) s += ln([P(x + i, y1, b + r * 3.4), P(x + i, y1, b + r * 3.4 + 3.4)], "#f0cdb4", .7); } }
  if (o.bk) for (let z = b + 3.5, r = 0; z < h; z += 3.5, r++) { s += ln([P(x, y1, z), P(x1, y1, z), P(x1, y, z)], "#f0cdb4", .6, 'opacity=".7"'); for (let i = r % 2 ? 5 : 0; i < w; i += 10) s += ln([P(x + i, y1, z), P(x + i, y1, Math.min(h, z + 3.5))], "#f0cdb4", .6, 'opacity=".7"'); for (let i = r % 2 ? 5 : 0; i < d; i += 10) s += ln([P(x1, y1 - i, z), P(x1, y1 - i, Math.min(h, z + 3.5))], "#e0b096", .6, 'opacity=".6"'); }
  for (const v of o.fw || []) s += win(0, x + v[0], y1, v[1], v[2], v[3], v[4], v[5]) + (v[6] ? box(x + v[0] - 1, y1, v[1] - 4, v[2] + 2, 3, 3, WD) + fls_(x + v[0], y1 + 2, v[1] - 1, v[2]) : "");
  for (const v of o.sw || []) s += win(1, x1, y1 - v[0], v[1], v[2], v[3], v[4], v[5]);
  if (o.dr) { const q = x + o.dr[0], c = o.dr[1]; s += pg(fy(q, y1, b, 13, 22), c) + ln([P(q + 4.3, y1, b + 1), P(q + 4.3, y1, b + 21)], "#6b4426", .8, 'opacity=".6"') + ln([P(q + 8.6, y1, b + 1), P(q + 8.6, y1, b + 21)], "#6b4426", .8, 'opacity=".6"') + `<circle cx="${P(q + 11, y1, b + 10)[0]}" cy="${P(q + 11, y1, b + 10)[1]}" r="1" fill="#ffd34d"/>`; if (b) s += box(q - 3, y1, 0, 19, 9, b * .7, ["#e6dfd3", "#d3cabc", "#b5aa9b"]); if (o.aw) { s += pg([P(q - 4, y1, b + 28), P(q + 17, y1, b + 28), P(q + 18, y1 + 8, b + 23), P(q - 5, y1 + 8, b + 23)], "#fff"); for (let i = 0; i < 3; i++) s += pg([P(q - 4 + i * 7, y1, b + 28), P(q - .5 + i * 7, y1, b + 28), P(q - 1.2 + i * 7.6, y1 + 8, b + 23), P(q - 5 + i * 7.6, y1 + 8, b + 23)], o.aw, "none"); } }
  s += o.mid || "";
  s += pg([P(xb, yE, E), P(xb, ym, R + 1), P(xb, y - e, E), P(xb, y - e, E - 4), P(xb, ym, R - 3.5), P(xb, yE, E - 4)], k) + pg([P(xa, yE, E), P(xb, yE, E), P(xb, ym, R + 1), P(xa, ym, R + 1)], f) + pg([P(xa, yE, E), P(xb, yE, E), P(xb, yE, E - 4), P(xa, yE, E - 4)], g);
  const rp = (u, v) => P(xa + (xb - xa) * u, yE + (ym - yE) * v, E + (R + 1 - E) * v), nr = o.nr || 7, nc = o.nc || 11;
  if (o.rs === "v") { for (let c = 1; c < nc; c++) s += ln([rp(c / nc, 0), rp(c / nc, 1)], l, .8); } else { for (let r = 1; r < nr; r++) s += ln([rp(0, r / nr), rp(1, r / nr)], l, .9, 'opacity=".8"'); for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const u = (c + (r % 2 ? .5 : 1)) / nc; if (u < 1) s += ln([rp(u, r / nr), rp(u, (r + 1) / nr)], l, .7, 'opacity=".55"'); } }
  s += ln([rp(0, 1), rp(1, 1)], o.rg || "#f7a276", 2);
  if (o.pt) for (const [u, v, c] of o.pt) s += pg([rp(u, v), rp(u + .16, v + .03), rp(u + .15, v + .3), rp(u - .01, v + .26)], c, O, .8);
  if (o.ch) s += box(x + o.ch, ym + 1, R - 12, 11, 10, 25, ["#d8cfc4", "#c9b9a8", "#a08e7e"]) + box(x + o.ch - 1.5, ym - .5, R + 13, 14, 13, 4, ["#efe7dc", "#d9cdbf", "#b3a595"]);
  return s;
}
const fls_ = (x, y, z, w) => Array.from({ length: Math.round(w / 4) }, (_, i) => { const p = P(x + 2 + i * 4, y, z); return `<circle cx="${p[0]}" cy="${p[1]}" r="2.200" fill="${["#f58ea6", "#ffd34d", "#fff"][i % 3]}" stroke="#5d8f3f" stroke-width=".8"/>`; }).join("");
// 高さの途中から始まる塗り壁の箱
function vz(x, y, z, w, d, h, c) { return pg(fy(x, y + d, z, w, h - z), c[1]) + pg(fx(x + w, y + d, z, d, h - z), c[2]) + box(x - .7, y - .7, h, w + 1.4, d + 1.4, 2, DK) + pg(flat(x + 1.8, y + 1.8, w - 3.6, d - 3.6, h + 2), "#8d8a8a", O, .6); }
const slats = (f, a, b, z, w, h, n) => { let s = pg(f ? fx(a, b, z, w, h) : fy(a, b, z, w, h), f ? "#8a5a32" : "#b67a45"); for (let i = 1; i < n; i++) { const t = w * i / n; s += ln(f ? [P(a, b - t, z), P(a, b - t, z + h)] : [P(a + t, b, z), P(a + t, b, z + h)], f ? "#5f3b1f" : "#80502b", 1); } return s; };
const wfence2 = (a, b, y) => { let s = ln([P(a, y, 5), P(b, y, 5)], "#a9793f", 2.2) + ln([P(a, y, 10), P(b, y, 10)], "#a9793f", 2.2); for (let i = a; i <= b; i += 9) s += box(i, y, 0, 3, 2, 13, ["#e0b078", "#cf9a5f", "#99683a"]); return s; };
const hatake = (x, y) => { let s = pg(flat(x, y, 40, 30, 0), "#9b7350", "#6f4f34", .8); for (let j = 0; j < 4; j++) { s += pg(flat(x + 2, y + 2.5 + j * 7, 36, 4, 1), "#b98c62", "#7d5b3c", .6); for (let i = 0; i < 6; i++) { const [a, b] = P(x + 5 + i * 6, y + 4.5 + j * 7, 1).map(Number); s += j % 2 ? `<path d="M${a} ${b}q-5-2-5-6 4 0 5 5 1-5 5-5 0 4-5 6z" fill="#74b450" stroke="#3f7f3a" stroke-width=".7"/>` : `<circle cx="${a}" cy="${b - 2}" r="3" fill="#8cc864" stroke="#4d8a3c" stroke-width=".7"/><circle cx="${a - .8}" cy="${b - 3}" r="1.200" fill="#c5e79a"/>`; } } return s; };
const stump = (x, y) => { const [a, b] = P(x, y).map(Number); return sh(x, y, 8, 4) + `<path d="M${a - 6.5} ${b - 6}v6q6.500 4.500 13 0v-6z" fill="#a8764b" stroke="${O}" stroke-width=".9"/><ellipse cx="${a}" cy="${b - 6}" rx="6.500" ry="3.300" fill="#e3bd8c" stroke="${O}" stroke-width=".9"/><ellipse cx="${a}" cy="${b - 6}" rx="3" ry="1.500" fill="none" stroke="#b98d5e" stroke-width=".7"/>`; };
const brick = a => { let s = ""; for (let i = 0; i < a.length; i++) { const [x, y] = a[i]; for (const [u, v] of [[0, 0], [6, 0], [12, 0], [-3, 4], [3, 4], [9, 4]]) s += pg(flat(x + u, y + v, 5.4, 3.4, 0), ["#cf8b66", "#c07650", "#dc9f7c"][(i + u) % 3 < 0 ? 0 : Math.abs(i + u) % 3], "#8d5538", .5); } return s; };
const hedge = (x, y, w, d) => box(x, y, 0, w, d, 10, ["#9fd070", "#74b04f", "#538a3b"]) + Array.from({ length: Math.round(w * d / 26) }, () => { const p = P(x + 2 + rnd() * (w - 4), y + 1 + rnd() * (d - 2), 10); return `<circle cx="${p[0]}" cy="${p[1]}" r="1.500" fill="#c9eaa0" opacity=".8"/>`; }).join("");
const car = (x, y) => { const w = (a, b) => { const p = P(a, b, 3); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3.200" ry="4" fill="#3a3637" stroke="${O}" stroke-width=".7"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="1.300" ry="1.700" fill="#c9c6c1"/>`; }, C = ["#f7f5f0", "#e6e1d8", "#bdb5a8"]; return shp([[x + 22, y + 40], [x + 28, y + 36], [x + 28, y], [x + 22, y]]) + box(x, y, 3, 22, 40, 7, C) + box(x + 2, y + 9, 10, 18, 22, 7, C) + pg(fy(x + 3.5, y + 31, 10.8, 15, 5.4), "#9fd0e6", O, .6) + pg(fx(x + 20, y + 29, 10.8, 18, 5.2), "#7fb0c9", O, .6) + ln([P(x + 20, y + 20, 10.8), P(x + 20, y + 20, 16)], "#e6e1d8", 1.4) + pg(fy(x + 1.5, y + 40, 6, 4, 2.4), "#ffe08a", O, .5) + pg(fy(x + 16.500, y + 40, 6, 4, 2.4), "#ffe08a", O, .5) + w(x + 22, y + 8) + w(x + 22, y + 32); };
const carport = (x, y, w, d) => { const p = (a, b) => box(a, b, 0, 2, 2, 30, DK); return [p(x, y), p(x, y + d - 2), "", p(x + w - 2, y), "§", p(x + w - 2, y + d - 2), box(x - 2, y - 2, 30, w + 4, d + 4, 2.4, ["rgba(198,214,222,.88)", "#6a7178", "#4d5359"])]; };
const pool = (x, y, w, d) => box(x - 3, y - 3, 0, w + 6, d + 6, 2.4, CC) + pg(flat(x, y, w, d, 2.4), "url(#ig-wt)", "#4e7f96", .8) + [[.2, .3, .25], [.5, .6, .3], [.3, .8, .2], [.65, .2, .2]].map(([a, b, c]) => ln([P(x + w * a, y + d * b, 2.4), P(x + w * (a + c), y + d * b, 2.4)], "#fff", 1.2, 'opacity=".65"')).join("");
const barrel = (x, y) => { const [a, b] = P(x, y).map(Number); return sh(x, y, 7, 3) + `<path d="M${a - 5} ${b - 11}q-2 5.500 0 11 5 3 10 0 2-5.500 0-11z" fill="#b67a45" stroke="${O}" stroke-width=".9"/><ellipse cx="${a}" cy="${b - 11}" rx="5" ry="2.400" fill="#8fc7dd" stroke="${O}" stroke-width=".9"/><path d="M${a - 6} ${b - 3.500}q6 3 12 0M${a - 6} ${b - 7.500}q6 3 12 0" fill="none" stroke="#6b6668" stroke-width="1.100"/>`; };

/* ---- 9軒の家 ---- */
const hut = () => gable(46, 42, 46, 38, 24, 17, { b: 0, wl: "#c39a6c", wr: "#9a7348", pl: "#7d5a37", e: 5, rf: ["#a98a5f", "#7c6240", "#8d7048", "#7a5f3c"], rs: "v", nc: 9, rg: "#c9ad82", pt: [[.12, .2, "#cf8b66"], [.55, .45, "#8fa7b5"], [.72, .1, "#d9c08f"]], fw: [[29, 9, 10, 9, 2, 1]], sw: [[13, 9, 10, 9, 2]], dr: [8, "#8d6238"] });
const kigoya = () => gable(38, 34, 62, 48, 28, 24, { b: 3, wl: "#d9a465", wr: "#b17d43", lo: "#946534", rf: ["#7d9a5f", "#5d7845", "#6a8650", "#55703f"], rg: "#a5c084", nr: 6, nc: 10, fw: [[6, 11, 14, 12, 2, 1], [44, 11, 13, 12, 2, 1]], sw: [[20, 11, 13, 12, 2], [30, 32, 10, 9, 2, 1]], dr: [26, "#8d5a30"], ch: 44 });
const taile = () => gable(34, 30, 68, 52, 32, 27, { b: 4, wl: "#fdf3e0", wr: "#dccbb0", br: 1, rf: ["#4fa6a0", "#2f7f7b", "#3c8f8a", "#2f7672"], rg: "#8fd0c8", nr: 7, nc: 12, fw: [[7, 17, 13, 12, 2, 1, 1], [48, 17, 13, 12, 2, 1, 1]], sw: [[20, 17, 14, 13, 2, 1], [44, 17, 14, 13, 2], [31, 38, 10, 10, 2, 1]], dr: [27, "#c9603f"], aw: "#ef8f6b", ch: 50 });
const akai = () => mv(4, 8, cottage());
const nikai = () => gable(26, 18, 80, 50, 55, 20, { b: 4, e: 6, wl: "#fbf8f1", wr: "#d5cec2", rf: ["#56657d", "#3e4b60", "#485670", "#3a465a"], rg: "#7f8fa8", nr: 6, nc: 13, fw: [[7, 13, 22, 15, 3, 1], [8, 38, 16, 12, 2, 1], [56, 14, 14, 13, 2]], sw: [[18, 13, 15, 14, 2, 1], [42, 13, 14, 14, 2], [18, 38, 14, 12, 2], [42, 38, 14, 12, 2, 1]], dr: [35, "#a5683a"],
  mid: slats(0, 60, 68, 30, 40, 22, 14) + win(0, 66, 68, 35, 26, 15, 3, 1) + box(58, 68, 27, 44, 13, 2.4, ["#e6e1d8", "#cfc8bc", "#a9a195"]) + pg(fx(102, 81, 29.4, 13, 9), "#c9d6dc", O, .7) + pg(fy(58, 81, 29.4, 44, 9), "#e9f0f3", O, .7) + ln([P(58, 81, 38.4), P(102, 81, 38.4), P(102, 68, 38.4)], "#4d5a70", 1.8) + box(58, 78, 0, 2.6, 2.6, 27, ["#e6e1d8", "#cfc8bc", "#a9a195"]) + box(99, 78, 0, 2.6, 2.6, 27, ["#e6e1d8", "#cfc8bc", "#a9a195"]) });
// ARRCHの平屋。濃い灰色の塗り壁と、低く長い屋根
const PD = ["#7a7676", "url(#ig-dl)", "url(#ig-dr)"];
function hiraya() {
  let s = shp([[118, 50], [138, 46], [138, 16], [118, 10]], .24) + shp([[92, 88], [104, 88], [100, 96], [92, 94]], .16);
  s += vol(20, 14, 98, 36, 26, PD) + win(0, 58, 50, 2.5, 54, 21, 4, 1) + win(1, 118, 40, 14, 24, 7, 3, 1);
  s += box(14, 8, 29, 110, 47, 1.6, WD) + box(14, 8, 30.6, 110, 47, 2.6, DK) + pg(flat(14, 8, 110, 47, 33.2), "url(#ig-mr)") + lines(t => [P(14 + 110 * t, 8, 33.2), P(14 + 110 * t, 55, 33.2)], 15, "#4a484a");
  s += box(54, 50, 0, 66, 23, 3, ["#d8a56f", "#b67d49", "#93602f"]) + lines(t => [P(54, 50 + 23 * t, 3), P(120, 50 + 23 * t, 3)], 6, "#a56c3b", .7);
  s += vol(18, 50, 36, 44, 25, PD); for (let i = 0; i < 8; i++) { const x = 21 + rnd() * 26, z = 5 + rnd() * 16; s += ln([P(x, 94, z), P(x + 3 + rnd() * 5, 94, z + rnd() * 2 - 1)], "#fff", 1, 'opacity=".12"'); }
  s += pg(fy(54, 82, 0, 40, 22), "#b8753d") + slats(0, 74, 82, 0, 20, 22, 9) + pg(fy(58, 82, 0, 14, 20), "#7d4b25") + ln([P(70, 82, 6), P(70, 82, 15)], "#e8c98a", 1.4) + box(54, 82, 0, 40, 8, 2, ["#e4e0d9", "#cfcac2", "#a9a49c"]) + pg(fx(94, 82, 0, 9, 22), "#5a5757");
  return s + box(53, 72, 22, 43, 16, 1.6, WD) + box(53, 72, 23.6, 43, 16, 2.4, DK) + pg(flat(53, 72, 43, 16, 26), "#777475");
}
// デザイナーズ邸宅。コンクリートと木の格子の2階、ガラスの広間、水盤
function teitaku(lv) {
  let s = shp([[120, 90], [142, 82], [142, 14], [120, 8]], .24) + shp([[94, 92], [120, 90], [130, 97], [100, 99]], .16);
  s += vol(16, 10, 104, 34, 29, CC) + win(0, 58, 44, 2.5, 34, 23, 4, 1) + win(1, 120, 36, 6, 24, 20, 3, 1);
  s += vz(36, 6, 31, 70, 32, 56, PD) + slats(0, 38, 38, 33, 30, 21, 15) + win(0, 72, 38, 33, 31, 19, 3, 1) + win(1, 106, 32, 35, 22, 15, 3, 1);
  s += box(30, 0, 58, 82, 44, 1.6, WD) + box(30, 0, 59.6, 82, 44, 2.6, DK) + pg(flat(30, 0, 82, 44, 62.2), "url(#ig-mr)") + lines(t => [P(30 + 82 * t, 0, 62.2), P(30 + 82 * t, 44, 62.2)], 12, "#4a484a");
  s += pg(flat(56, 44, 38, 28, 0), "#d9d5ce") + lines(t => [P(56 + 38 * t, 44), P(56 + 38 * t, 72)], 5, "#b5afa6");
  s += vol(16, 46, 40, 52, 28); if (lv > 3) s += kabu(75, 60, .95, "g");
  s += pg(fy(56, 82, 0, 40, 25), CC[1]) + lines(t => [P(56, 82, 25 * t), P(96, 82, 25 * t)], 8, "#aaa8a1") + pg(fy(58, 82, 0, 16, 22), "#a9683a") + lines(t => [P(58 + 16 * t, 82, 0), P(58 + 16 * t, 82, 22)], 8, "#7d4b25") + ln([P(71.500, 82, 6), P(71.500, 82, 17)], "#e8c98a", 1.6) + box(56, 82, 0, 40, 8, 2, ["#e4e0d9", "#cfcac2", "#a9a49c"]);
  s += box(54, 68, 25, 44, 22, 1.6, WD) + box(54, 68, 26.6, 44, 22, 2.4, DK) + pg(flat(54, 68, 44, 22, 29), "#777475");
  s += vol(96, 46, 26, 42, 25, PD) + win(0, 99, 88, 3, 20, 19, 2, 1) + win(1, 122, 84, 3, 34, 19, 4, 1);
  return s;
}

/* 足した6軒 */
const wara = () => gable(50, 46, 42, 36, 22, 25, { b: 0, wl: "#e9cd84", wr: "#c2a157", pl: "#b08d42", e: 7, rf: ["#e0bd62", "#ad8a3a", "#c7a24a", "#a8883f"], rs: "v", nc: 15, rg: "#f4dc9a", fw: [[27, 8, 8, 8, 2, 1]], sw: [[12, 8, 8, 8, 2]], dr: [7, "#9a7440"] });
function trailer() {
  const x = 32, y = 50, w = 78, d = 32, x1 = x + w, y1 = y + d, wh = (a, b) => { const p = P(a, b, 4); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4.600" ry="5.600" fill="#3a3637" stroke="${O}" stroke-width=".9"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="2.500" fill="#d9d5ce"/>`; };
  return shp([[x1, y1], [x1 + 14, y1 - 4], [x1 + 14, y - 2], [x1, y]], .22) + ln([P(x - 12, y + 16, 6), P(x, y + 16, 6)], O, 3) + pg(fy(x, y1, 4, w, 5), "#6b6668") + pg(fx(x1, y1, 4, d, 5), "#4d4a4c") + box(x, y, 8, w, d, 27, ["#f5f1e8", "#fbf6ea", "#d9d0bf"]) + pg(fy(x, y1, 8, w, 9), "#6fc0b8") + pg(fx(x1, y1, 8, d, 9), "#4d9a93") + ln([P(x, y1, 18.500), P(x1, y1, 18.500), P(x1, y, 18.500)], "#ef8f6b", 1.500) + box(x - 1.5, y - 1.5, 35, w + 3, d + 3, 2.4, ["#fffdf6", "#e6dfd0", "#bfb6a5"]) + box(x + 46, y + 8, 37.4, 14, 10, 4, ["#e6e1d8", "#cfc8bc", "#a9a195"]) + win(0, x + 6, y1, 20, 18, 10, 2, 1) + win(0, x + 50, y1, 20, 20, 10, 3, 1) + win(1, x1, y1 - 8, 19, 16, 11, 2, 1) + pg(fy(x + 31, y1, 9, 11, 23), "#ef8f6b") + pg(fy(x + 33, y1, 21, 7, 8), "#a9d4ea", O, .6) + box(x + 29, y1, 0, 15, 7, 4, WD) + wh(x + 20, y1 + 1) + wh(x + 62, y1 + 1) + pg([P(x + 4, y1, 34), P(x + 45, y1, 34), P(x + 47, y1 + 12, 28), P(x + 2, y1 + 12, 28)], "#fff8ea") + [0, 1, 2, 3].map(i => pg([P(x + 4 + i * 10.5, y1, 34), P(x + 9 + i * 10.5, y1, 34), P(x + 8 + i * 11.6, y1 + 12, 28), P(x + 2 + i * 11.6, y1 + 12, 28)], "#6fc0b8", "none")).join("");
}
const renga = () => gable(30, 26, 76, 54, 38, 30, { b: 4, wl: "#d48463", wr: "#ab6147", bk: 1, rf: ["#6f6a72", "#524d56", "#5d5861", "#4a464e"], rg: "#97929b", nr: 7, nc: 12, fw: [[7, 17, 14, 15, 2, 1, 1], [54, 17, 14, 15, 2, 1, 1]], sw: [[21, 17, 14, 14, 2, 1], [45, 17, 14, 14, 2], [32, 42, 11, 11, 2, 1]], dr: [31, "#3f6b52"], aw: "#3f6b52", ch: 56 });
const shoji = (x, y, z, w, h, n) => pg(fy(x, y, z, w, h), "url(#ig-lit)") + lines(t => [P(x + w * t, y, z), P(x + w * t, y, z + h)], n, "#8a6238", .9) + [.33, .66].map(t => ln([P(x, y, z + h * t), P(x + w, y, z + h * t)], "#8a6238", .7)).join("");
const wafuu = () => gable(26, 26, 86, 50, 29, 23, { b: 4, e: 11, wl: "#faf5e8", wr: "#d9cfba", rf: ["#6c7580", "#4c545e", "#59616b", "#474e57"], rg: "#98a2ad", nr: 6, nc: 17, sw: [[19, 14, 16, 11, 3, 1]], mid: pg(fy(26, 76, 4, 86, 8), "#8a6238") + pg(fx(112, 76, 4, 50, 8), "#694a29") + shoji(30, 76, 6, 34, 18, 6) + shoji(70, 76, 6, 16, 18, 2) + slats(0, 90, 76, 4, 18, 20, 8) + box(28, 76, 0, 40, 9, 5, ["#d8a56f", "#b67d49", "#93602f"]) + box(72, 76, 0, 14, 7, 3, CC) });
const PW = ["#fff", "url(#ig-ww)", "url(#ig-wz)"];
function shiro() {
  let s = shp([[108, 72], [130, 66], [130, 14], [108, 12]], .22) + shp([[24, 72], [108, 72], [116, 79], [32, 79]], .14);
  s += vol(24, 16, 84, 56, 28, PW) + win(0, 30, 72, 3, 34, 21, 3, 1) + slats(0, 70, 72, 2.5, 24, 24, 11) + pg(fy(75, 72, 2.5, 13, 21), "#5a4030") + ln([P(86, 72, 8), P(86, 72, 17)], "#e8c98a", 1.3) + win(1, 108, 60, 12, 26, 10, 3, 1) + box(68, 72, 0, 28, 8, 2, CC);
  s += pg(flat(78, 18, 28, 52, 30), "#d8a56f") + lines(t => [P(78, 18 + 52 * t, 30), P(106, 18 + 52 * t, 30)], 9, "#a56c3b", .6);
  s += vz(24, 16, 30, 54, 56, 57, PW) + win(0, 32, 72, 37, 24, 13, 3, 1) + win(1, 78, 62, 31, 26, 19, 3, 1);
  return s + pg(fy(78, 71, 30, 29, 9), "#dff0f6", "#8fa3ad", .8, 'opacity=".75"') + pg(fx(107, 71, 30, 54, 9), "#c3dde7", "#8fa3ad", .8, 'opacity=".75"') + ln([P(78, 71, 39), P(107, 71, 39), P(107, 17, 39)], "#5b585a", 1.4) + bush(97, 30, .1);
}
// ARRCHの半平屋。うしろの一部だけ高い
function hanhira(lv) {
  let s = shp([[118, 84], [140, 78], [140, 16], [118, 10]], .24) + shp([[94, 90], [118, 86], [128, 93], [100, 97]], .16);
  s += vol(18, 12, 32, 36, 27) + vol(50, 10, 68, 38, 45) + win(0, 58, 48, 3, 34, 22, 3, 1) + win(0, 56, 48, 34, 54, 7, 5, 1) + win(1, 118, 40, 30, 20, 9, 2, 1);
  s += box(43, 3, 48, 82, 49, 1.6, WD) + box(43, 3, 49.6, 82, 49, 2.6, DK) + pg(flat(43, 3, 82, 49, 52.2), "url(#ig-mr)") + lines(t => [P(43 + 82 * t, 3, 52.2), P(43 + 82 * t, 52, 52.2)], 12, "#4a484a");
  s += pg(flat(56, 48, 38, 26, 0), "#d9d5ce") + vol(18, 48, 38, 48, 28); if (lv > 3) s += kabu(74, 62, .85, "d");
  s += pg(fy(56, 82, 0, 38, 24), "#cbbfb1") + slats(0, 56, 82, 0, 18, 24, 9) + pg(fy(75, 82, 0, 14, 21), "#7d4b25") + ln([P(87, 82, 6), P(87, 82, 16)], "#e8c98a", 1.4) + box(56, 82, 0, 38, 8, 2, ["#e4e0d9", "#cfcac2", "#a9a49c"]) + box(54, 70, 24, 42, 19, 1.6, WD) + box(54, 70, 25.6, 42, 19, 2.4, DK) + pg(flat(54, 70, 42, 19, 28), "#777475");
  return s + vol(94, 48, 24, 38, 25, CC) + lines(t => [P(94, 86, 25 * t), P(118, 86, 25 * t)], 7, "#aaa8a1") + win(1, 118, 76, 8, 22, 10, 3, 1);
}
const matsu = (x, y, s = 1) => { const [a, b] = P(x, y).map(Number), d = `M${a} ${b}q${-7 * s} ${-12 * s} ${2 * s} ${-22 * s}q${7 * s} ${-9 * s} ${-3 * s} ${-20 * s}`; return sh(x, y, 14 * s, 6 * s) + `<path d="${d}" stroke="${O}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#8d6242" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>` + [[-13, -20, 1], [13, -28, 1.05], [-9, -36, .9], [0, -48, 1]].map(([u, v, k]) => puff([[a + (u - 7 * k) * s, b + v * s, 5 * k * s], [a + (u + 7 * k) * s, b + v * s, 5 * k * s], [a + u * s, b + (v - 2.5) * s, 6.2 * k * s]], "d")).join(""); };
const toro = (x, y) => box(x - 5, y - 5, 0, 10, 10, 3, CC) + box(x - 2, y - 2, 3, 4, 4, 9, CC) + box(x - 5, y - 5, 12, 10, 10, 2, CC) + box(x - 3, y - 3, 14, 6, 6, 6, CC) + pg(fy(x - 1.6, y + 3, 15, 3.4, 4), "#ffe08a", O, .5) + box(x - 7, y - 7, 20, 14, 14, 2.4, CC) + box(x - 2, y - 2, 22.4, 4, 4, 3, CC);
const ike = (x, y) => { const p = P(x, y); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="25" ry="12" fill="#b9b3a8" stroke="${O}" stroke-width=".9"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="21" ry="9.500" fill="url(#ig-wt)" stroke="#4e7f96" stroke-width=".7"/><path d="M${p[0] - 8} ${+p[1] - 2}q4-3 8 0l3-2v4l-3-2q-4 3-8 0z" fill="#f2703d"/><path d="M${+p[0] + 4} ${+p[1] + 3}q4-3 8 0l3-2v4l-3-2q-4 3-8 0z" fill="#fff"/>`; };
const takegaki = (a, b, y) => { let s = ""; for (let i = a; i < b; i += 4) s += pg(fy(i, y, 0, 3.4, 15), i / 4 % 2 ? "#cdbb72" : "#bba95f", "#7d7036", .6); return s + ln([P(a, y, 5), P(b, y, 5)], "#7d7036", 1.6) + ln([P(a, y, 11), P(b, y, 11)], "#7d7036", 1.6); };
const arch = (x, y) => { const a = P(x, y), b = P(x + 18, y), t = [P(x, y, 26), P(x + 9, y, 36), P(x + 18, y, 26)], d = `M${a.join(" ")}L${t[0].join(" ")}Q${t[1].join(" ")} ${t[2].join(" ")}L${b.join(" ")}`; let s = `<path d="${d}" fill="none" stroke="${O}" stroke-width="4.600"/><path d="${d}" fill="none" stroke="#6fae55" stroke-width="3"/>`; for (const [u, z] of [[0, 6], [0, 15], [0, 24], [4, 30], [9, 32], [14, 30], [18, 24], [18, 15], [18, 6]]) { const p = P(x + u, y, z); s += `<circle cx="${p[0]}" cy="${p[1]}" r="2.700" fill="${z % 2 ? "#fff" : "#ee7f98"}" stroke="${O}" stroke-width=".6"/>`; } return s; };
const garland = (x, y, w) => { const a = P(x, y, 32), b = P(x + w, y, 32), m = P(x + w / 2, y, 22); let s = ln([P(x, y), a], O, 2) + ln([P(x + w, y), b], O, 2) + `<path d="M${a.join(" ")}Q${m.join(" ")} ${b.join(" ")}" fill="none" stroke="${O}" stroke-width="1"/>`; for (let i = 1; i < 8; i++) { const t = i / 8, X = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], Y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]; s += `<circle cx="${X}" cy="${Y + 3}" r="5" fill="#ffd98a" opacity=".35"/><circle cx="${X}" cy="${Y + 3}" r="2" fill="#ffe08a" stroke="${O}" stroke-width=".6"/>`; } return s; };
const para = (x, y) => { const [a, b] = P(x, y).map(Number); return sh(x, y, 16, 7) + `<path d="M${a} ${b}v-34" stroke="${O}" stroke-width="2.400"/><path d="M${a - 20} ${b - 26}q3-14 20-16 17 2 20 16-10 5-20 5t-20-5z" fill="#fff8ea" stroke="${O}" stroke-width=".95"/><path d="M${a - 7} ${b - 21.500}q0-13 7-20.500 7 7 7 20.500-7 1-14 0z" fill="#ef8f6b"/>`; };
const deck = (x, y, w, d) => box(x, y, 0, w, d, 4, ["#d8a56f", "#b67d49", "#93602f"]) + lines(t => [P(x, y + d * t, 4), P(x + w, y + d * t, 4)], Math.round(d / 5), "#a56c3b", .7);

/* ---- 工事 ---- */
function kowashi2(x, y, w, d, h, o) {
  const x1 = x + w, y1 = y + d, U = (a, b, c) => P(x + w * a, y + d * b, b_ + (h - b_) * c), b_ = o.b ?? 5, c = o.c; let s = (b_ ? box(x - 1.5, y - 1.5, 0, w + 3, d + 3, b_, ["#cfc6b8", "#c9bfb0", "#a89d8e"]) : "") + pg(flat(x, y, w, d, b_), "#c9a87e");
  s += pg([U(0, 1, 0), U(0, 0, 0), U(0, 0, 1), U(0, .34, 1.06), U(0, .5, .6), U(0, .72, .72), U(0, 1, .24)], o.wr) + pg([U(0, 0, 0), U(1, 0, 0), U(1, 0, .3), U(.8, 0, .65), U(.63, 0, .45), U(.47, 0, .97), U(.2, 0, 1.06), U(0, 0, 1)], o.wl);
  for (const [a, b, z] of [[.18, .2, 1.2], [.42, .2, 1], [.18, .6, .9], [.66, .42, .5]]) s += box(x + w * a, y + d * b, b_, 2.6, 2.6, (h - b_) * z, WD); s += box(x + w * .16, y + d * .2, b_ + (h - b_) * 1.2, w * .4, 2.6, 2.6, WD);
  s += pile(x + w * .45, y + d * .56, 26, c, Math.min(1.5, w / 50)) + pg([U(0, 1, 0), U(.4, 1, 0), U(.36, 1, .3), U(.26, 1, .2), U(.17, 1, .7), U(.08, 1, .55), U(0, 1, .84)], o.wl) + pg([U(1, .38, 0), U(1, 0, 0), U(1, 0, .3), U(1, .14, .52), U(1, .26, .17)], o.wr);
  return s + [[.45, .35, 30], [.8, .66, 16], [.2, .83, 20], [.6, .15, 24]].map(([a, b, z]) => { const p = P(x + w * a, y + d * b, z); return `<g fill="#efe6d6" opacity=".6"><circle cx="${p[0]}" cy="${p[1]}" r="8"/><circle cx="${+p[0] + 8}" cy="${+p[1] + 3}" r="6"/><circle cx="${+p[0] - 7}" cy="${+p[1] + 4}" r="5"/></g>`; }).join("");
}
const BR = [["#f08d5d", "#e07242", "#b4532d"], ["#efe5d4", "#dccfb9", "#b9aa92"], WD], ruin = { hut: () => kowashi2(46, 42, 46, 38, 24, { b: 0, wl: "#c39a6c", wr: "#9a7348", c: [WD, ["#a98a5f", "#8d7048", "#6f5636"], WD] }), kigoya: () => kowashi2(38, 34, 62, 48, 28, { b: 3, wl: "#d9a465", wr: "#b17d43", c: [WD, ["#9ab87c", "#7d9a5f", "#5d7845"], WD] }), taile: () => kowashi2(34, 30, 68, 52, 32, { wl: "#fdf3e0", wr: "#dccbb0", c: [["#74c0b8", "#4fa6a0", "#2f7f7b"], ["#d08a63", "#c07650", "#8d5538"], WD] }), akai: () => kowashi2(30, 30, 76, 58, 34, { wl: "#f8ecd7", wr: "#e0d0b8", c: BR }), nikai: () => kowashi2(26, 18, 80, 50, 50, { wl: "#fbf8f1", wr: "#d5cec2", c: [["#7f8fa8", "#56657d", "#3e4b60"], ["#fff", "#e6e1d8", "#bdb5a8"], WD] }), hiraya: () => kowashi2(20, 14, 98, 76, 28, { wl: "#8a8686", wr: "#6b6868", c: [["#8d8a8a", "#6b686a", "#4a484a"], WD, ["#d9d5ce", "#bdb8b0", "#96918a"]] }), home2: () => kowashi2(20, 14, 96, 78, 34, { wl: "#d9cec1", wr: "#b3a697", c: [["#8d8a8a", "#6b686a", "#4a484a"], ["#e3dacd", "#cbbfb1", "#a89b8d"], WD] }) , wara: () => kowashi2(50, 46, 42, 36, 22, { b: 0, wl: "#e9cd84", wr: "#c2a157", c: [["#f0d68c", "#e0bd62", "#b8964a"], WD] }), tent: () => pg(quad([[58, 82], [84, 60], [94, 84], [70, 92]]), "#e6d5ae") + pile(100, 100, 8, [WD], .8), trailer: () => mv(0, 0, trailer()) + kiki(136, 60, 1), renga: () => kowashi2(30, 26, 76, 54, 38, { b: 4, wl: "#d48463", wr: "#ab6147", c: BR }), wafuu: () => kowashi2(26, 26, 86, 50, 31, { b: 4, wl: "#faf5e8", wr: "#d9cfba", c: [["#98a2ad", "#6c7580", "#4c545e"], WD, WD] }), shiro: () => kowashi2(24, 16, 84, 56, 48, { b: 2, wl: "#fff", wr: "#dcd8d0", c: [["#fff", "#ece8e0", "#c4beb3"], WD, ["#b9b5af", "#8d8a8a", "#6b686a"]] }), hanhira: () => kowashi2(18, 12, 98, 80, 40, { wl: "#d9cec1", wr: "#b3a697", c: [["#8d8a8a", "#6b686a", "#4a484a"], ["#e3dacd", "#cbbfb1", "#a89b8d"], WD] }) };
const VS = { wara: [[50, 46, 42, 36, 22]], hut: [[46, 42, 46, 38, 24]], kigoya: [[38, 34, 62, 48, 28]], taile: [[34, 30, 68, 52, 32]], akai: [[30, 30, 76, 58, 33]], renga: [[30, 26, 76, 54, 38]], wafuu: [[26, 26, 86, 50, 30]], nikai: [[26, 18, 80, 50, 55]], shiro: [[24, 16, 84, 56, 28], [24, 16, 54, 56, 56]], hiraya: [[20, 14, 98, 36, 26], [18, 50, 36, 44, 25], [54, 72, 40, 12, 22]], hanhira: [[18, 12, 32, 36, 27], [50, 10, 68, 38, 45], [18, 48, 38, 48, 28], [56, 72, 38, 12, 24], [94, 48, 24, 38, 25]], home2: VOL, teitaku: [[16, 10, 104, 34, 29], [36, 8, 70, 30, 56], [16, 46, 40, 52, 28], [56, 72, 40, 12, 25], [96, 46, 26, 42, 25]] };
const SH = { akai: [23, 22, 113, 95, 72], renga: [22, 18, 114, 87, 74], wafuu: [13, 13, 125, 90, 60], nikai: [18, 10, 113, 88, 88], shiro: [16, 8, 116, 82, 70], hiraya: [11, 4, 127, 101, 54], hanhira: [11, 2, 127, 102, 66], home2: [13, 5, 125, 101, 66], teitaku: [9, 0, 129, 105, 84] };

/* ---- 外構 ---- */
const PATH = [[78, 96], [83, 110], [78, 124], [83, 138], [78, 152], [83, 167]], roped = a => ln([...a, a[0]].map(p => P(...p)), "#fff", 2, 'stroke-dasharray="5 4"');
const patch = (x, y, w, d) => pg(quad([[x, y + 4], [x + 5, y], [x + w - 6, y + 1], [x + w, y + 6], [x + w - 2, y + d - 5], [x + w - 8, y + d], [x + 6, y + d - 1], [x + 1, y + d - 6]]), "#d3b48a", "#a98a62", .8);
// 1軒ずつの庭。e=外構の段階（0は家ができたばかり）。[地面, 家の後ろ, 家の前]
const YARD = {
  tent: e => [e > 2 ? PATH.slice(1, 5).map(p => stone(...p)).join("") : "", tree(18, 18, 1.050), (e > 0 ? tent(58, 90) : "") + (e > 1 ? fire(104, 116) + stump(120, 104) : "") + (e > 2 ? sign(128, 74) + tuft(40, 130) + fls(24, 128, 5, 16) + pine(158, 24, .9) : "")],
  hut: e => ["", tree(16, 16, 1.050) + pine(150, 22, 1), (e > 0 ? stump(118, 88) + barrel(100, 90) + fls(20, 110, 5, 18) + bush(36, 92, .7) + gr(108, 64, 1) + gr(132, 96, 1) + gr(30, 148, .9) : gr(104, 70, .8))],
  kigoya: e => [e > 1 ? hatake(112, 78) : "", tree(14, 14, 1.050) + pine(154, 20, 1.050), (e > 0 ? wfence2(8, 62, 172) + wfence2(98, 170, 172) : "") + barrel(108, 70) + bush(34, 92, .8) + (e > 1 ? sign(158, 74) + fls(12, 140, 6, 22) + tree(20, 118, .85) : "")],
  taile: e => [e > 0 ? brick([64, 65, 67, 68, 68, 67, 65, 64, 64, 65].map((x, i) => [x, 94 + i * 8])) : "", tree(12, 12, 1.050) + pine(156, 18, 1.050), bush(30, 90, .8) + bush(104, 90, .8) + (e > 1 ? pg(quad([[22, 112], [54, 112], [54, 126], [22, 126]]), "#a98563", "#7d5d40", .7) + fls(24, 113, 12, 11) + fls(38, 113, 12, 11) + pg(quad([[92, 108], [128, 108], [128, 122], [92, 122]]), "#a98563", "#7d5d40", .7) + fls(94, 109, 12, 11) + fls(112, 109, 12, 11) + tree(150, 78, .95, "o") + lampp(58, 160) : "")],
  akai: e => [e > 0 ? PATH.map(p => stone(...p, 7.500)).join("") : "", tree(12, 12, 1.050) + (e > 1 ? pine(158, 20, 1.100) : ""), (e > 1 ? tree(166, 44, .85) + bush(28, 94, .8) + bush(112, 94, .8) : "") + (e > 2 ? tree(18, 128, .95, "p") + fls(8, 146, 12, 24) + fls(132, 96, 8, 22) + wfence2(98, 170, 173) : "")],
  nikai: e => { const cp = carport(10, 104, 44, 56); return [(e > 0 ? pg(flat(8, 100, 48, 77, 0), "#e3e0da", "#a8a299", .8) + ln([P(8, 138), P(56, 138)], "#aaa49b", .8) + pg(flat(62, 84, 16, 93, 0), "#e8dcc8", "#a8a299", .8) + lines(t => [P(62, 84 + 93 * t), P(78, 84 + 93 * t)], 9, "#c4b59c", .8) : ""), tree(12, 12, 1.050) + pine(160, 18, 1.100), bush(112, 76, .8) + (e > 1 ? cp.slice(0, 4).join("") + car(20, 112) + cp[5] + cp[6] : e > 0 ? car(20, 112) : "") + (e > 2 ? hedge(86, 168, 88, 7) + hedge(168, 90, 7, 78) + tree(152, 72, 1) + fls(84, 92, 9, 20) + lampp(84, 156) + bush(88, 82, .7) : "")]; }
};
Object.assign(YARD, {
  wara: e => ["", tree(16, 16, 1.050) + pine(152, 24, .95), stump(114, 92) + (e > 0 ? barrel(98, 88) + wfence2(8, 62, 172) + fls(20, 108, 6, 20) + gr(126, 70, 1) + gr(30, 148, .9) : gr(118, 60, .9))],
  trailer: e => [e > 0 ? deck(40, 84, 62, 26) : "", tree(14, 14, 1.050) + pine(154, 22, 1.050), (e > 0 ? stump(56, 98) + stump(74, 102) : bush(26, 94, .7)) + (e > 1 ? garland(34, 118, 78) + fls(120, 78, 7, 20) + fire(122, 118) : "")],
  renga: e => [e > 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => [stone(62 + (i % 2) * 2, 94 + i * 9, 6), stone(74 + (i % 2) * 2, 97 + i * 9, 5.500)]).join("") : "", tree(12, 12, 1.050) + pine(158, 18, 1.100), bush(26, 88, .8) + bush(108, 88, .8) + (e > 1 ? arch(58, 150) + fls(22, 100, 10, 24) + fls(96, 100, 10, 24) + bush(48, 150, .7) + bush(88, 150, .7) + lampp(100, 146) : "")],
  wafuu: e => [(e > 0 ? gravel([[10, 90], [118, 90], [118, 176], [10, 176]], "#dcd9d2") : "") + (e > 0 ? [[80, 92], [86, 106], [80, 120], [87, 134], [81, 148], [87, 164]].map(p => stone(...p, 8)).join("") : "") + (e > 2 ? ike(140, 98) : ""), pine(12, 14, 1.050) + (e > 1 ? matsu(150, 24, 1.150) : tree(154, 24, 1)), (e > 1 ? matsu(26, 112, 1) + toro(112, 104) + rock(44, 120, 1) + rock(124, 116, 1) : "") + (e > 2 ? takegaki(98, 172, 173) + tree(160, 66, .95, "r") + rock(118, 84, .9) + gr(158, 116, 1) : "")],
  shiro: e => [e > 0 ? pg(flat(8, 90, 46, 87, 0), "#e9e6e0", "#a8a299", .8) + ln([P(8, 132), P(54, 132)], "#7fb557", 1.6) + pg(flat(68, 82, 18, 95, 0), "#f4f2ed", "#a8a299", .8) + lines(t => [P(68, 82 + 95 * t), P(86, 82 + 95 * t)], 6, "#c3beb5", .8) : "", tree(10, 12, 1) + pine(160, 16, 1.050), (e > 0 ? car(18, 98) : "") + (e > 1 ? deck(116, 46, 46, 46) + para(140, 66) + stump(154, 82) : bush(118, 60, .8)) + (e > 2 ? hedge(94, 168, 80, 7) + kabu(104, 130, 1.050, "g") + gr(116, 136, 1) + rock(96, 138, .9) + bush(120, 122, .6, "s") + lampp(92, 158) : "")]
});
const lampp = (x, y) => { const [a, b] = P(x, y).map(Number); return sh(x, y, 5, 2.500) + `<path d="M${a} ${b}v-30" stroke="${O}" stroke-width="3.400"/><path d="M${a} ${b}v-30" stroke="#5b585a" stroke-width="1.700"/><path d="M${a - 4} ${b - 30}h8l1.500-9h-11z" fill="#ffe08a" stroke="${O}" stroke-width=".9"/><path d="M${a - 6.500} ${b - 39}l6.500-4 6.500 4z" fill="#5b585a" stroke="${O}" stroke-width=".9"/>`; };

/* サヴォア邸（2026-12-24） */
const WH=["#fdfcf8","#f7f4ec","#d9d6cf"];   // 屋上・左の面・右の面
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,"0")).join("");
// 曲がった壁。pts=上から見た形（手前から見て時計回り）。面の向きで明るさを変える
function ext(pts,z,h,l="#f7f4ec",r="#cfccc5",top="#fdfcf8",edge=1){const n=pts.length;let q=[];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=dy/L,ny=-dx/L;const f=nx+ny;if(f<=.01)continue;const t=Math.max(0,Math.min(1,(nx-ny+1)/2)),c=mix(l,r,t);q.push([a[0]+a[1]+b[0]+b[1],`<path d="M${[P(...a,z),P(...b,z),P(...b,z+h),P(...a,z+h)].map(p=>p.join(" ")).join("L")}Z" fill="${c}" stroke="${c}" stroke-width=".7"/>`,a,b])}
 q.sort((a,b)=>a[0]-b[0]);let s=q.map(x=>x[1]).join("");if(edge){const vis=q.map(x=>[x[2],x[3]]);s+=vis.map(([a,b])=>ln([P(...a,z),P(...b,z)],O,.8)).join("");const fst=vis.flat(),d=p=>p[0]-p[1],L=fst.reduce((m,p)=>d(p)<d(m)?p:m),Rr=fst.reduce((m,p)=>d(p)>d(m)?p:m);s+=ln([P(...L,z),P(...L,z+h)],O,.9)+ln([P(...Rr,z),P(...Rr,z+h)],O,.9)}
 return s+(top?pg(pts.map(p=>P(...p,z+h)),top,O,.9):"")}
const arc=(cx,cy,r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[cx+r*Math.cos(t),cy+r*Math.sin(t)]});
// 水平連続窓
function ribbon(f,x,y,z,w,h,n,lit=[]){const q=(a,b,c,d)=>f?fx(x,y-a,z+b,c,d):fy(x+a,y,z+b,c,d);let s=pg(q(-.8,-.8,w+1.6,h+1.6),"#4b4644",O,.6);for(let i=0;i<n;i++){const u=w*i/n+.6,v=w/n-1.2;s+=pg(q(u,.5,v,h-1),lit.includes(i)?"#ffe3a0":f?"#86aec4":"#a9d2e6","none");const g=q(u,.5,v,h-1);s+=`<path d="M${[g[3],[(+g[3][0]+ +g[2][0])/2,(+g[3][1]+ +g[2][1])/2],[(+g[0][0]*.7+ +g[1][0]*.3),(+g[0][1]*.7+ +g[1][1]*.3)],g[0]].map(p=>p.join(" ")).join("L")}Z" fill="#fff" opacity=".28"/>`}return s}
const col=(x,y,h)=>{const a=P(x,y).map(Number);return `<path d="M${a[0]-1.7} ${a[1]}V${a[1]-h}h3.4V${a[1]}q-1.7 1.3-3.4 0z" fill="#fbf9f3" stroke="${O}" stroke-width=".8"/><path d="M${a[0]+.7} ${a[1]-.2}V${a[1]-h+.6}" stroke="#c9c5bc" stroke-width="1.2"/>`};
function savoye(){const x=28,y=18,w=108,d=88,x1=x+w,y1=y+d,F=27,H2=28,T=F+H2;let s="";
 // 地面の影と砂利のポーチ
 s+=gravel([[x-4,y-2],[x1+6,y-2],[x1+6,y1+6],[x-4,y1+6]],"#ddd8cd")+shp([[x+2,y+4],[x1+3,y+4],[x1+3,y1+3],[x+2,y1+3]],.3);
 // 奥の柱
 for(const u of [y+4,y+30])s+=col(x1-34,u,F);
 // 1階（奥に引っこんだ緑の壁と、曲面のガラス）
 const gx=x+12,gy=y+8,gd=d-18,G=["#3f7a5c","#2f6349"];
 s+=ext([[gx,gy],[x1-40,gy],...arc(x1-40,gy+gd/2,gd/2,-90,90,18),[gx,gy+gd]],0,F,G[0],G[1],null);
 // 曲面ガラスの縦桟
 for(const [u,v] of arc(x1-40,gy+gd/2,gd/2,-42,62,17))s+=ln([P(u,v,2),P(u,v,F-1)],"#d7e6e2",.7);
 {const A=arc(x1-40,gy+gd/2,gd/2,-42,62,17);s+=ln(A.map(p=>P(...p,2)),"#d7e6e2",.8)+ln(A.map(p=>P(...p,F-3)),"#d7e6e2",.8)}
 // 左の面の1階：白い壁と横長の高窓、玄関扉
 s+=pg(fy(gx,gy+gd,0,34,F),"#efece4")+ribbon(0,gx+4,gy+gd,7,27,9,5,[3]);
 s+=pg(fy(gx+42,gy+gd,0,9,16),"#26463a",O,.7)+`<circle cx="${P(gx+49,gy+gd,8)[0]}" cy="${P(gx+49,gy+gd,8)[1]}" r=".9" fill="#f1d27a"/>`;
 // 上の階の影
 s+=`<g opacity=".3">${pg(fy(gx,gy+gd,F-6,x1-40-gx,6),"#12261d","none")}</g>`;
 // 手前の柱
 for(let i=0;i<5;i++)s+=col(x+3+(w-6)*i/4,y1-3,F);for(let i=3;i>=0;i--)s+="";
 for(let i=0;i<4;i++)s+=col(x1-3,y+3+(d-6)*i/4,F);
 // 2階の白い箱
 s+=pg(fy(x,y1,F,w,H2),"url(#sv-l)")+pg(fx(x1,y1,F,d,H2),"url(#sv-r)");
 s+=ribbon(0,x+5,y1,F+10,w-10,9.5,14,[2,3,7,8,9]);
 s+=ribbon(1,x1,y1-5,F+10,28,9.5,4,[1])+ribbon(1,x1,y1-68,F+10,14,9.5,2);
 // テラスの開口（ガラスなし）
 s+=pg(fx(x1,y1-35,F+10,31,9.5),"#b9b5ac",O,.8)+pg([P(x1,y1-35,F+10),P(x1,y1-66,F+10),P(x1,y1-66,F+13),P(x1,y1-35,F+13)],"#e9e5dc","none")+ln([P(x1,y1-50,F+10),P(x1,y1-50,F+19.5)],"#f7f4ec",2);
 // 屋上と笠木
 s+=pg(flat(x,y,w,d,T),WH[0])+pg(flat(x+3,y+3,w-6,d-6,T),"#dcd8cf",O,.6);
 // 空へ開いたテラス（屋根の穴から見下ろす）
 const ax=x1-46,bx=x1-6,ay=y+24,by=y+58,op=flat(ax,ay,bx-ax,by-ay,T),zf=F+4;
 s+=`<clipPath id="sv-c"><path d="M${op.map(p=>p.join(" ")).join("L")}Z"/></clipPath><g clip-path="url(#sv-c)">`+pg(flat(ax,ay,bx-ax,by-ay,zf),"#cfc8bb","none")+lines(t=>[P(ax+(bx-ax)*t,ay,zf),P(ax+(bx-ax)*t,by,zf)],7,"#b0a899")+lines(t=>[P(ax,ay+(by-ay)*t,zf),P(bx,ay+(by-ay)*t,zf)],6,"#b0a899")
  +pg(fy(ax,ay,zf,bx-ax,T-zf),"#f2efe7")+pg(fx(ax,by,zf,by-ay,T-zf),"#a9cfe0")+lines(t=>[P(ax,by-(by-ay)*t,zf),P(ax,by-(by-ay)*t,T)],5,"#4b4644",.9)
  +pg([P(ax+4,ay+.1,zf),P(bx,ay+.1,T-5),P(bx,ay+.1,T-1),P(ax+4,ay+.1,zf+4)],"#c9c4ba",O,.6)+bush(ax+30,ay+9,.42,"g").replace(/<ellipse[^>]*>/,"").replace(/<g/,"<g")+`</g>`+pg(op,"none",O,.9);
 // 屋上のソラリウム（曲面の壁）と煙突
 s+=shp([[x+14,y+14],[x+14,y+14]],0);
 s+=ln([P(x+17,y+10,T),P(x+17,y+10,T+15)],O,4.4)+ln([P(x+17,y+10,T),P(x+17,y+10,T+15)],"#faf8f2",2.8);
 s+=ext([[x+58,y+7],...arc(x+77,y+17,10,-90,90,14),[x+58,y+27]],T,17);
 s+=ext([[x+30,y+12],[x+60,y+12],[x+60,y+30],...arc(x+40,y+30,14,0,180,20).map(([u,v])=>[u+(u>x+40?0:0),v]),[x+26,y+12]],T,14);
 s+=ribbon(1,x+60,y+27,T+5,11,6,2);
 return s}
// 赤いバラの植えこみ
const rose = (x, y) => { const [a, b] = P(x, y).map(Number); return bush(x, y, .62, "d") + [[-5, -4], [-1, -7], [3, -3], [6, -5], [0, -2]].map(([u, v]) => `<circle cx="${a + u}" cy="${b + v}" r="1.5" fill="#e4573f"/><circle cx="${a + u - .4}" cy="${b + v - .4}" r=".6" fill="#ffb3a0"/>`).join(""); };
VS.savoye = [[28, 18, 108, 88, 55]]; SH.savoye = [22, 12, 142, 112, 66];
YARD.savoye = e => [(e > 1 ? `<g opacity=".5">${[0, 1, 2, 3, 4, 5].map(i => pg([[6 + i * 29, 112], [20 + i * 29, 112], [20 + i * 29, 174], [6 + i * 29, 174]].map(p => P(...p)), "#a6d76c", "none")).join("")}</g>` : "") + (e > 0 ? gravel([[88, 104], [106, 104], [108, 130], [116, 177], [92, 177], [88, 132]], "#ddd8cd") : ""),
  tree(10, 14, 1.05, "d") + (e > 2 ? tree(48, 6, .95, "g") + tree(92, 4, 1, "d") + tree(132, 6, .9, "g") + tree(9, 60, .95, "g") + pine(168, 16, 1.05) : ""),
  (e > 1 ? [0, 1, 2, 3, 4].map(i => rose(24 + i * 12, 121)).join("") : "") + (e > 2 ? bush(168, 74, .9, "g") + bush(172, 100, .75, "d") + bush(164, 160, .8, "g") + fl(150, 136, "#fff") + fl(144, 150, "#ffd34d") + fl(30, 160, "#fff") + fl(16, 140, "#ffd34d") + fl(64, 168, "#fff") : "")];
// 柱と床だけの骨組み（壁で支えない、ドミノ型）
function domino() { const [x, y, w, d] = VS.savoye[0], c = (a, b, z, h) => { const p = P(a, b, z).map(Number); return `<path d="M${p[0] - 1.8} ${p[1]}v${-h}h3.600v${h}z" fill="#d9d8d3" stroke="${O}" stroke-width=".8"/>`; }, g = (z, h) => [0, 1, 2, 3].map(j => [0, 1, 2, 3, 4].map(i => c(x + 4 + (w - 8) * i / 4, y + 4 + (d - 8) * j / 3, z, h)).join("")).join("");
  return box(x - 2, y - 2, 0, w + 4, d + 4, 2.500, CN) + g(2.500, 22) + box(x, y, 24.500, w, d, 3, CN) + g(27.500, 24) + box(x, y, 51.500, w, d, 3, CN) + [0, 1, 2, 3, 4, 5].map(i => ln([P(x + 8 + i * 5, y + 40, 54.500 + i), P(x + 8 + i * 5, y + 52, 54.500 + i)], "#8b8a85", 1.200)).join(""); }

/* ---- 段階の並び ---- */
const A5 = ["ruin", "lot", "base", "frame", "sheet"], H = [0,
  { n: "はじまりの野原", k: "tent", w: [], x: ["なにもない野原", "テントを張った", "たき火ができた", "看板が立った"], b: [44, 56, 0] },
  { n: "わらの小屋", k: "wara", f: wara, w: ["wood", "frame"], x: ["完成", "柵と花"], b: [54, 64, 46], c: [94, 120, 0] },
  { n: "ボロ小屋", k: "hut", f: hut, w: ["ruin", "frame"], x: ["完成", "切り株と草むら"], b: [52, 61, 40], c: [94, 120, 0] },
  { n: "木の小屋", k: "kigoya", f: kigoya, w: ["ruin", "frame"], x: ["完成", "木の柵", "畑"], b: [44, 58, 51], c: [68, 76, 35] },
  { n: "トレーラーハウス", k: "trailer", f: trailer, w: ["ruin"], x: ["到着", "木のデッキ", "ガーランドの灯り"], b: [44, 62, 37], c: [70, 68, 37] },
  { n: "タイルの家", k: "taile", f: taile, w: ["lot0", "base", "frame"], x: ["完成", "れんがの小道", "花だん"], b: [42, 56, 58], c: [70, 72, 42] },
  { n: "赤い屋根の家", k: "akai", f: akai, w: A5, x: ["完成", "飛び石の道", "庭の木", "桜と花"], b: [40, 59, 65], c: [67, 84, 41] },
  { n: "れんがの家", k: "renga", f: renga, w: A5, x: ["完成", "石だたみ", "バラのアーチ"], b: [40, 53, 67], c: [60, 74, 43] },
  { n: "和風の家", k: "wafuu", f: wafuu, w: A5, x: ["完成", "砂利と飛び石", "松と灯ろう", "池と竹垣"], b: [40, 51, 51], c: [42, 84, 5] },
  { n: "2階建ての家", k: "nikai", f: nikai, w: A5, x: ["完成", "駐車場と小道", "カーポート", "生け垣と芝生"], b: [36, 43, 75], c: [80, 76, 29.400] },
  { n: "白い四角い家", k: "shiro", f: shiro, w: A5, x: ["完成", "駐車場と白い道", "デッキとパラソル", "庭木と灯り"], b: [40, 30, 59], c: [94, 48, 30] },
  { n: "ARRCHの平屋", k: "hiraya", a: [1, 2, 3, 4], f: hiraya, w: A5, x: ["完成", "白いアプローチ", "塗り壁の門塀", "植栽"], b: [44, 26, 33], c: [104, 64, 3] },
  { n: "ARRCHの半平屋", k: "hanhira", a: [1, 2, 3, 4, 5], f: hanhira, w: A5, x: ["完成", "白いアプローチ", "塗り壁の門塀", "植栽", "テラス"], b: [60, 22, 52], c: [108, 70, 27] },
  { n: "ARRCHの中庭の家", k: "home2", a: [1, 2, 3, 4, 5, 5], nt: 1, f: home2, w: A5, x: ["完成", "白いアプローチ", "塗り壁の門塀", "植栽", "テラス", "夜の灯り"], b: [44, 26, 45], c: [108, 70, 30] },
  { n: "デザイナーズ邸宅", k: "teitaku", a: [1, 2, 3, 4, 4, 5, 5], wt: 4, nt: 1, f: teitaku, w: A5, x: ["完成", "白いアプローチ", "塗り壁の門塀", "植栽", "水盤", "テラス", "夜の灯り"], b: [54, 20, 62], c: [110, 70, 27] },
  { n: "サヴォア邸", k: "savoye", cos: "corb", f: savoye, fr: domino, w: A5, x: ["完成", "車まわしの道", "芝生と赤いバラ", "木立"], b: [44, 80, 55], c: [152, 122, 0], wn: { frame: ["柱と床", "壁ではなく、柱と床で支える骨組みです。"] } }];
const WN = { wood: ["材料あつめ", "使えそうな木を集めました。"], ruin: ["解体", "いままでの家に、ありがとう。"], lot0: ["更地", "縄を張って、建てる位置を決めます。"], lot: ["更地と仮囲い", "縄を張って、建てる位置を確かめます。"], base: ["基礎", "家を支える、大事なところです。"], frame: ["建て方", "柱と梁が立ちました。家の形が見えてきます。"], sheet: ["足場とシート", "外側の工事中です。中は、できてからのお楽しみ。"] };
const ST = []; H.forEach((h, i) => { if (!h) return; h.w.forEach(k => ST.push({ i, k, n: `${h.n}・${(h.wn?.[k] || WN[k])[0]}`, t: (h.wn?.[k] || WN[k])[1] })); h.x.forEach((x, e) => ST.push({ i, e, n: i === 1 ? x : e ? `${h.n}・${x}` : `${h.n}が${x}`, t: i === 1 ? "ここから、家づくりが始まります。" : e ? "外まわりが、すこし素敵になりました。" : "新しい家のできあがりです。" })); });
const DONE = H.slice(1).map((h, i) => ST.findLastIndex(s => s.i === i + 1) + 1);
const at = n => ST[Math.max(1, Math.min(ST.length, n | 0)) - 1];

/* 場面。[背景の絵, 居場所, 夜か] */
const MEMO = new Map();
function plot(n) {
  n = Math.max(1, Math.min(ST.length, n | 0)); if (MEMO.has(n)) return MEMO.get(n); seed = 7 + n; const s = at(n), h = H[s.i], hk = h.k, big = !!h.a, pv = H[s.i - 1], L = { mole: 48, main: [130, 144, 62], bud: [74, 130, 44], pig: [22, 160, 38], cat: [40, 140, 0, 38], bird: [70, 5, 24, 40], owl: [5, 60, 24, 40] }; let q, nt = 0;
  if (s.k) {
    const fence = h.w.includes("lot"), big_ = h.w.includes("base"), g = land(0) + (fence ? soil() + kakoi() : YARD[hk](0)[1] + patch(22, 20, 112, 100)), end = fence ? baris() : "", v = VS[hk];
    if (s.k === "wood") q = g + roped([[50, 46], [92, 46], [92, 82], [50, 82]]) + lum(26, 104) + pile(108, 92, 14, [WD, ["#c9ad82", "#a98a5f", "#7c6240"]], 1) + stump(116, 66);
    else if (s.k === "ruin") q = g + (ruin[pv.k] || (() => ""))() + (fence || pv.k === "kigoya" ? kiki(134, 92, 1) : pile(118, 88, 12, [WD], 1)) + pile(34, 132, 18, fence ? BR : [WD], 1.1) + cone(84, 150) + cone(62, 150) + end;
    else if (s.k === "lot" || s.k === "lot0") { const x = Math.min(...v.map(a => a[0])), y = Math.min(...v.map(a => a[1])), X = Math.max(...v.map(a => a[0] + a[2])), Y = Math.max(...v.map(a => a[1] + a[3])); q = g + roped([[x, y], [X, y], [X, Y], [x, Y]]) + bd(66, 24) + cone(26, 122) + cone(134, 122) + lum(16, 142) + end; L.main = [92, 92, 64]; L.bud = [52, 72, 46]; }
    else if (s.k === "base") q = g + kiso2(v, 1) + lum(16, 140) + cone(70, 126) + end;
    else if (s.k === "frame") q = g + (h.fr ? h.fr() : hone2(v, big_)) + lum(16, 140) + (big_ ? kiki(146, 72, 2) : "") + cone(70, 126) + end;
    else q = g + h.f(1) + ashiba2(...SH[hk]) + lum(16, 140) + cone(70, 126) + end;
    if (!fence) { const tz = hk === "wara" || hk === "hut" ? 16 : hk === "taile" ? 12 : 14; L.bird = [tz, tz, 56, 40]; L.owl = hk === "wara" ? [152, 24, 40, 36] : [152, 22, 44, 36]; L.pig = [22, 146, 38]; L.cat = [120, 118, 0, 38]; L.main = [96, 146, 62]; L.bud = [62, 138, 44]; }
    if (big_ && s.k !== "ruin") L.cat = [31, 152, 9, 36]; if (s.k !== "ruin" && s.k !== "wood") L.pig = [100, 166, 38];
  } else if (!big) {
    const [a, b, c] = YARD[hk](s.e); q = land(s.i === 1 && !s.e) + a + b + (h.f ? h.f(1) : "") + c; L.bird = [...h.b, 44]; L.owl = [12, 12, 56, 42];
    if (h.c) L.cat = [...h.c, 38];
    if (hk === "tent") { L.bird = [150, 44, 0, 38]; L.owl = [18, 18, 57, 42]; L.cat = [104, 70, 0, 36]; L.main = [98, 138, 62]; L.bud = [70, 132, 44]; if (s.e > 2) L.pig = [40, 154, 38]; }
    else { L.main = [130, 132, 62]; L.bud = [103, 150, 44]; L.pig = [30, 150, 38]; }
    const o = { wara: { owl: [16, 16, 57, 42] }, hut: { owl: [16, 16, 57, 42] }, kigoya: { owl: s.e > 1 ? [20, 118, 45, 38] : [14, 14, 57, 42], main: [108, 150, 62], bud: [78, 144, 44], pig: [44, 148, 38] }, trailer: { owl: [14, 14, 57, 42], main: [128, 142, 62], bud: [92, 98, 44], pig: [40, 150, 38] }, akai: s.e > 2 ? { owl: [18, 128, 50, 40] } : {}, renga: { main: [120, 138, 62], bud: [98, 126, 44], pig: [34, 146, 38] }, wafuu: { owl: s.e > 1 ? [26, 112, 48, 38] : [12, 14, 42, 38], main: [122, 144, 62], bud: [60, 140, 44], pig: [30, 158, 38] }, nikai: { main: [130, 128, 62], bud: [104, 138, 44], pig: [128, 160, 38], owl: s.e > 2 ? [152, 72, 54, 40] : [160, 18, 42, 38] }, savoye: { main: [118, 162, 62], bud: [44, 154, 44], pig: [150, 160, 38], owl: [10, 14, 57, 42] }, shiro: { main: [128, 122, 62], bud: s.e > 1 ? [124, 80, 44, 4] : [104, 134, 44], pig: [124, 156, 38], owl: [160, 16, 40, 38] } }[hk]; if (o) Object.assign(L, o); if (L.bud.length > 3) L.bud = [L.bud[0], L.bud[1], L.bud[3], L.bud[2]];
  } else {
    const last = h.nt && s.e === h.x.length - 1, lv = h.a[s.e]; nt = last ? 1 : 0;
    q = gaikou2(lv, s.i, h.wt && s.e >= h.wt); L.bird = [...h.b, 40]; L.main = [32, 142, 62]; L.bud = [142, 104, 44]; L.pig = [20, 168, 38]; L.cat = lv > 2 ? [130, 116, 18, 38] : [...h.c, 38]; L.owl = lv > 3 ? [156, 16, 54, 38] : [116, 130, 0, 38];
    if (lv < 2) { L.main = [112, 138, 62]; L.bud = [84, 128, 44]; } if (lv > 4) L.bud = [132, 70, 7, 42];
  }
  const r = [q, L, nt]; MEMO.set(n, r); if (MEMO.size > 12) MEMO.delete(MEMO.keys().next().value); return r;
}
// 手入れが遅れた庭。w=1〜3。復習すると消える
function wear(w, build) {
  if (!w) return ""; const g = (x, y, s) => gr(x, y, s, "#b5b45c"), leaf = (x, y, i) => { const [a, b] = P(x, y); return `<path d="M${a} ${b}q3-4 7-1-3 4-7 1z" fill="${["#c9803a", "#d9a441", "#a8623a"][i % 3]}" stroke="${O}" stroke-width=".5"/>`; };
  const G1 = [[10, 176, 1], [60, 178, 1.1], [108, 177, 1], [150, 177, 1.1], [177, 150, 1], [177, 104, 1.1], [177, 60, 1]], G2 = [[8, 120, 1.2], [34, 176, 1.4], [84, 174, 1.3], [130, 174, 1.4], [172, 128, 1.3], [174, 82, 1.4], [150, 112, 1.2], [120, 104, 1.1]], G3 = [[22, 104, 1.5], [48, 170, 1.7], [96, 168, 1.6], [142, 164, 1.7], [166, 142, 1.6], [168, 94, 1.7], [140, 96, 1.5], [104, 100, 1.4], [18, 150, 1.6]];
  let s = [...G1, ...(w > 1 ? G2 : []), ...(w > 2 ? G3 : [])].sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(a => g(...a)).join("");
  for (let i = 0; i < w * 9; i++) s += leaf(12 + (i * 47) % 156, 100 + (i * 29) % 74, i);
  if (w > 1) { const [a, b] = P(150, 150).map(Number); s += box(149, 149, 0, 2.4, 2.4, 15, WD) + `<g transform="translate(${a - 25} ${b - 34}) skewY(26.565)"><rect width="50" height="15" rx="1.500" fill="#f3dcae" stroke="${O}" stroke-width=".9"/><text x="25" y="10.800" text-anchor="middle" font-size="8" font-weight="700" fill="${O}">${build ? "工事お休み中" : "お手入れ待ち"}</text></g>`; }
  return s;
}
const VB = "-6 78 392 332", hill = `<path d="M-10 250Q30 150 70 215 95 130 140 205 180 170 214 210 250 120 296 205 340 150 392 240V520H-10z"/>`;
const sky = nt => nt ? `<rect x="-900" y="-100" width="2200" height="700" fill="url(#ig-nb)"/>` + [[24, 110], [70, 96], [112, 130], [150, 92], [214, 100], [262, 118], [300, 90], [352, 124], [372, 170], [12, 168], [44, 190], [330, 200], [-80, 120], [-140, 180], [440, 110], [500, 170]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${.7 + i % 3 * .4}" fill="#fff" opacity=".85"/>`).join("") + `<circle cx="334" cy="120" r="13" fill="#fff4cf"/><circle cx="328" cy="116" r="11.500" fill="#25345b"/><g fill="#2c4168" opacity=".7">${[-790, -395, 0, 395, 790].map(x => `<g transform="translate(${x} 0)">${hill}</g>`).join("")}</g>` : `<circle cx="80" cy="120" r="170" fill="url(#ig-sun)"/><g filter="url(#ig-b2)" opacity=".5" fill="#b5dcbf">${[-790, -395, 0, 395, 790].map(x => `<g transform="translate(${x} 0)">${hill}</g>`).join("")}</g>`;
const home = (n, w = 300) => { const [q, , nt] = plot(n); return `<svg class="ieh${nt ? " ngt" : ""}" style="width:${w}px;height:${Math.round(w * .847)}px" viewBox="${VB}" aria-hidden="true">${DEF()}${nt ? `<g style="isolation:isolate">${sky(1)}${dark(q, H[at(n).i])}</g>` : q}</svg>`; };
const nst = (x, y, z) => { const [a, b] = P(x, y, z).map(Number); return `<path d="M${a - 11} ${b - 5}q11 6 22 0l-3 7.500q-8 3.500-16 0z" fill="#b98a4e" stroke="${O}" stroke-width=".9"/><path d="M${a - 8} ${b - 1.500}l6 2.500M${a + 1} ${b}l6-2" stroke="#7d5a30" stroke-width=".8"/>`; };
function scene(n, pet, m, mn, bud, wr = 0) {
  if (bud && IE.WHO[bud[0]].pet) pet = { ...pet, [bud[0]]: 0 };   // 相棒がペットのときは、いつもの場所からいえまるのとなりへ
  const [q, L, nt] = plot(n), z = m === "sleep", one = (k, md, c = "") => { const a = L[k]; if (!pet[k] || !a) return ""; const y = a.length > 3 ? a : [a[0], a[1], 0, a[2]], egg = pet[k] < 3 && (k === "bird" || k === "owl"); return who(k, pet[k], z ? "sleep" : md, y[0], y[1], y[3], y[2], c) + (egg ? nst(y[0], y[1], y[2]) : ""); };
  const pets = one("bird", "smile", "ieB") + one("owl", "smile") + one("cat", pet.cat < 3 ? "smile" : "sleep") + (pet.mole ? mole(L.mole, pet.mole, z ? "sleep" : "smile") : ""), g = [];
  if (pet.pig) g.push([L.pig[0] + L.pig[1], one("pig", "proud")]); if (bud) { const b = L.bud; g.push([b[0] + b[1] + (b[3] ? -40 : 0), who(bud[0], bud[1], z ? "sleep" : m === "sad" ? "smile" : m, b[0], b[1], b[3] || b[2], b[3] ? b[2] : 0)]); }
  g.push([L.main[0] + L.main[1], who("main", mn, m, L.main[0], L.main[1], L.main[2], 0, "c-" + m, H[at(n).i].cos)]); const all = pets + g.sort((a, b) => a[0] - b[0]).map(x => x[1]).join("");
  return `<svg class="iesc${nt ? " ngt" : ""}" viewBox="${VB}" aria-hidden="true">${DEF()}${sky(nt)}${nt ? `<g style="isolation:isolate">${sky(1)}${dark(q, H[at(n).i])}</g>` : q}${wear(wr, at(n).k)}${all}</svg>`;
}
IE.HOUSE = ST.map(s => s.n); IE.HSAY = ST.map(s => s.t); IE.HDONE = DONE; IE.HNAME = H.slice(1).map(h => h.n); IE.home = home; IE.scene = scene;
})();
