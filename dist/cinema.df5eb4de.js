var ee="attribute vec2 a; varying vec2 vUv; void main(){ vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }",te=`
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime, uMix, uFade, uGrain;
uniform sampler2D uImgA, uDepA, uImgB, uDepB;
uniform vec4 uCamA, uCamB;      // x, y: camera shift (image units) \xB7 z: depth push \xB7 w: zoom
uniform vec4 uFitA, uFitB;      // x: image aspect \xB7 y, z: crop centre \xB7 w: depth focus

vec2 coverScale(float asp){ float sa = uRes.x / uRes.y; return sa > asp ? vec2(1.0, asp / sa) : vec2(sa / asp, 1.0); }

vec3 shot(sampler2D img, sampler2D dep, vec4 cam, vec4 fit){
  vec2 c = fit.yz;
  vec2 q = (vUv - 0.5) * coverScale(fit.x) / cam.w;
  q.y = -q.y;                                   // images are stored top-down
  vec2 p = c + q;
  for (int i = 0; i < 6; i++) {                 // find the pixel that lands here after the depth shift
    float k = texture2D(dep, p).r - fit.w;
    p = c + q / (1.0 + cam.z * k) - cam.xy * k;
  }
  return texture2D(img, clamp(p, 0.001, 0.999)).rgb;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec3 col = shot(uImgA, uDepA, uCamA, uFitA);
  if (uMix > 0.001) {
    vec3 b = shot(uImgB, uDepB, uCamB, uFitB);
    float m = smoothstep(0.0, 1.0, uMix);
    col = mix(col, b, m) + vec3(1.0, 0.72, 0.45) * 0.10 * sin(m * 3.14159);   // a warm breath at the cut
  }
  // film grade: a touch of contrast, teal shadows, warm highlights
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);
  col += vec3(-0.012, 0.004, 0.02) * (1.0 - l) + vec3(0.025, 0.01, -0.02) * l;
  // drifting embers, nearest layer of the shot
  vec2 sp = vUv * vec2(uRes.x / uRes.y, 1.0);
  float glow = 0.0;
  for (int i = 0; i < 14; i++) {
    float f = float(i);
    vec2 o = vec2(fract(sin(f * 91.7) * 47.3), fract(uTime * (0.012 + 0.01 * fract(f * 0.37)) + fract(f * 0.61)));
    o.x = o.x * uRes.x / uRes.y + sin(uTime * 0.3 + f) * 0.03;
    float r = 0.004 + 0.006 * fract(f * 0.53);
    glow += smoothstep(r, 0.0, length(sp - o)) * (0.35 + 0.65 * fract(f * 0.71)) * smoothstep(0.0, 0.25, o.y) * smoothstep(1.0, 0.7, o.y);
  }
  col += vec3(1.0, 0.62, 0.3) * glow * 0.55;
  // vignette, grain, fade to black
  vec2 v = vUv - 0.5; col *= 1.0 - dot(v, v) * 0.9;
  col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col * (1.0 - uFade), 1.0);
}`,v=(i,o,n)=>Math.min(n,Math.max(o,i)),j=i=>i*i*(3-2*i),w=(i,o,n)=>i+(o-i)*n;function K(i){return new Promise((o,n)=>{let s=new Image;s.decoding="async",s.onload=()=>s.decode?s.decode().catch(()=>{}).then(()=>o(s)):o(s),s.onerror=()=>n(new Error("image failed: "+i)),s.src=i})}async function re(i,o={}){let n=o.shots||[],s=!!o.low,M=!!o.still,e=i.getContext("webgl",{antialias:!1,alpha:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"high-performance"});if(!e||!n.length)throw new Error("WebGL unavailable");let L=(t,r)=>{let a=e.createShader(t);if(e.shaderSource(a,r),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(a));return a},l=e.createProgram();if(e.attachShader(l,L(e.VERTEX_SHADER,ee)),e.attachShader(l,L(e.FRAGMENT_SHADER,te)),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(l));e.useProgram(l);let X=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,X),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let C=e.getAttribLocation(l,"a");e.enableVertexAttribArray(C),e.vertexAttribPointer(C,2,e.FLOAT,!1,0,0);let u={};["uRes","uTime","uMix","uFade","uGrain","uImgA","uDepA","uImgB","uDepB","uCamA","uCamB","uFitA","uFitB"].forEach(t=>u[t]=e.getUniformLocation(l,t)),e.uniform1i(u.uImgA,0),e.uniform1i(u.uDepA,1),e.uniform1i(u.uImgB,2),e.uniform1i(u.uDepB,3);function G(t){let r=e.createTexture();return e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,t),r}let D=!1,m=n.map(()=>null);async function W(t){if(m[t])return m[t];let r=n[t],[a,p]=await Promise.all([K(r.src),K(r.depth)]);return m[t]={img:G(a),dep:G(p),asp:a.naturalWidth/a.naturalHeight},m[t]}await W(0),(async()=>{for(let t=1;t<n.length;t++){if(D)return;try{await W(t)}catch{}}})();let k=Math.min(window.devicePixelRatio||1,s?1.25:1.6),E=1,A=1;function N(){E=Math.max(1,Math.round((i.clientWidth||innerWidth)*k)),A=Math.max(1,Math.round((i.clientHeight||innerHeight)*k)),i.width=E,i.height=A,e.viewport(0,0,E,A),_=!0}let U=o.hold||8.2,B=o.mix||1.9,J=o.first||U,Q=o.loop!==!1,q=!1,g=0,h=-1,R=M?3:0,d=0,H=0,F=0,y=0,_=!0,f={x:0,y:0,sx:0,sy:0};function O(t,r,a){let p=t.move||{},T=p.from||[-.01,0,0,1.08],c=p.to||[.01,.004,.12,1.16],x=j(v(r,0,1));return[w(T[0],c[0],x)+f.sx*.008,w(T[1],c[1],x)+f.sy*.005,w(T[2],c[2],x)+a*.18,w(T[3],c[3],x)*(1+a*.32)]}function z(t,r){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r.img),e.activeTexture(e.TEXTURE0+t+1),e.bindTexture(e.TEXTURE_2D,r.dep)}function P(){let t=n[g],r=m[g],a=U+B,p=j(v(y,0,1));z(0,r),e.uniform4fv(u.uCamA,O(t,R/a,p)),e.uniform4f(u.uFitA,r.asp,t.fx!=null?t.fx:.5,t.fy!=null?t.fy:.5,t.focus!=null?t.focus:.35);let T=0;if(h>=0&&m[h]){let c=n[h],x=m[h];T=v(d/B,0,1),z(2,x),e.uniform4fv(u.uCamB,O(c,d/a,p)),e.uniform4f(u.uFitB,x.asp,c.fx!=null?c.fx:.5,c.fy!=null?c.fy:.5,c.focus!=null?c.focus:.35)}e.uniform2f(u.uRes,E,A),e.uniform1f(u.uTime,H),e.uniform1f(u.uMix,T),e.uniform1f(u.uGrain,s?.035:.045),e.uniform1f(u.uFade,0),e.drawArrays(e.TRIANGLES,0,3)}function Z(t){if(H+=t,f.sx+=(f.x-f.sx)*(1-Math.exp(-t*2)),f.sy+=(f.y-f.sy)*(1-Math.exp(-t*2)),y+=(F-y)*(1-Math.exp(-t*4)),R+=t,h<0&&R>(g===0&&!q?J:U)&&n.length>1)for(let r=1;r<n.length;r++){let a=(g+r)%n.length;if(!Q&&a<=g)break;if(m[a]){h=a,d=0,a<g&&(q=!0),o.onShot&&o.onShot(a);break}}h>=0&&(d+=t,d>=B&&(g=h,h=-1,R=d,d=0))}let I=0,S=!1,b=0;function V(t){I=requestAnimationFrame(V);let r=Math.min(.25,(t-(b||t))/1e3);if(b=t,M){if(y=F,!_)return;_=!1,P();return}Z(r),P()}function $(){S||D||(S=!0,b=0,I=requestAnimationFrame(V))}function Y(){S=!1,cancelAnimationFrame(I)}return N(),P(),o.onShot&&o.onShot(0),{resize:N,resume:$,pause:Y,setProgress(t){F=v(t,0,1),_=!0},setPointer(t,r){f.x=v(t,-1,1),f.y=v(r,-1,1)},dispose(){D=!0,Y(),m.forEach(r=>{r&&(e.deleteTexture(r.img),e.deleteTexture(r.dep))}),e.deleteBuffer(X),e.deleteProgram(l);let t=e.getExtension("WEBGL_lose_context");t&&t.loseContext()}}}export{re as start};
