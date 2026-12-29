// Minimal QR encoder: byte mode, error correction L/M/Q/H, versions 1-40
function makeQR(text,level){
level=level||"M";var FB={L:1,M:0,Q:3,H:2}[level];
var data=Array.from(new TextEncoder().encode(text));
var ECT={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
Q:[13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
H:[17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]};
var BLT={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],
Q:[1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],
H:[1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]};
var EC=ECT[level],BL=BLT[level];
function raw(v){var r=(16*v+128)*v+64;if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return Math.floor(r/8)}
var v,cap;for(v=1;v<=40;v++){cap=raw(v)-EC[v-1]*BL[v-1];if(4+(v<10?8:16)+data.length*8<=cap*8)break}
if(v>40)throw Error('The text is too long for a QR code.');
var bits=[];function push(x,n){for(var i=n-1;i>=0;i--)bits.push(x>>>i&1)}
push(4,4);push(data.length,v<10?8:16);data.forEach(function(b){push(b,8)});push(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
for(var p=236;bits.length<cap*8;p^=236^17)push(p,8);
var words=[];for(var i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
function mul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255}
var ecl=EC[v-1],div=new Array(ecl).fill(0);div[ecl-1]=1;var root=1;
for(i=0;i<ecl;i++){for(var j=0;j<ecl;j++){div[j]=mul(div[j],root);if(j+1<ecl)div[j]^=div[j+1]}root=mul(root,2)}
function rem(d){var r=new Array(ecl).fill(0);d.forEach(function(b){var f=b^r.shift();r.push(0);div.forEach(function(c,k){r[k]^=mul(c,f)})});return r}
var nb=BL[v-1],tot=raw(v),shortN=nb-tot%nb,shortLen=Math.floor(tot/nb)-ecl,blocks=[],k=0;
for(i=0;i<nb;i++){var d=words.slice(k,k+=shortLen+(i<shortN?0:1));blocks.push({d:d,e:rem(d)})}
var all=[];for(i=0;i<=shortLen;i++)blocks.forEach(function(b){if(i<b.d.length)all.push(b.d[i])});for(i=0;i<ecl;i++)blocks.forEach(function(b){all.push(b.e[i])});
var N=v*4+17,M=[],F=[];for(i=0;i<N;i++){M.push(new Array(N).fill(0));F.push(new Array(N).fill(0))}
function set(x,y,b){M[y][x]=b?1:0;F[y][x]=1}
for(i=0;i<N;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
[[3,3],[N-4,3],[3,N-4]].forEach(function(c){for(var y=-4;y<=4;y++)for(var x=-4;x<=4;x++){var X=c[0]+x,Y=c[1]+y,m=Math.max(Math.abs(x),Math.abs(y));if(X>=0&&X<N&&Y>=0&&Y<N)set(X,Y,m!=2&&m!=4)}});
var al=[];if(v>1){var na=Math.floor(v/7)+2,step=v==32?26:Math.ceil((v*4+4)/(na*2-2))*2;al=[6];for(var q=N-7;al.length<na;q-=step)al.splice(1,0,q)}
al.forEach(function(a,ai){al.forEach(function(b,bi){var L=al.length-1;if(ai==0&&bi==0||ai==0&&bi==L||ai==L&&bi==0)return;for(var y=-2;y<=2;y++)for(var x=-2;x<=2;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!=1)})});
function fmt(mask){var d=FB<<3|mask,r=d,i;for(i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);var b=((d<<10)|r)^0x5412,g=function(i){return b>>>i&1};
for(i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(i=9;i<15;i++)set(14-i,8,g(i));for(i=0;i<8;i++)set(N-1-i,8,g(i));for(i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1)}
fmt(0);
if(v>=7){var r=v;for(i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);var vb=(v<<12)|r;for(i=0;i<18;i++){var a=N-11+i%3,c=Math.floor(i/3);set(a,c,vb>>>i&1);set(c,a,vb>>>i&1)}}
var n=0;for(var right=N-1;right>=1;right-=2){if(right==6)right=5;for(var vert=0;vert<N;vert++)for(j=0;j<2;j++){var x=right-j,up=((right+1)&2)==0,y=up?N-1-vert:vert;if(!F[y][x]&&n<all.length*8){M[y][x]=all[n>>>3]>>>(7-(n&7))&1;n++}}}
var MASK=[function(x,y){return(x+y)%2},function(x,y){return y%2},function(x){return x%3},function(x,y){return(x+y)%3},function(x,y){return(Math.floor(x/3)+Math.floor(y/2))%2},function(x,y){return x*y%2+x*y%3},function(x,y){return(x*y%2+x*y%3)%2},function(x,y){return((x+y)%2+x*y%3)%2}];
function apply(m){for(var y=0;y<N;y++)for(var x=0;x<N;x++)if(!F[y][x]&&MASK[m](x,y)==0)M[y][x]^=1}
function score(){var s=0,dark=0;for(var t=0;t<2;t++)for(var a=0;a<N;a++){var line='';for(var b=0;b<N;b++)line+=t?M[b][a]:M[a][b];(line.match(/0{5,}|1{5,}/g)||[]).forEach(function(m){s+=m.length-2});for(var p=0;p+11<=N;p++){var w=line.substr(p,11);if(w==='10111010000'||w==='00001011101')s+=40}}
for(var y=0;y<N;y++)for(var x=0;x<N;x++){dark+=M[y][x];if(x<N-1&&y<N-1){var u=M[y][x]+M[y][x+1]+M[y+1][x]+M[y+1][x+1];if(u==0||u==4)s+=3}}return s+Math.floor(Math.abs(dark*20-N*N*10)/(N*N))*10}
var best=0,bs=1e9;for(var m=0;m<8;m++){apply(m);fmt(m);var sc=score();if(sc<bs){bs=sc;best=m}apply(m)}
apply(best);fmt(best);return M}
