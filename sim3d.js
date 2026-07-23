// ============ 3D 加工仿真与碰撞检测 ============
let sim3dScene=null;
function initSim3D(){
  if(sim3dInited) return;
  sim3dInited=true;
  const root=document.getElementById('sim3dRoot');

  root.innerHTML=`
    <!-- 顶部控制栏 -->
    <div class="card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2">
        <button class="btn btn-primary" id="simPlay"><i data-lucide="play" class="w-4 h-4"></i>运行仿真</button>
        <button class="btn btn-ghost" id="simPause"><i data-lucide="pause" class="w-4 h-4"></i>暂停</button>
        <button class="btn btn-ghost" id="simStep"><i data-lucide="step-forward" class="w-4 h-4"></i>单步</button>
        <button class="btn btn-danger" id="simReset"><i data-lucide="rotate-ccw" class="w-4 h-4"></i>重置</button>
      </div>
      <div class="w-px h-6 bg-[var(--border-soft)]"></div>
      <div class="flex items-center gap-3 text-xs">
        <label class="flex items-center gap-1.5 text-[var(--text-2)] cursor-pointer"><input type="checkbox" checked class="accent-blue-500">切削液</label>
        <label class="flex items-center gap-1.5 text-[var(--text-2)] cursor-pointer"><input type="checkbox" checked class="accent-blue-500">刀轨显示</label>
        <label class="flex items-center gap-1.5 text-[var(--text-2)] cursor-pointer"><input type="checkbox" class="accent-blue-500" id="triggerCollision">演示碰撞</label>
      </div>
      <div class="flex-1"></div>
      <div class="flex items-center gap-2 text-xs text-[var(--text-3)] mono">
        <span class="chip chip-success"><i data-lucide="zap" class="w-3 h-3"></i>Z-Buffer 高度图</span>
        <span class="chip chip-brand">60 FPS</span>
        <span class="chip chip-neutral">WASM</span>
      </div>
    </div>

    <!-- 主体三栏 -->
    <div class="grid grid-cols-12 gap-5">
      <!-- 左栏：资源 -->
      <div class="col-span-12 lg:col-span-3 space-y-5">
        <!-- 毛坯 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>毛坯定义</h3>
          <div class="card-elev p-3 mb-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center"><i data-lucide="box" class="w-5 h-5 text-amber-400"></i></div>
              <div class="flex-1">
                <div class="text-sm font-semibold text-white">铝合金 6061</div>
                <div class="text-[11px] text-[var(--text-3)] mono">100 × 80 × 30 mm</div>
              </div>
            </div>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex justify-between"><span class="text-[var(--text-3)]">分辨率</span><span class="mono text-cyan-300">256 × 256</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-3)]">顶点数</span><span class="mono text-cyan-300">65,536</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-3)]">已切削</span><span class="mono text-amber-300">12.4%</span></div>
            <div class="progress-track mt-1"><div class="progress-fill" style="width:12.4%;background:linear-gradient(90deg,#F59E0B,#EF4444)"></div></div>
          </div>
        </div>

        <!-- 刀具库 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>刀具库</h3>
          <div class="space-y-2">
            ${[
              {id:'T01',type:'φ10 立铣刀',mat:'硬质合金',active:true},
              {id:'T02',type:'φ6 球头刀',mat:'涂层',active:false},
              {id:'T03',type:'φ8 钻头',mat:'HSS',active:false},
              {id:'T04',type:'φ12 立铣刀',mat:'硬质合金',active:false},
              {id:'T05',type:'M6 丝锥',mat:'涂层',active:false},
            ].map(t=>`
              <div class="card-elev p-2.5 flex items-center gap-2 ${t.active?'border-blue-500/50 bg-blue-500/5':''}">
                <div class="w-8 h-8 rounded bg-gradient-to-br from-slate-500/20 to-slate-700/20 border border-slate-500/30 flex items-center justify-center mono text-[10px] font-bold text-slate-300">${t.id}</div>
                <div class="flex-1"><div class="text-xs text-white font-medium">${t.type}</div><div class="text-[10px] text-[var(--text-3)]">${t.mat}</div></div>
                ${t.active?'<span class="chip chip-brand">使用中</span>':'<span class="chip chip-neutral">就绪</span>'}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 夹具 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>夹具装配</h3>
          <div class="card-elev p-3 flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center"><i data-lucide="grip" class="w-5 h-5 text-cyan-400"></i></div>
            <div class="flex-1">
              <div class="text-sm font-semibold text-white">精密平口钳</div>
              <div class="text-[11px] text-[var(--text-3)]">AABB 包围盒已建立 · 实时碰撞监测</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中栏：3D 主舞台 -->
      <div class="col-span-12 lg:col-span-6">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>3D 仿真主舞台</h3>
            <div class="seg !p-0.5">
              <div class="seg-item active !text-[10px] !py-0.5">3D</div>
              <div class="seg-item !text-[10px] !py-0.5">俯视</div>
              <div class="seg-item !text-[10px] !py-0.5">正视</div>
              <div class="seg-item !text-[10px] !py-0.5">剖视</div>
            </div>
          </div>
          <div class="aspect-[4/3] rounded-xl border border-[var(--border-soft)] relative overflow-hidden" style="background:radial-gradient(ellipse at center,#0F1830 0%,#050810 100%)">
            <canvas id="sim3dCanvas" class="w-full h-full block"></canvas>
            <!-- 视角控制 -->
            <div class="absolute top-3 right-3 flex flex-col gap-1 bg-[var(--bg-elev)]/80 backdrop-blur rounded-lg p-1 border border-[var(--border)]">
              <button class="w-7 h-7 rounded flex items-center justify-center hover:bg-white/10" id="viewReset"><i data-lucide="home" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
              <button class="w-7 h-7 rounded flex items-center justify-center hover:bg-white/10" id="viewTop"><i data-lucide="square" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
              <button class="w-7 h-7 rounded flex items-center justify-center hover:bg-white/10" id="viewIso"><i data-lucide="box" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
            </div>
            <!-- 状态指示 -->
            <div class="absolute top-3 left-3 flex items-center gap-2 bg-[var(--bg-elev)]/80 backdrop-blur rounded-lg px-3 py-1.5 border border-[var(--border)]">
              <span class="led led-on"></span>
              <span class="text-xs text-emerald-300 mono" id="simStatus">就绪</span>
              <span class="text-xs text-[var(--text-3)] mono">·</span>
              <span class="text-xs text-cyan-300 mono" id="fpsCounter">60 FPS</span>
            </div>
            <!-- 切削液开关提示 -->
            <div class="absolute bottom-3 left-3 flex items-center gap-2 bg-[var(--bg-elev)]/80 backdrop-blur rounded-lg px-3 py-1.5 border border-[var(--border)]">
              <i data-lucide="droplets" class="w-3.5 h-3.5 text-cyan-400"></i>
              <span class="text-xs text-cyan-300 mono">COOLANT ON</span>
            </div>
          </div>

          <!-- 刀轨时间轴 -->
          <div class="mt-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs text-[var(--text-2)]">刀轨时间轴</span>
              <span class="text-xs text-cyan-300 mono" id="timelinePos">行 5/9 · 0.8s / 2.4s</span>
            </div>
            <div class="relative h-12 bg-[var(--bg-elev)] rounded-lg border border-[var(--border-soft)] overflow-hidden">
              <!-- 轨道刻度 -->
              <div class="absolute inset-0 flex items-center px-2">
                ${[0,1,2,3,4,5,6,7,8].map(i=>`<div class="flex-1 border-l border-[var(--border-soft)]/50 h-full flex items-center justify-center text-[9px] text-[var(--text-3)] mono">${i+1}</div>`).join('')}
              </div>
              <!-- 进度条 -->
              <div class="absolute left-0 top-0 bottom-0 bg-blue-500/15 border-r-2 border-blue-500" style="width:55%" id="timelineProg"></div>
              <!-- 当前位置 -->
              <div class="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_8px_#22D3EE]" style="left:55%" id="timelineCursor"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右栏：实时状态 -->
      <div class="col-span-12 lg:col-span-3 space-y-5">
        <!-- 实时坐标 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>实时状态</h3>
          <div class="space-y-2">
            <div class="card-elev p-3 flex items-center justify-between">
              <div><div class="text-[10px] text-[var(--text-3)] mono">X 轴坐标</div><div class="stat-num text-base text-red-300" id="xVal">+30.000</div></div>
              <div class="text-right"><div class="text-[10px] text-[var(--text-3)] mono">移动中</div><span class="led led-on"></span></div>
            </div>
            <div class="card-elev p-3 flex items-center justify-between">
              <div><div class="text-[10px] text-[var(--text-3)] mono">Y 轴坐标</div><div class="stat-num text-base text-blue-300" id="yVal">+20.000</div></div>
              <div class="text-right"><div class="text-[10px] text-[var(--text-3)] mono">停止</div><span class="led led-off"></span></div>
            </div>
            <div class="card-elev p-3 flex items-center justify-between">
              <div><div class="text-[10px] text-[var(--text-3)] mono">Z 轴坐标</div><div class="stat-num text-base text-emerald-300" id="zVal">+50.000</div></div>
              <div class="text-right"><div class="text-[10px] text-[var(--text-3)] mono">停止</div><span class="led led-off"></span></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 mt-3">
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">主轴转速</div><div class="stat-num text-sm text-cyan-300">1200 <span class="text-[10px] text-[var(--text-3)]">RPM</span></div></div>
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">进给率</div><div class="stat-num text-sm text-cyan-300">80 <span class="text-[10px] text-[var(--text-3)]">mm/min</span></div></div>
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">当前刀号</div><div class="stat-num text-sm text-fuchsia-300">T01</div></div>
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">切深</div><div class="stat-num text-sm text-amber-300">5.0 <span class="text-[10px] text-[var(--text-3)]">mm</span></div></div>
          </div>
        </div>

        <!-- G代码跟踪 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>G 代码实时跟踪</h3>
          <div class="mono text-[11px] space-y-0.5 bg-[#070A14] rounded-lg p-3 border border-[var(--border-soft)] max-h-40 overflow-y-auto" id="codeTrack">
            <div class="text-[var(--text-3)]">N10 G54 G90 G17 G21</div>
            <div class="text-[var(--text-3)]">N20 M03 S1200</div>
            <div class="text-[var(--text-3)]">N30 G00 X30 Y20</div>
            <div class="text-[var(--text-3)]">N40 G43 Z50 H01</div>
            <div class="text-cyan-300 bg-blue-500/15 -mx-3 px-3 py-0.5 border-l-2 border-blue-500">▶ N50 G98 G73 X30 Y20 Z-35 R2 Q5 F80</div>
            <div class="text-[var(--text-3)]">N60 G80</div>
            <div class="text-[var(--text-3)]">N70 G00 Z100</div>
            <div class="text-[var(--text-3)]">N80 M05</div>
            <div class="text-[var(--text-3)]">N90 M30</div>
          </div>
        </div>

        <!-- 碰撞检测 -->
        <div class="card p-4 border-emerald-500/30">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center"><i data-lucide="shield-check" class="w-4 h-4 text-emerald-400"></i></div>
            <div>
              <div class="text-sm font-bold text-white">碰撞检测</div>
              <div class="text-[10px] text-[var(--text-3)]">AABB 实时包围盒</div>
            </div>
            <span class="ml-auto chip chip-success">安全</span>
          </div>
          <div class="space-y-1.5 text-xs">
            <div class="flex justify-between"><span class="text-[var(--text-3)]">主轴-夹具距离</span><span class="mono text-emerald-300">24.6 mm</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-3)]">刀具-工作台距离</span><span class="mono text-emerald-300">85.0 mm</span></div>
            <div class="flex justify-between"><span class="text-[var(--text-3)]">超程检测</span><span class="mono text-emerald-300">未超程</span></div>
          </div>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();
  initThreeScene();
}

// ===== Three.js 场景 =====
function initThreeScene(){
  import('three').then(THREE=>{
    import('three/addons/controls/OrbitControls.js').then(({OrbitControls})=>{
      buildScene(THREE,OrbitControls);
    });
  }).catch(e=>{
    document.getElementById('sim3dCanvas').parentElement.innerHTML+='<div class="absolute inset-0 flex items-center justify-center text-amber-300 text-sm">3D 引擎加载失败，请检查网络</div>';
  });
}

function buildScene(THREE,OrbitControls){
  const canvas=document.getElementById('sim3dCanvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const W=()=>canvas.clientWidth||800,H=()=>canvas.clientHeight||600;
  renderer.setSize(W(),H(),false);

  const scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0x0A0F1C,400,1200);
  sim3dScene=scene;

  const camera=new THREE.PerspectiveCamera(45,W()/H(),0.1,5000);
  camera.position.set(220,180,280);
  camera.lookAt(0,40,0);

  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;
  controls.target.set(0,40,0);

  // 灯光
  scene.add(new THREE.AmbientLight(0x4A5578,0.6));
  const dir=new THREE.DirectionalLight(0xffffff,0.9);
  dir.position.set(150,200,100);
  scene.add(dir);
  const dir2=new THREE.DirectionalLight(0x60A5FA,0.4);
  dir2.position.set(-100,80,-80);
  scene.add(dir2);
  // 主轴聚光灯
  const spot=new THREE.SpotLight(0x22D3EE,0.8,300,Math.PI/6,0.4);
  spot.position.set(0,200,0);
  scene.add(spot);

  // 地面网格
  const grid=new THREE.GridHelper(400,20,0x1F2A44,0x152033);
  grid.position.y=-10;
  scene.add(grid);

  // === 机床底座 ===
  const baseMat=new THREE.MeshPhongMaterial({color:0x2A3550,shininess:30});
  const bed=new THREE.Mesh(new THREE.BoxGeometry(220,30,180),baseMat);
  bed.position.y=5;
  scene.add(bed);

  // 立柱
  const col=new THREE.Mesh(new THREE.BoxGeometry(40,180,180),baseMat);
  col.position.set(-90,105,0);
  scene.add(col);

  // 横梁
  const beam=new THREE.Mesh(new THREE.BoxGeometry(220,30,40),baseMat);
  beam.position.set(0,180,0);
  scene.add(beam);

  // Y 轴导轨（青色发光）
  const railMat=new THREE.MeshBasicMaterial({color:0x06B6D4});
  const rail1=new THREE.Mesh(new THREE.BoxGeometry(220,2,4),railMat);
  rail1.position.set(0,30,40);
  scene.add(rail1);
  const rail2=new THREE.Mesh(new THREE.BoxGeometry(220,2,4),railMat);
  rail2.position.set(0,30,-40);
  scene.add(rail2);

  // === 工作台 ===
  const tableMat=new THREE.MeshPhongMaterial({color:0x3B4666,shininess:60});
  const table=new THREE.Mesh(new THREE.BoxGeometry(160,10,140),tableMat);
  table.position.set(0,35,0);
  scene.add(table);

  // === 毛坯（Z-buffer 高度图演示核心）===
  // 用细分网格，顶点 Y 高度可动态修改
  const stockSize={x:80,z:60,res:32};
  const stockGeo=new THREE.PlaneGeometry(stockSize.x,stockSize.z,stockSize.res,stockSize.res);
  stockGeo.rotateX(-Math.PI/2);
  const stockMat=new THREE.MeshPhongMaterial({color:0xF59E0B,shininess:10,flatShading:false,vertexColors:false});
  const stock=new THREE.Mesh(stockGeo,stockMat);
  stock.position.set(0,40,0);
  scene.add(stock);
  // 备份原始顶点高度
  const stockPosAttr=stockGeo.attributes.position;
  const origHeights=new Float32Array(stockPosAttr.count);
  for(let i=0;i<stockPosAttr.count;i++) origHeights[i]=stockPosAttr.getY(i);

  // 毛坯线框（可视化切削）
  const wireGeo=new THREE.EdgesGeometry(stockGeo);
  const wire=new THREE.LineSegments(wireGeo,new THREE.LineBasicMaterial({color:0xFBBF24,transparent:true,opacity:0.15}));
  wire.position.copy(stock.position);
  scene.add(wire);

  // === 主轴 + 刀具（移动组件）===
  const spindleGroup=new THREE.Group();
  const spindle=new THREE.Mesh(
    new THREE.CylinderGeometry(14,14,50,24),
    new THREE.MeshPhongMaterial({color:0x222B40,shininess:80})
  );
  spindle.position.y=25;
  spindleGroup.add(spindle);
  // 主轴锥
  const cone=new THREE.Mesh(
    new THREE.CylinderGeometry(14,8,15,24),
    new THREE.MeshPhongMaterial({color:0x3B4666})
  );
  cone.position.y=-5;
  spindleGroup.add(cone);
  // 刀具
  const tool=new THREE.Mesh(
    new THREE.CylinderGeometry(3,3,30,12),
    new THREE.MeshPhongMaterial({color:0x22D3EE,emissive:0x06B6D4,emissiveIntensity:0.4})
  );
  tool.position.y=-25;
  spindleGroup.add(tool);
  // 刀尖光点
  const tip=new THREE.Mesh(
    new THREE.SphereGeometry(2,8,8),
    new THREE.MeshBasicMaterial({color:0xFFFFFF})
  );
  tip.position.y=-40;
  spindleGroup.add(tip);
  spindleGroup.position.set(0,180,0);
  scene.add(spindleGroup);

  // === 刀轨线（青色发光）===
  const toolpathPoints=[
    new THREE.Vector3(0,80,0),
    new THREE.Vector3(0,10,0),
    new THREE.Vector3(30,10,0),
    new THREE.Vector3(30,10,20),
    new THREE.Vector3(30,5,20),
    new THREE.Vector3(0,5,20),
    new THREE.Vector3(0,5,-20),
    new THREE.Vector3(30,5,-20),
    new THREE.Vector3(30,80,-20),
    new THREE.Vector3(0,80,0),
  ];
  const pathGeo=new THREE.BufferGeometry().setFromPoints(toolpathPoints);
  const toolpath=new THREE.Line(pathGeo,new THREE.LineBasicMaterial({color:0x22D3EE,transparent:true,opacity:0.7}));
  scene.add(toolpath);
  // 刀轨点
  toolpathPoints.forEach(p=>{
    const dot=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,8),new THREE.MeshBasicMaterial({color:0x06B6D4}));
    dot.position.copy(p);scene.add(dot);
  });

  // === 夹具（平口钳）===
  const clampMat=new THREE.MeshPhongMaterial({color:0x64748B});
  const clamp1=new THREE.Mesh(new THREE.BoxGeometry(10,25,40),clampMat);
  clamp1.position.set(-45,52,0);scene.add(clamp1);
  const clamp2=new THREE.Mesh(new THREE.BoxGeometry(10,25,40),clampMat);
  clamp2.position.set(45,52,0);scene.add(clamp2);

  // === 坐标轴指示 ===
  const axes=new THREE.AxesHelper(50);
  axes.position.set(-110,40,-70);
  scene.add(axes);

  // === 动画状态 ===
  let playing=false;
  let stepProgress=0;
  let currentStep=0;
  let collisionTriggered=false;
  let coolant=null;

  // 切削液粒子
  function makeCoolant(){
    const geo=new THREE.BufferGeometry();
    const n=80;const arr=new Float32Array(n*3);
    for(let i=0;i<n;i++){arr[i*3]=0;arr[i*3+1]=0;arr[i*3+2]=0}
    geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
    const mat=new THREE.PointsMaterial({color:0x22D3EE,size:2,transparent:true,opacity:0.6});
    return new THREE.Points(geo,mat);
  }

  // Z-buffer 切削函数：将刀具下方区域的高度图降低
  function cutStock(x,z,radius,depth){
    const pos=stockGeo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const vx=pos.getX(i);
      const vz=pos.getZ(i);
      const dx=vx-x,dz=vz-z;
      const dist=Math.sqrt(dx*dx+dz*dz);
      if(dist<radius){
        const newH=Math.max(-depth,pos.getY(i)-(radius-dist)*0.1-0.3);
        if(newH<pos.getY(i)) pos.setY(i,newH);
      }
    }
    pos.needsUpdate=true;
    stockGeo.computeVertexNormals();
    wireGeo.dispose();
    wire.geometry.dispose();
    wire.geometry=new THREE.EdgesGeometry(stockGeo);
  }

  // 沿路径插值
  function lerp(a,b,t){return a+(b-a)*t}
  function updateSim(dt){
    if(!playing||collisionTriggered) return;
    stepProgress+=dt*0.6;
    if(stepProgress>=1){
      stepProgress=0;
      currentStep=(currentStep+1)%(toolpathPoints.length-1);
      // 更新代码跟踪
      const track=document.getElementById('codeTrack');
      if(track){
        track.querySelectorAll('div').forEach((d,i)=>{
          d.className='text-[var(--text-3)]';
          if(i===currentStep+3){d.className='text-cyan-300 bg-blue-500/15 -mx-3 px-3 py-0.5 border-l-2 border-blue-500'}
        });
      }
      // 时间轴
      const pct=((currentStep)/(toolpathPoints.length-1))*100;
      const tl=document.getElementById('timelineProg');
      const tc=document.getElementById('timelineCursor');
      if(tl)tl.style.width=pct+'%';
      if(tc)tc.style.left=pct+'%';
      const tp=document.getElementById('timelinePos');
      if(tp)tp.textContent=`行 ${currentStep+1}/${toolpathPoints.length-1} · ${(currentStep*0.3).toFixed(1)}s / 2.4s`;
    }
    const a=toolpathPoints[currentStep];
    const b=toolpathPoints[currentStep+1];
    if(a&&b){
      spindleGroup.position.x=lerp(a.x,b.x,stepProgress);
      spindleGroup.position.y=lerp(a.y,b.y,stepProgress)+90; // 抬高到机床坐标
      spindleGroup.position.z=lerp(a.z,b.z,stepProgress);
      // 主轴旋转
      spindle.rotation.y+=dt*8;
      // 切削：当刀具在毛坯范围内且高度低于原始顶面时
      const toolX=spindleGroup.position.x;
      const toolZ=spindleGroup.position.z;
      const toolY=spindleGroup.position.y-90-40; // 刀尖位置（机床坐标系）
      if(toolY<10 && Math.abs(toolX)<40 && Math.abs(toolZ)<30){
        cutStock(toolX,toolZ,6,5);
      }
      // 更新坐标显示
      const x=document.getElementById('xVal'),y=document.getElementById('yVal'),z=document.getElementById('zVal');
      if(x)x.textContent=(toolX>=0?'+':'')+toolX.toFixed(3);
      if(y)y.textContent=(toolZ>=0?'+':'')+toolZ.toFixed(3);
      if(z)z.textContent=(toolY>=0?'+':'')+toolY.toFixed(3);

      // 碰撞检测演示
      const triggerCb=document.getElementById('triggerCollision');
      if(triggerCb&&triggerCb.checked&&!collisionTriggered){
        if(Math.abs(toolX)>40||Math.abs(toolZ)>30){
          triggerCollision();
          triggerCb.checked=false;
        }
      }
    }
  }

  function triggerCollision(){
    collisionTriggered=true;
    playing=false;
    document.getElementById('simStatus').textContent='报警';
    document.getElementById('simStatus').className='text-xs text-red-300 mono';
    toast('danger','碰撞报警！','刀具与夹具发生干涉 · 报警代码: GSK-EMG-5010 · 仿真已停止');
    // 主轴变红
    spindle.material.emissive=new THREE.Color(0xEF4444);
    spindle.material.emissiveIntensity=0.6;
    tool.material.emissive=new THREE.Color(0xEF4444);
  }

  // FPS 计数
  let lastT=performance.now(),frameCount=0,fps=60;
  function animate(){
    requestAnimationFrame(animate);
    const now=performance.now();
    const dt=Math.min(0.05,(now-lastT)/1000);
    lastT=now;
    frameCount++;
    if(frameCount%30===0){
      fps=Math.round(1/dt);
      const el=document.getElementById('fpsCounter');
      if(el)el.textContent=fps+' FPS';
    }
    updateSim(dt);
    controls.update();
    renderer.render(scene,camera);
  }
  animate();

  // 响应尺寸
  const ro=new ResizeObserver(()=>{renderer.setSize(W(),H(),false);camera.aspect=W()/H();camera.updateProjectionMatrix()});
  ro.observe(canvas);

  // 视角按钮
  document.getElementById('viewReset').onclick=()=>{camera.position.set(220,180,280);controls.target.set(0,40,0);controls.update()};
  document.getElementById('viewTop').onclick=()=>{camera.position.set(0,400,0);controls.target.set(0,40,0);controls.update()};
  document.getElementById('viewIso').onclick=()=>{camera.position.set(180,140,180);controls.target.set(0,40,0);controls.update()};

  // 控制按钮
  document.getElementById('simPlay').onclick=()=>{
    playing=true;
    if(collisionTriggered){
      // 重置碰撞
      collisionTriggered=false;
      spindle.material.emissive=new THREE.Color(0x000000);
      tool.material.emissive=new THREE.Color(0x06B6D4);
    }
    document.getElementById('simStatus').textContent='运行中';
    document.getElementById('simStatus').className='text-xs text-emerald-300 mono';
    toast('success','仿真启动','WASM 刀轨解析器已加载 · Z-Buffer 高度图算法运行中');
  };
  document.getElementById('simPause').onclick=()=>{
    playing=false;
    document.getElementById('simStatus').textContent='已暂停';
    document.getElementById('simStatus').className='text-xs text-amber-300 mono';
  };
  document.getElementById('simStep').onclick=()=>{
    if(collisionTriggered)return;
    stepProgress=0;
    currentStep=(currentStep+1)%(toolpathPoints.length-1);
    const a=toolpathPoints[currentStep],b=toolpathPoints[currentStep+1];
    if(a&&b){
      spindleGroup.position.set((a.x+b.x)/2,(a.y+b.y)/2+90,(a.z+b.z)/2);
    }
  };
  document.getElementById('simReset').onclick=()=>{
    playing=false;collisionTriggered=false;stepProgress=0;currentStep=0;
    // 重置毛坯
    const pos=stockGeo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,origHeights[i]);
    pos.needsUpdate=true;stockGeo.computeVertexNormals();
    wire.geometry.dispose();wire.geometry=new THREE.EdgesGeometry(stockGeo);
    spindle.material.emissive=new THREE.Color(0x000000);
    tool.material.emissive=new THREE.Color(0x06B6D4);
    spindleGroup.position.set(0,180,0);
    document.getElementById('simStatus').textContent='就绪';
    document.getElementById('simStatus').className='text-xs text-emerald-300 mono';
    toast('info','已重置','毛坯顶点高度已恢复 · 刀具回到初始位置');
  };
}
