// ============ 考核评价与协同教学 ============
function initExam(){
  if(examInited) return;
  examInited=true;
  const root=document.getElementById('examRoot');

  root.innerHTML=`
    <!-- 顶部Tab -->
    <div class="card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div class="seg">
        <div class="seg-item active" data-tab="sop">SOP 操作评分</div>
        <div class="seg-item" data-tab="accuracy">加工精度评测</div>
        <div class="seg-item" data-tab="scores">成绩与防作弊</div>
        <div class="seg-item" data-tab="collab">协同教学</div>
      </div>
      <div class="flex-1"></div>
      <button class="btn btn-ghost"><i data-lucide="download" class="w-4 h-4"></i>导出成绩单</button>
      <button class="btn btn-primary"><i data-lucide="award" class="w-4 h-4"></i>发布考核</button>
    </div>

    <!-- Tab 1: SOP 操作评分 -->
    <div data-panel="sop" class="space-y-5">
      <!-- 总览 -->
      <div class="grid grid-cols-12 gap-5">
        <div class="col-span-12 lg:col-span-4 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>本次考核总分</h3>
          <div class="flex items-center gap-5">
            <!-- 环形进度 -->
            <div class="relative w-32 h-32 flex-shrink-0">
              <svg class="ring w-full h-full" viewBox="0 0 120 120">
                <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#06B6D4"/></linearGradient></defs>
                <circle class="bg" cx="60" cy="60" r="52"/>
                <circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="326.7" stroke-dashoffset="50"/>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <div class="stat-num text-3xl text-white">84.7</div>
                <div class="text-[10px] text-[var(--text-3)] mono">/ 100</div>
              </div>
            </div>
            <div class="flex-1 space-y-2">
              <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-3)]">操作规范</span><span class="stat-num text-emerald-300">92.0</span></div>
              <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-3)]">对刀精度</span><span class="stat-num text-emerald-300">88.5</span></div>
              <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-3)]">程序正确</span><span class="stat-num text-amber-300">76.0</span></div>
              <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-3)]">安全意识</span><span class="stat-num text-emerald-300">95.0</span></div>
              <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-3)]">完成用时</span><span class="stat-num text-cyan-300">72.0</span></div>
            </div>
          </div>
        </div>

        <div class="col-span-12 lg:col-span-8 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>SOP 操作步骤时间轴</h3>
          <div class="space-y-3">
            ${[
              {step:'1. 开机 → 回零操作',t:'00:00:32',ok:true,detail:'Z 轴优先回零 · X/Y 轴回零 · 完成'},
              {step:'2. 装夹工件与对刀',t:'00:01:48',ok:true,detail:'寻边器对刀 X/Y · 试切法 Z · 偏置写入 G54'},
              {step:'3. 输入/载入 G 代码',t:'00:02:30',ok:true,detail:'载入 O0012.nc · AST 解析通过'},
              {step:'4. 刀具长度补偿建立',t:'00:02:55',ok:false,detail:'未执行 G43 H01 · 缺少长度补偿 · 系统未拦截（学生未运行）'},
              {step:'5. 程序空运行校验',t:'00:03:20',ok:true,detail:'DRY RUN · 刀轨检查通过'},
              {step:'6. 自动运行加工',t:'00:04:15',ok:true,detail:'单段执行首件 · 切削液开启 · 主轴 S1200'},
              {step:'7. 测量与清理',t:'00:05:10',ok:true,detail:'游标卡尺测量 · 测量值在公差内'},
            ].map(s=>`
              <div class="tline">
                <div class="tdot ${s.ok?'border-emerald-400':'border-amber-400'}" style="${s.ok?'background:#10B981':'background:#F59E0B'}"></div>
                <div class="flex items-center gap-3">
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <span class="text-sm text-white font-medium">${s.step}</span>
                      ${s.ok?'<span class="chip chip-success">正确</span>':'<span class="chip chip-warn">漏步</span>'}
                    </div>
                    <div class="text-xs text-[var(--text-3)] mt-0.5">${s.detail}</div>
                  </div>
                  <span class="mono text-xs text-cyan-300">${s.t}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 操作日志表 -->
      <div class="card p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>操作日志（用于自动评分 · is_correct 标识）</h3>
          <span class="chip chip-brand">operation_logs 表</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead><tr class="text-[var(--text-3)] text-xs border-b border-[var(--border-soft)]">
              <th class="text-left py-3 px-2 font-medium">时间戳</th>
              <th class="text-left py-3 px-2 font-medium">操作类型</th>
              <th class="text-left py-3 px-2 font-medium">操作详情</th>
              <th class="text-left py-3 px-2 font-medium">SOP 匹配</th>
              <th class="text-left py-3 px-2 font-medium">扣分</th>
            </tr></thead>
            <tbody class="text-[13px] mono">
              ${[
                ['09:41:02.184','mode_change','MODE → MDI',1,'0'],
                ['09:41:15.723','panel_press','KEY: O',1,'0'],
                ['09:41:28.901','panel_press','KEY: INPUT (G73 ...)',1,'0'],
                ['09:42:55.412','panel_press','KEY: POS (检查坐标)',1,'0'],
                ['09:43:12.098','panel_press','KEY: RESET (未先 G43)',0,'-4.0'],
                ['09:44:08.553','cycle_start','CYCLE START',1,'0'],
                ['09:45:32.841','coolant_on','COOLANT ON',1,'0'],
                ['09:46:50.112','panel_press','KEY: FEED HOLD',1,'0'],
              ].map(r=>`
                <tr class="border-b border-[var(--border-soft)]/40 hover:bg-white/[.02]">
                  <td class="py-2.5 px-2 text-[var(--text-3)]">${r[0]}</td>
                  <td class="py-2.5 px-2 text-cyan-300">${r[1]}</td>
                  <td class="py-2.5 px-2 text-[var(--text-2)]">${r[2]}</td>
                  <td class="py-2.5 px-2">${r[3]?'<span class="chip chip-success">✓</span>':'<span class="chip chip-danger">✗</span>'}</td>
                  <td class="py-2.5 px-2 ${r[4]==='0'?'text-emerald-300':'text-red-300'}">${r[4]}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tab 2: 加工精度评测 -->
    <div data-panel="accuracy" class="hidden space-y-5">
      <div class="grid grid-cols-12 gap-5">
        <!-- 3D 偏差对比 -->
        <div class="col-span-12 lg:col-span-7 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>CAD 模型 vs 仿真加工 偏差对比</h3>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="text-[11px] text-[var(--text-3)] mb-2 mono">CAD 标准模型</div>
              <div class="aspect-square rounded-xl border border-[var(--border-soft)] relative overflow-hidden" style="background:radial-gradient(ellipse at center,#0F1830 0%,#050810 100%)">
                <svg viewBox="0 0 200 200" class="w-full h-full">
                  <defs><linearGradient id="cadG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22D3EE" stop-opacity=".8"/><stop offset="1" stop-color="#3B82F6" stop-opacity=".4"/></linearGradient></defs>
                  <path d="M40,40 L160,40 L160,160 L40,160 Z" fill="none" stroke="url(#cadG)" stroke-width="2"/>
                  <circle cx="100" cy="100" r="35" fill="none" stroke="url(#cadG)" stroke-width="2"/>
                  <rect x="80" y="80" width="40" height="40" fill="none" stroke="url(#cadG)" stroke-width="2"/>
                  <text x="100" y="190" text-anchor="middle" fill="#64748B" font-size="9" font-family="JetBrains Mono">理想模型 · 公差 ±0.05mm</text>
                </svg>
              </div>
            </div>
            <div>
              <div class="text-[11px] text-[var(--text-3)] mb-2 mono">仿真加工结果</div>
              <div class="aspect-square rounded-xl border border-[var(--border-soft)] relative overflow-hidden" style="background:radial-gradient(ellipse at center,#0F1830 0%,#050810 100%)">
                <svg viewBox="0 0 200 200" class="w-full h-full">
                  <defs><linearGradient id="actG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F59E0B" stop-opacity=".8"/><stop offset="1" stop-color="#EF4444" stop-opacity=".4"/></linearGradient></defs>
                  <path d="M42,41 L161,40 L160,161 L41,160 Z" fill="none" stroke="url(#actG)" stroke-width="2"/>
                  <ellipse cx="101" cy="100" rx="36" ry="34" fill="none" stroke="url(#actG)" stroke-width="2"/>
                  <rect x="81" y="79" width="41" height="42" fill="none" stroke="url(#actG)" stroke-width="2"/>
                  <text x="100" y="190" text-anchor="middle" fill="#F87171" font-size="9" font-family="JetBrains Mono">实测 · 最大偏差 0.08mm</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <!-- 偏差统计 -->
        <div class="col-span-12 lg:col-span-5 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>偏差分布</h3>
          <canvas id="deviationChart" class="w-full" style="max-height:200px"></canvas>
          <div class="grid grid-cols-3 gap-2 mt-4">
            <div class="card-elev p-3 text-center"><div class="text-[10px] text-[var(--text-3)] mono">尺寸公差</div><div class="stat-num text-base text-emerald-300">合格</div></div>
            <div class="card-elev p-3 text-center"><div class="text-[10px] text-[var(--text-3)] mono">表面粗糙度</div><div class="stat-num text-base text-amber-300">Ra3.2</div></div>
            <div class="card-elev p-3 text-center"><div class="text-[10px] text-[var(--text-3)] mono">精度得分</div><div class="stat-num text-base text-cyan-300">88.5</div></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: 成绩与防作弊 -->
    <div data-panel="scores" class="hidden space-y-5">
      <div class="grid grid-cols-12 gap-5">
        <div class="col-span-12 lg:col-span-8 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>班级成绩分布</h3>
          <canvas id="scoreChart" class="w-full" style="max-height:260px"></canvas>
        </div>
        <div class="col-span-12 lg:col-span-4 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>防作弊监测</h3>
          <div class="space-y-3">
            <div class="card-elev p-3 border-l-2 border-l-emerald-500">
              <div class="flex items-center gap-2 mb-1"><i data-lucide="shield-check" class="w-4 h-4 text-emerald-400"></i><span class="text-sm text-white font-semibold">操作轨迹唯一性</span></div>
              <div class="text-xs text-[var(--text-3)]">36 名学生 · 操作序列哈希无重复</div>
            </div>
            <div class="card-elev p-3 border-l-2 border-l-emerald-500">
              <div class="flex items-center gap-2 mb-1"><i data-lucide="fingerprint" class="w-4 h-4 text-emerald-400"></i><span class="text-sm text-white font-semibold">键击节奏分析</span></div>
              <div class="text-xs text-[var(--text-3)]">未发现异常自动化输入</div>
            </div>
            <div class="card-elev p-3 border-l-2 border-l-amber-500">
              <div class="flex items-center gap-2 mb-1"><i data-lucide="alert-triangle" class="w-4 h-4 text-amber-400"></i><span class="text-sm text-white font-semibold">异常时长告警</span></div>
              <div class="text-xs text-amber-300">学生 ID #STU029 完成时间过短</div>
              <button class="btn btn-ghost w-full mt-2 justify-center !py-1 !text-xs">查看详情</button>
            </div>
            <div class="card-elev p-3 border-l-2 border-l-emerald-500">
              <div class="flex items-center gap-2 mb-1"><i data-lucide="monitor" class="w-4 h-4 text-emerald-400"></i><span class="text-sm text-white font-semibold">多端登录检测</span></div>
              <div class="text-xs text-[var(--text-3)]">无同账号多设备并发</div>
            </div>
          </div>
        </div>
      </div>
      <div class="card p-5">
        <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>成绩单（可导出 Excel）</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead><tr class="text-[var(--text-3)] text-xs border-b border-[var(--border-soft)]">
              <th class="text-left py-3 px-2 font-medium">学号</th>
              <th class="text-left py-3 px-2 font-medium">姓名</th>
              <th class="text-left py-3 px-2 font-medium">SOP</th>
              <th class="text-left py-3 px-2 font-medium">精度</th>
              <th class="text-left py-3 px-2 font-medium">编程</th>
              <th class="text-left py-3 px-2 font-medium">总分</th>
              <th class="text-left py-3 px-2 font-medium">排名</th>
              <th class="text-left py-3 px-2 font-medium">等级</th>
            </tr></thead>
            <tbody id="scoreTable"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tab 4: 协同教学 -->
    <div data-panel="collab" class="hidden space-y-5">
      <div class="grid grid-cols-12 gap-5">
        <!-- 教师控制 -->
        <div class="col-span-12 lg:col-span-3 card p-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-4"><span class="accent-bar"></span>协同模式</h3>
          <div class="space-y-2">
            <button class="btn btn-primary w-full justify-center"><i data-lucide="radio" class="w-4 h-4"></i>同屏广播中</button>
            <button class="btn btn-ghost w-full justify-center"><i data-lucide="eye" class="w-4 h-4"></i>监看学生</button>
            <button class="btn btn-ghost w-full justify-center"><i data-lucide="hand" class="w-4 h-4"></i>远程接管</button>
            <button class="btn btn-ghost w-full justify-center"><i data-lucide="pen-tool" class="w-4 h-4"></i>实时批注</button>
          </div>
          <div class="mt-5 pt-5 border-t border-[var(--border-soft)] space-y-2 text-xs">
            <div class="flex items-center justify-between"><span class="text-[var(--text-3)]">房间号</span><span class="mono text-cyan-300">#R-2024-1129</span></div>
            <div class="flex items-center justify-between"><span class="text-[var(--text-3)]">在线学生</span><span class="mono text-emerald-300">36/40</span></div>
            <div class="flex items-center justify-between"><span class="text-[var(--text-3)]">同步延迟</span><span class="mono text-emerald-300">42 ms</span></div>
            <div class="flex items-center justify-between"><span class="text-[var(--text-3)]">数据包大小</span><span class="mono text-cyan-300">&lt; 1 KB</span></div>
          </div>
        </div>

        <!-- 学生监看网格 -->
        <div class="col-span-12 lg:col-span-9 card p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>学生端实时监看</h3>
            <span class="text-xs text-[var(--text-3)]">点击学生卡片可远程接管 · 仅同步指令与状态，不传画面</span>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" id="studentGrid"></div>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();

  // Tab 切换
  root.querySelectorAll('[data-tab]').forEach(t=>{
    t.addEventListener('click',()=>{
      root.querySelectorAll('[data-tab]').forEach(x=>x.classList.remove('active'));
      t.classList.add('active');
      const tab=t.dataset.tab;
      root.querySelectorAll('[data-panel]').forEach(p=>p.classList.add('hidden'));
      root.querySelector(`[data-panel="${tab}"]`).classList.remove('hidden');
      if(tab==='accuracy') drawDeviation();
      if(tab==='scores') drawScores();
      if(tab==='collab') drawStudents();
    });
  });

  // 成绩单
  const scores=[
    ['20220101','陈思远',96,93,98,95.7,1,'A'],
    ['20220102','王雨桐',91,89,93,91.0,2,'A'],
    ['20220103','李梓涵',84,90,82,85.3,3,'A'],
    ['20220104','林婉清',88,82,79,83.0,4,'B'],
    ['20220105','黄子豪',72,68,75,71.7,5,'B'],
    ['20220106','赵子墨',64,58,67,63.0,6,'C'],
  ];
  const st=document.getElementById('scoreTable');
  st.innerHTML=scores.map(s=>{
    const colors=['#3B82F6','#06B6D4','#10B981','#F59E0B','#8B5CF6','#EC4899'];
    const cls=s[7]==='A'?'chip-success':s[7]==='B'?'chip-brand':'chip-warn';
    return `<tr class="border-b border-[var(--border-soft)]/40 hover:bg-white/[.02]">
      <td class="py-2.5 px-2 mono text-[var(--text-3)]">${s[0]}</td>
      <td class="py-2.5 px-2"><div class="flex items-center gap-2"><div class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style="background:${colors[parseInt(s[5])-1]}">${s[1][0]}</div><span class="text-white">${s[1]}</span></div></td>
      <td class="py-2.5 px-2 mono text-emerald-300">${s[2]}</td>
      <td class="py-2.5 px-2 mono text-cyan-300">${s[3]}</td>
      <td class="py-2.5 px-2 mono text-amber-300">${s[4]}</td>
      <td class="py-2.5 px-2 stat-num text-white">${s[5]}</td>
      <td class="py-2.5 px-2 mono text-[var(--text-2)]">#${s[6]}</td>
      <td class="py-2.5 px-2"><span class="chip chip-${cls}">${s[7]}</span></td>
    </tr>`;
  }).join('');

  // 学生监看网格
  const students=[
    {id:'STU001',name:'陈思远',task:'凸台零件铣削',sys:'GSK 25iM-H',status:'running',x:30,y:20,z:8,collision:0,color:'#3B82F6'},
    {id:'STU002',name:'林婉清',task:'试切法对刀',sys:'GSK 25iM-H',status:'running',x:0,y:0,z:50,collision:0,color:'#06B6D4'},
    {id:'STU003',name:'黄子豪',task:'G73深孔钻',sys:'FANUC 0i-MF',status:'warn',x:30,y:20,z:-12,collision:2,color:'#F59E0B'},
    {id:'STU004',name:'王雨桐',task:'凸轮轮廓加工',sys:'SIEMENS 828D',status:'running',x:45,y:18,z:5,collision:1,color:'#10B981'},
    {id:'STU005',name:'赵子墨',task:'刀具半径补偿',sys:'华中HNC-8',status:'error',x:0,y:0,z:0,collision:3,color:'#8B5CF6'},
    {id:'STU006',name:'李梓涵',task:'多孔钻削',sys:'GSK 25iM-H',status:'idle',x:0,y:0,z:100,collision:0,color:'#EC4899'},
    {id:'STU007',name:'周明轩',task:'G73深孔钻',sys:'GSK 25iM-H',status:'running',x:30,y:20,z:-25,collision:0,color:'#F43F5E'},
    {id:'STU008',name:'吴静怡',task:'凸台零件铣削',sys:'GSK 25iM-H',status:'running',x:25,y:15,z:8,collision:0,color:'#0EA5E9'},
  ];
  const grid=document.getElementById('studentGrid');
  function drawStudents(){
    if(!grid) return;
    grid.innerHTML=students.map(s=>{
      const statusCls=s.status==='running'?'border-l-emerald-500':s.status==='warn'?'border-l-amber-500':s.status==='error'?'border-l-red-500':'border-l-slate-500';
      const statusTxt=s.status==='running'?'<span class="led led-on"></span><span class="text-emerald-300">运行中</span>':s.status==='warn'?'<span class="led led-warn"></span><span class="text-amber-300">报警</span>':s.status==='error'?'<span class="led led-danger"></span><span class="text-red-300">急停</span>':'<span class="led led-off"></span><span class="text-[var(--text-3)]">空闲</span>';
      return `<div class="card-elev p-3 border-l-2 ${statusCls} cursor-pointer hover:border-blue-500/50 transition group">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0" style="background:${s.color}">${s.name[0]}</div>
          <div class="flex-1 min-w-0"><div class="text-xs text-white font-semibold truncate">${s.name}</div><div class="text-[10px] text-[var(--text-3)] mono">${s.id}</div></div>
          <i data-lucide="hand" class="w-3.5 h-3.5 text-[var(--text-3)] opacity-0 group-hover:opacity-100 transition"></i>
        </div>
        <div class="text-[10px] text-[var(--text-2)] mb-1.5 truncate">${s.task}</div>
        <div class="text-[10px] text-cyan-300 mono mb-2">${s.sys}</div>
        <div class="grid grid-cols-3 gap-1 text-[9px] mono mb-2">
          <div class="text-center bg-[var(--bg-base)] rounded py-0.5"><span class="text-red-300">${s.x}</span></div>
          <div class="text-center bg-[var(--bg-base)] rounded py-0.5"><span class="text-blue-300">${s.y}</span></div>
          <div class="text-center bg-[var(--bg-base)] rounded py-0.5"><span class="text-emerald-300">${s.z}</span></div>
        </div>
        <div class="flex items-center justify-between">${statusTxt}<span class="text-[9px] text-[var(--text-3)] mono">${s.collision} 次</span></div>
      </div>`;
    }).join('');
    lucide.createIcons();
  }
  drawStudents();
  // 学生卡片点击 → 远程接管
  grid.addEventListener('click',e=>{
    const card=e.target.closest('.card-elev');
    if(!card) return;
    const name=card.querySelector('.text-white').textContent;
    toast('info','远程接管申请',`已向 ${name} 发送接管请求 · 学生端输入将锁定`);
  });

  // 偏差图
  function drawDeviation(){
    const c=document.getElementById('deviationChart');
    if(!c||c.dataset.drawn) return;
    c.dataset.drawn='1';
    new Chart(c,{
      type:'bar',
      data:{
        labels:['<0.02','0.02-0.05','0.05-0.08','0.08-0.10','>0.10'],
        datasets:[{label:'采样点数',data:[142,89,38,12,3],backgroundColor:['#10B981','#22D3EE','#3B82F6','#F59E0B','#EF4444'],borderWidth:0,borderRadius:4}]
      },
      options:{
        responsive:true,maintainAspectRatio:false,
        plugins:{legend:{display:false}},
        scales:{
          x:{grid:{color:'#1F2A44'},ticks:{color:'#64748B',font:{family:'JetBrains Mono',size:10}}},
          y:{grid:{color:'#1F2A44'},ticks:{color:'#64748B',font:{family:'JetBrains Mono',size:10}}}
        }
      }
    });
  }

  // 成绩图
  function drawScores(){
    const c=document.getElementById('scoreChart');
    if(!c||c.dataset.drawn) return;
    c.dataset.drawn='1';
    new Chart(c,{
      type:'bar',
      data:{
        labels:['60-70','70-80','80-85','85-90','90-95','95-100'],
        datasets:[{label:'人数',data:[3,5,8,11,6,3],backgroundColor:'#3B82F6',borderWidth:0,borderRadius:4}]
      },
      options:{
        responsive:true,maintainAspectRatio:false,
        plugins:{legend:{display:false}},
        scales:{
          x:{grid:{color:'#1F2A44'},ticks:{color:'#64748B',font:{family:'JetBrains Mono',size:10}}},
          y:{grid:{color:'#1F2A44'},ticks:{color:'#64748B',font:{family:'JetBrains Mono',size:10}}}
        }
      }
    });
  }
}
