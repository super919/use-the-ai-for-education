// ============ GSK 25iM-H 机床面板高保真仿真（含实物对照） ============
function initPanel(){
  if(panelInited) return;
  panelInited=true;
  const root=document.getElementById('panelRoot');

  root.innerHTML=`
    <div class="grid grid-cols-12 gap-5">
      <!-- 左侧：3D 机床预览 + 状态机 -->
      <div class="col-span-12 lg:col-span-5 space-y-5">
        <!-- 3D 机床预览 -->
        <div class="card p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>VMC-640 机床预览</h3>
            <div class="flex items-center gap-2">
              <span class="led led-on"></span>
              <span class="text-xs text-emerald-300 mono">READY</span>
            </div>
          </div>
          <div class="aspect-[4/3] rounded-xl border border-[var(--border-soft)] relative overflow-hidden grid-bg" style="background:radial-gradient(ellipse at center,#0F1830 0%,#070A14 100%)">
            <!-- 机床简笔视图 -->
            <svg viewBox="0 0 400 300" class="w-full h-full">
              <defs>
                <linearGradient id="machineGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B4666"/><stop offset="1" stop-color="#1A2234"/></linearGradient>
                <linearGradient id="bedGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22D3EE" stop-opacity=".2"/><stop offset="1" stop-color="#06B6D4" stop-opacity=".05"/></linearGradient>
              </defs>
              <!-- 底座 -->
              <rect x="40" y="220" width="320" height="50" fill="url(#machineGrad)" stroke="#3B4666" stroke-width="1"/>
              <!-- 立柱 -->
              <rect x="60" y="60" width="60" height="170" fill="url(#machineGrad)" stroke="#3B4666" stroke-width="1"/>
              <!-- 横梁 -->
              <rect x="60" y="60" width="280" height="30" fill="url(#machineGrad)" stroke="#3B4666" stroke-width="1"/>
              <!-- 主轴 -->
              <rect x="220" y="90" width="40" height="80" fill="#222B40" stroke="#3B82F6" stroke-width="1.5"/>
              <rect x="225" y="170" width="30" height="20" fill="#3B4666"/>
              <!-- 刀具 -->
              <line x1="240" y1="190" x2="240" y2="210" stroke="#06B6D4" stroke-width="2"/>
              <circle cx="240" cy="212" r="2" fill="#22D3EE"/>
              <!-- 工作台 -->
              <rect x="100" y="200" width="220" height="20" fill="url(#bedGrad)" stroke="#22D3EE" stroke-width="1" stroke-opacity=".4"/>
              <!-- 毛坯 -->
              <rect x="220" y="180" width="40" height="20" fill="#F59E0B" fill-opacity=".3" stroke="#F59E0B" stroke-width="1"/>
              <!-- 坐标轴指示 -->
              <g font-family="JetBrains Mono" font-size="10" font-weight="bold">
                <line x1="240" y1="220" x2="290" y2="220" stroke="#EF4444" stroke-width="1.5" marker-end="url(#arrowX)"/>
                <text x="295" y="223" fill="#EF4444">X+</text>
                <line x1="240" y1="220" x2="240" y2="270" stroke="#10B981" stroke-width="1.5" marker-end="url(#arrowZ)"/>
                <text x="245" y="265" fill="#10B981">Z+</text>
                <line x1="240" y1="220" x2="220" y2="240" stroke="#3B82F6" stroke-width="1.5" marker-end="url(#arrowY)"/>
                <text x="205" y="245" fill="#3B82F6">Y+</text>
              </g>
              <defs>
                <marker id="arrowX" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#EF4444"/></marker>
                <marker id="arrowY" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#3B82F6"/></marker>
                <marker id="arrowZ" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#10B981"/></marker>
              </defs>
              <!-- 信息标签 -->
              <g font-family="JetBrains Mono" font-size="9" fill="#9CA8BD">
                <text x="50" y="55">VMC-640</text>
                <text x="280" y="55">SPINDLE</text>
                <text x="300" y="195">WORK</text>
              </g>
            </svg>
            <!-- 视角控制 -->
            <div class="absolute top-2 right-2 flex flex-col gap-1">
              <button class="w-7 h-7 rounded-md bg-[var(--bg-elev)]/80 border border-[var(--border)] flex items-center justify-center hover:border-blue-500/50"><i data-lucide="rotate-cw" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
              <button class="w-7 h-7 rounded-md bg-[var(--bg-elev)]/80 border border-[var(--border)] flex items-center justify-center hover:border-blue-500/50"><i data-lucide="zoom-in" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
              <button class="w-7 h-7 rounded-md bg-[var(--bg-elev)]/80 border border-[var(--border)] flex items-center justify-center hover:border-blue-500/50"><i data-lucide="maximize-2" class="w-3.5 h-3.5 text-[var(--text-2)]"></i></button>
            </div>
            <!-- 视角标签 -->
            <div class="absolute bottom-2 left-2 seg !p-0.5">
              <div class="seg-item active !text-[10px] !py-0.5 !px-2">正视图</div>
              <div class="seg-item !text-[10px] !py-0.5 !px-2">俯视图</div>
              <div class="seg-item !text-[10px] !py-0.5 !px-2">侧视图</div>
              <div class="seg-item !text-[10px] !py-0.5 !px-2">ISO</div>
            </div>
          </div>
          <!-- 实时坐标 -->
          <div class="grid grid-cols-3 gap-2 mt-3">
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">X 轴</div><div class="mono text-base text-red-300 stat-num">+30.000</div></div>
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">Y 轴</div><div class="mono text-base text-blue-300 stat-num">+20.000</div></div>
            <div class="card-elev p-2.5 text-center"><div class="text-[10px] text-[var(--text-3)] mono">Z 轴</div><div class="mono text-base text-emerald-300 stat-num">+50.000</div></div>
          </div>
        </div>

        <!-- 状态机 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>状态机 (XState)</h3>
          <div class="text-[11px] text-[var(--text-3)] mb-3">当前状态：<span class="text-emerald-300 mono font-semibold">MDI</span> · 非法操作将被拦截</div>
          <div class="flex items-center justify-between gap-1">
            ${['复位','手动','MDI','自动','报警'].map((s,i)=>{
              const states=['done','done','active','idle','idle'];
              const cls=states[i]==='active'?'bg-blue-500 text-white border-blue-400 shadow-[0_0_12px_rgba(59,130,246,.5)]':states[i]==='done'?'bg-emerald-500/20 text-emerald-300 border-emerald-500/40':states[i]==='idle'?'bg-[var(--bg-elev)] text-[var(--text-3)] border-[var(--border)]':'bg-red-500/20 text-red-300 border-red-500/40';
              return `<div class="flex-1 text-center"><div class="px-2 py-2 rounded-lg border text-[11px] font-semibold ${cls}">${s}</div>${i<4?'<div class="text-[var(--text-3)] text-xs mt-1">→</div>':''}</div>`;
            }).join('')}
          </div>
          <div class="mt-3 pt-3 border-t border-[var(--border-soft)] grid grid-cols-2 gap-2 text-xs">
            <div class="flex items-center gap-2"><span class="led led-on"></span><span class="text-[var(--text-2)]">机床已回零</span></div>
            <div class="flex items-center gap-2"><span class="led led-on"></span><span class="text-[var(--text-2)]">主轴就绪</span></div>
            <div class="flex items-center gap-2"><span class="led led-off"></span><span class="text-[var(--text-3)]">门未关紧</span></div>
            <div class="flex items-center gap-2"><span class="led led-warn"></span><span class="text-amber-300">冷却液关</span></div>
          </div>
        </div>
      </div>

      <!-- 右侧：GSK 25iM-H 面板 -->
      <div class="col-span-12 lg:col-span-7">
        <div class="card p-5">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>GSK 25iM-H 操作面板</h3>
              <div class="text-[11px] text-[var(--text-3)] mt-1">像素级还原 · 按下高亮 + Web Audio 反馈 · 实物对照</div>
            </div>
            <div class="seg" id="panelViewSeg">
              <div class="seg-item active !text-[11px] !py-1 !px-3" data-mode="sim">仿真面板</div>
              <div class="seg-item !text-[11px] !py-1 !px-3" data-mode="real">实物面板</div>
              <div class="seg-item !text-[11px] !py-1 !px-3" data-mode="compare">左右对照</div>
            </div>
          </div>

          <div id="panelContentArea">
            <!-- 仿真视图 -->
            <div id="simHome"><div id="simView" class="panel-view">
              <!-- CRT 屏幕 -->
              <div class="crt-screen p-4 mb-4 font-mono text-xs">
                <div class="flex items-center justify-between border-b border-cyan-400/30 pb-1 mb-2">
                  <span class="text-cyan-300">PROGRAM &nbsp; O0012</span>
                  <span class="text-cyan-400/70">MDI &nbsp; **** &nbsp; 09:42:18</span>
                </div>
                <div class="grid grid-cols-2 gap-3 mb-2">
                  <div>
                    <div class="text-cyan-400/60 mb-0.5">ABSOLUTE POSITION</div>
                    <div class="text-cyan-300">X &nbsp; +30.000</div>
                    <div class="text-cyan-300">Y &nbsp; +20.000</div>
                    <div class="text-cyan-300">Z &nbsp; +50.000</div>
                  </div>
                  <div>
                    <div class="text-cyan-400/60 mb-0.5">RELATIVE / DIST</div>
                    <div class="text-cyan-300">U &nbsp; &nbsp;0.000</div>
                    <div class="text-cyan-300">V &nbsp; &nbsp;0.000</div>
                    <div class="text-cyan-300">W &nbsp; &nbsp;0.000</div>
                  </div>
                </div>
                <div class="border-t border-cyan-400/30 pt-1.5">
                  <div class="text-cyan-400/60 mb-0.5">PROGRAM</div>
                  <div class="text-cyan-200">N50 G98 G73 X30 Y20 Z-35 R2 Q5 F80</div>
                  <div class="text-cyan-400/80">N60 G80</div>
                  <div class="text-cyan-400/80">N70 G00 Z100</div>
                </div>
                <div class="flex items-center justify-between mt-2 pt-1.5 border-t border-cyan-400/30 text-cyan-400/70">
                  <span>S 1200 &nbsp; F 80 &nbsp; T01</span>
                  <span>PART CNT 023</span>
                </div>
                <!-- 软键 -->
                <div class="grid grid-cols-6 gap-1 mt-3">
                  ${['F1','F2','F3','F4','F5','F6'].map(f=>`<div class="text-center text-[9px] py-1 bg-cyan-400/10 rounded text-cyan-300 border border-cyan-400/20">${f}</div>`).join('')}
                </div>
              </div>

              <!-- 功能键区 -->
              <div class="grid grid-cols-6 gap-2 mb-3">
                ${[
                  ['POS','坐标','blue'],
                  ['PROG','程序','blue'],
                  ['OFS','刀补','blue'],
                  ['SET','设置','blue'],
                  ['SYS','系统','blue'],
                  ['GRP','图形','blue'],
                ].map(([k,l,c])=>`<button class="panel-key !h-12 flex-col !text-[11px]" data-key="${k}"><span class="font-bold">${k}</span><span class="text-[9px] opacity-70">${l}</span></button>`).join('')}
              </div>

              <!-- 数字键盘 + 编辑键 -->
              <div class="grid grid-cols-7 gap-2 mb-4">
                <!-- 字母行1 -->
                ${['O','P','N','G','X','U','W'].map(k=>`<button class="panel-key !h-10" data-key="${k}">${k}</button>`).join('')}
                <!-- 字母行2 -->
                ${['Y','V','Z','A','B','C','I'].map(k=>`<button class="panel-key !h-10" data-key="${k}">${k}</button>`).join('')}
                <!-- 字母行3 -->
                ${['J','K','F','R','S','T','M'].map(k=>`<button class="panel-key !h-10" data-key="${k}">${k}</button>`).join('')}
                <!-- 数字行 -->
                ${['7','8','9','/','SP','EOB','CAN'].map(k=>`<button class="panel-key !h-10 ${k==='CAN'?'warn':''}" data-key="${k}">${k==='SP'?'␣':k==='EOB'?'EOB;':k==='CAN'?'CAN':k}</button>`).join('')}
                <!-- 数字行2 -->
                ${['4','5','6','*','RESET','ALTER','INS'].map(k=>`<button class="panel-key !h-10 ${k==='RESET'?'danger':''}" data-key="${k}">${k}</button>`).join('')}
                <!-- 数字行3 -->
                ${['1','2','3','-','DELETE','INPUT','SHIFT'].map(k=>`<button class="panel-key !h-10 ${k==='INPUT'?'soft':''}" data-key="${k}">${k}</button>`).join('')}
                <!-- 底部 -->
                ${['0','.','+','-','PAGE↓','PAGE↑','HELP'].map(k=>`<button class="panel-key !h-10" data-key="${k}">${k}</button>`).join('')}
              </div>

              <!-- 机床操作面板 -->
              <div class="grid grid-cols-12 gap-3 pt-4 border-t border-[var(--border-soft)]">
                <!-- 模式选择旋钮 -->
                <div class="col-span-4 text-center">
                  <div class="text-[11px] text-[var(--text-3)] mb-2 mono uppercase">模式选择</div>
                  <div class="relative w-32 h-32 mx-auto">
                    <div class="absolute inset-0 knob !cursor-pointer" id="modeKnob" style="transform:rotate(60deg)"></div>
                    ${['EDIT','MEM','MDI','JOG','HANDLE','ZRN'].map((m,i)=>{
                      const angle=-90+i*60;
                      const rad=angle*Math.PI/180;
                      const r=58;
                      const x=50+Math.cos(rad)*r;
                      const y=50+Math.sin(rad)*r;
                      return `<div class="absolute text-[10px] font-bold ${m==='MDI'?'text-blue-300':'text-[var(--text-3)]'}" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%)">${m}</div>`;
                    }).join('')}
                  </div>
                </div>
                <!-- 进给倍率 -->
                <div class="col-span-3 text-center">
                  <div class="text-[11px] text-[var(--text-3)] mb-2 mono uppercase">进给倍率</div>
                  <div class="relative w-24 h-24 mx-auto">
                    <div class="absolute inset-0 knob" id="feedKnob" style="transform:rotate(0deg)"></div>
                  </div>
                  <div class="stat-num text-cyan-300 text-base mt-2" id="feedVal">80%</div>
                </div>
                <!-- 主轴倍率 -->
                <div class="col-span-3 text-center">
                  <div class="text-[11px] text-[var(--text-3)] mb-2 mono uppercase">主轴倍率</div>
                  <div class="relative w-24 h-24 mx-auto">
                    <div class="absolute inset-0 knob" id="spindleKnob" style="transform:rotate(20deg)"></div>
                  </div>
                  <div class="stat-num text-cyan-300 text-base mt-2">100%</div>
                </div>
                <!-- 急停 + 启动 -->
                <div class="col-span-2 flex flex-col items-center justify-center gap-3">
                  <div class="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-4 border-red-900 shadow-lg shadow-red-500/30 flex flex-col items-center justify-center text-white pulse-ring" id="estopBtn"><i data-lucide="octagon-x" class="w-4 h-4"></i><span class="text-[9px] font-bold leading-none mt-0.5">急停</span></div>
                  <div class="flex gap-2">
                    <button class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 border-2 border-emerald-800 shadow-lg shadow-emerald-500/30 flex items-center justify-center"><i data-lucide="play" class="w-4 h-4 text-white"></i></button>
                    <button class="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-800 flex items-center justify-center"><i data-lucide="pause" class="w-4 h-4 text-white"></i></button>
                  </div>
                </div>
              </div>

              <!-- 操作日志 -->
              <div class="mt-4 pt-4 border-t border-[var(--border-soft)]">
                <div class="flex items-center justify-between mb-2">
                  <div class="text-xs font-semibold text-white">操作日志 (XState 事件流)</div>
                  <span class="chip chip-success">符合 SOP</span>
                </div>
                <div class="bg-[#070A14] rounded-lg p-3 border border-[var(--border-soft)] max-h-32 overflow-y-auto mono text-[11px] space-y-1" id="opLog">
                  <div class="text-emerald-300">[09:41:02] MODE_CHANGE → MDI</div>
                  <div class="text-cyan-300">[09:41:15] PROG_EDIT → 输入 O0012</div>
                  <div class="text-cyan-300">[09:41:28] INPUT → G73 X30 Y20 Z-35 R2 Q5 F80</div>
                  <div class="text-amber-300">[09:42:01] SPINDLE_ON → S1200 CW</div>
                  <div class="text-[var(--text-3)]">[09:42:18] 等待 CYCLE_START...</div>
                </div>
              </div>
            </div></div>

            <!-- 实物视图 -->
            <div id="realView" class="panel-view hidden">
              <div class="relative rounded-xl border border-[var(--border-soft)] overflow-hidden bg-[#0A0E17]">
                <img src="assets/操作面板.jpg" class="w-full h-auto object-contain" alt="GSK 25iM-H 实物面板">
                <!-- 热点标注 -->
                <button class="photo-hotspot" style="left:6%;top:16%" data-label="USB / 网络接口" data-detail="用于程序导入、DNC 在线加工及系统数据备份"></button>
                <button class="photo-hotspot" style="left:32%;top:22%" data-label="8.4″ LCD 显示屏" data-detail="显示程序、绝对/相对坐标、刀具补偿、图形仿真与报警信息"></button>
                <button class="photo-hotspot" style="left:78%;top:16%" data-label="MDI 字母数字键盘" data-detail="输入 G/M/S/F/T 等地址符、数字与编辑指令"></button>
                <button class="photo-hotspot" style="left:78%;top:42%" data-label="页面/功能软键" data-detail="POS · PROG · OFS/SET · SYS · INFO · GRA 六大功能页面"></button>
                <button class="photo-hotspot" style="left:10%;top:58%" data-label="模式选择旋钮" data-detail="EDIT / MEM / MDI / JOG / HANDLE / ZRN 六种工作模式"></button>
                <button class="photo-hotspot" style="left:10%;top:74%" data-label="急停按钮 (E-STOP)" data-detail="红色蘑菇头，按下后切断伺服使能并进入 EMG 报警态"></button>
                <button class="photo-hotspot" style="left:42%;top:58%" data-label="轴方向 / 倍率键区" data-detail="+X -X +Y -Y +Z -Z 手动进给与快速移动选择"></button>
                <button class="photo-hotspot" style="left:58%;top:58%" data-label="辅助功能键区" data-detail="主轴正转/反转/停止、冷却、润滑、照明、换刀等 M 功能"></button>
                <button class="photo-hotspot" style="left:34%;top:86%" data-label="进给倍率旋钮" data-detail="调节 F 指令实际进给速度，范围 0%–150%"></button>
                <button class="photo-hotspot" style="left:54%;top:86%" data-label="主轴倍率旋钮" data-detail="调节 S 指令主轴转速，范围 50%–120%"></button>
                <button class="photo-hotspot" style="left:82%;top:80%" data-label="循环启动 / 进给保持" data-detail="绿色 CYCLE START 启动程序，黄色/红色 FEED HOLD 暂停进给"></button>
                <button class="photo-hotspot" style="left:10%;top:86%" data-label="钥匙开关" data-detail="机床电源等级与操作权限管理"></button>
                <div class="absolute bottom-3 left-3 right-3 bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                  <div class="text-xs font-semibold text-white mb-1" id="realLabel">点击标注点查看说明</div>
                  <div class="text-[11px] text-[var(--text-2)]" id="realDetail">将鼠标悬停或点击面板上的高亮点，查看各功能区说明。</div>
                </div>
              </div>
              <div class="mt-3 grid grid-cols-3 gap-2 text-[11px] text-[var(--text-2)]">
                <div class="card-elev p-2"><span class="text-blue-300 font-semibold">上区</span> CRT + MDI 键盘</div>
                <div class="card-elev p-2"><span class="text-amber-300 font-semibold">中区</span> 模式/轴/功能键</div>
                <div class="card-elev p-2"><span class="text-emerald-300 font-semibold">下区</span> 倍率旋钮 + 启停</div>
              </div>
            </div>

            <!-- 对照视图 -->
            <div id="compareView" class="panel-view hidden">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <div class="text-[11px] text-[var(--text-3)] mb-2 text-center">实物面板（GSK 25iM-H）</div>
                  <div class="rounded-xl border border-[var(--border-soft)] overflow-hidden">
                    <img src="assets/操作面板.jpg" class="w-full h-auto object-contain" alt="GSK 25iM-H 实物面板">
                  </div>
                </div>
                <div>
                  <div class="text-[11px] text-[var(--text-3)] mb-2 text-center">高保真仿真面板</div>
                  <div id="compareSimContainer" class="rounded-xl border border-[var(--border-soft)] overflow-hidden"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();

  // 视图切换
  function setPanelMode(mode){
    document.querySelectorAll('#panelViewSeg .seg-item').forEach(it=>it.classList.toggle('active', it.dataset.mode===mode));
    document.querySelectorAll('.panel-view').forEach(v=>v.classList.add('hidden'));
    const simView=document.getElementById('simView');
    const simHome=document.getElementById('simHome');
    const compareSim=document.getElementById('compareSimContainer');
    if(mode==='sim'){
      simHome.appendChild(simView);
      simView.classList.remove('hidden');
    } else if(mode==='real'){
      document.getElementById('realView').classList.remove('hidden');
    } else if(mode==='compare'){
      compareSim.appendChild(simView);
      document.getElementById('compareView').classList.remove('hidden');
      simView.classList.remove('hidden');
    }
  }
  document.querySelectorAll('#panelViewSeg .seg-item').forEach(btn=>{
    btn.addEventListener('click',()=>setPanelMode(btn.dataset.mode));
  });

  // 实物热点交互
  root.querySelectorAll('.photo-hotspot').forEach(hs=>{
    const show=()=>{
      document.getElementById('realLabel').textContent=hs.dataset.label;
      document.getElementById('realDetail').textContent=hs.dataset.detail;
      hs.style.zIndex=20;
    };
    const hide=()=>{
      hs.style.zIndex=10;
    };
    hs.addEventListener('mouseenter',show);
    hs.addEventListener('mouseleave',hide);
    hs.addEventListener('click',show);
  });

  // 按键音效 + 高亮反馈
  const keys=root.querySelectorAll('.panel-key');
  keys.forEach(k=>{
    k.addEventListener('click',()=>{
      k.classList.add('pressed');
      setTimeout(()=>k.classList.remove('pressed'),150);
      // Web Audio 反馈
      try{
        const ctx=new (window.AudioContext||window.webkitAudioContext)();
        const osc=ctx.createOscillator();
        const gain=ctx.createGain();
        osc.connect(gain);gain.connect(ctx.destination);
        osc.frequency.value=k.dataset.key==='RESET'?220:k.classList.contains('warn')?180:600;
        osc.type='square';
        gain.gain.setValueAtTime(0.05,ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.08);
        osc.start();osc.stop(ctx.currentTime+0.08);
      }catch(e){}
      // 日志追加
      const log=document.getElementById('opLog');
      if(log){
        const t=new Date().toLocaleTimeString('zh-CN',{hour12:false});
        const div=document.createElement('div');
        div.className='text-cyan-300';
        div.textContent=`[${t}] KEY_PRESS → ${k.dataset.key}`;
        log.insertBefore(div,log.firstChild);
      }
      // 错误演示：未回零直接自动运行
      if(k.dataset.key==='RESET'){
        toast('warn','状态机迁移','RESET 事件 → 系统回到「复位」态');
      }
    });
  });

  // 急停按钮
  document.getElementById('estopBtn').addEventListener('click',()=>{
    toast('danger','急停触发 (EMG)','XState 立即迁移至「报警」态 · 所有操作锁定 · 报警代码 EMG-001');
    document.querySelectorAll('.led').forEach(l=>{if(l.classList.contains('led-on')){l.classList.remove('led-on');l.classList.add('led-danger')}});
  });

  // 模式旋钮切换
  let modeAngle=60;
  document.getElementById('modeKnob').addEventListener('click',()=>{
    modeAngle+=60;
    document.getElementById('modeKnob').style.transform=`rotate(${modeAngle}deg)`;
    const modes=['EDIT','MEM','MDI','JOG','HANDLE','ZRN'];
    const cur=modes[Math.floor((modeAngle/60)%6)];
    toast('info','模式切换',`XState: MODE_CHANGE → ${cur}`);
  });
}
