// ============ 编程与多系统对比界面 ============
function initEditor(){
  if(editorInited) return;
  editorInited=true;
  const root=document.getElementById('editorRoot');

  // G代码示例（G73 深孔钻循环 - GSK 25iM-H 版本）
  const gskCode=[
    '% O0012 (深孔钻循环示例)',
    'N10 G54 G90 G17 G21',
    'N20 M03 S1200',
    'N30 G00 X30 Y20',
    'N40 G43 Z50 H01',
    'N50 G98 G73 X30 Y20 Z-35 R2 Q5 F80',
    'N60 G80',
    'N70 G00 Z100',
    'N80 M05',
    'N90 M30',
    '%'
  ];

  // 多系统映射数据
  const mapping=[
    {base:'G73',baseFn:'深孔钻削循环 (啄钻)',systems:[
      {brand:'GSK 25iM-H',code:'G73',params:'Q5 (退刀量)',z:'Z-35 (深度)',note:'与FANUC完全兼容',compat:100},
      {brand:'FANUC 0i-MF',code:'G73',params:'Q5 (退刀量)',z:'Z-35 (深度)',note:'原生支持',compat:100},
      {brand:'SIEMENS 828D',code:'CYCLE83',params:'DPR1=5 (每次进给深度)',z:'Z0=-35 (基准深度)',note:'参数命名差异大，需转换',compat:60},
      {brand:'华中 HNC-8',code:'G73',params:'Q5 (退刀量)',z:'Z-35 (深度)',note:'与GSK兼容',compat:100},
      {brand:'通用数控铣',code:'G83',params:'Q5 (每次切深)',z:'Z-35 (最终深度)',note:'指令码不同，需替换G73→G83',compat:75},
    ]},
    {base:'G54',baseFn:'工件坐标系选择',systems:[
      {brand:'GSK 25iM-H',code:'G54',params:'—',z:'—',note:'标准G54~G59',compat:100},
      {brand:'FANUC 0i-MF',code:'G54',params:'—',z:'—',note:'完全兼容',compat:100},
      {brand:'SIEMENS 828D',code:'G500 / G54',params:'—',z:'—',note:'G500取消零偏，G54等同',compat:90},
      {brand:'华中 HNC-8',code:'G54',params:'—',z:'—',note:'兼容',compat:100},
      {brand:'通用数控铣',code:'G54',params:'—',z:'—',note:'标准',compat:100},
    ]},
    {base:'G43',baseFn:'刀具长度补偿 (+)',systems:[
      {brand:'GSK 25iM-H',code:'G43',params:'H01 (刀补号)',z:'Z50 (终点)',note:'标准格式',compat:100},
      {brand:'FANUC 0i-MF',code:'G43',params:'H01',z:'Z50',note:'完全兼容',compat:100},
      {brand:'SIEMENS 828D',code:'TCOFS / DLTS',params:'T1 D1',z:'—',note:'使用T/D语法，差异大',compat:40},
      {brand:'华中 HNC-8',code:'G43',params:'H01',z:'Z50',note:'兼容',compat:100},
      {brand:'通用数控铣',code:'G43',params:'H01',z:'Z50',note:'标准',compat:100},
    ]},
  ];

  root.innerHTML=`
    <!-- 顶部工具栏 -->
    <div class="card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2">
        <span class="text-xs text-[var(--text-3)] uppercase tracking-wider mono">基准系统</span>
        <div class="seg">
          <div class="seg-item active" data-sys="GSK">GSK 25iM-H</div>
          <div class="seg-item" data-sys="FANUC">FANUC</div>
        </div>
      </div>
      <div class="w-px h-6 bg-[var(--border-soft)]"></div>
      <div class="flex items-center gap-2">
        <span class="text-xs text-[var(--text-3)] uppercase tracking-wider mono">对比系统</span>
        <div class="seg">
          <div class="seg-item" data-cmp="all">全部 5 系统</div>
          <div class="seg-item active" data-cmp="diff">仅差异</div>
          <div class="seg-item" data-cmp="FANUC">FANUC</div>
          <div class="seg-item" data-cmp="SIEMENS">SIEMENS</div>
          <div class="seg-item" data-cmp="HNC">华中</div>
        </div>
      </div>
      <div class="flex-1"></div>
      <button class="btn btn-ghost"><i data-lucide="wand-2" class="w-4 h-4"></i>智能转换</button>
      <button class="btn btn-ghost"><i data-lucide="check-square" class="w-4 h-4"></i>语法检查</button>
      <button class="btn btn-primary"><i data-lucide="send" class="w-4 h-4"></i>载入3D仿真</button>
    </div>

    <!-- 三栏主体 -->
    <div class="grid grid-cols-12 gap-5">
      <!-- 左栏：文件 + CAM -->
      <div class="col-span-12 lg:col-span-3 space-y-5">
        <!-- CAM 上传 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>CAM 文件导入</h3>
          <div id="camDrop" class="border-2 border-dashed border-[var(--border)] rounded-xl p-5 text-center cursor-pointer hover:border-blue-500/50 transition">
            <i data-lucide="file-up" class="w-7 h-7 text-blue-400 mx-auto mb-2"></i>
            <div class="text-xs text-white font-medium">拖拽或点击上传</div>
            <div class="text-[10px] text-[var(--text-3)] mt-1 mono">.nc / .cnc / .mpf / .txt</div>
          </div>
          <div class="mt-3 space-y-2">
            <div class="card-elev p-2.5 flex items-center gap-2">
              <i data-lucide="file-text" class="w-4 h-4 text-cyan-400"></i>
              <div class="flex-1 min-w-0"><div class="text-xs text-white truncate">凸台零件.mpf</div><div class="text-[10px] text-[var(--text-3)]">已识别: GSK · 218行</div></div>
              <span class="chip chip-success">已解析</span>
            </div>
            <div class="card-elev p-2.5 flex items-center gap-2">
              <i data-lucide="file-text" class="w-4 h-4 text-amber-400"></i>
              <div class="flex-1 min-w-0"><div class="text-xs text-white truncate">cam_test.nc</div><div class="text-[10px] text-[var(--text-3)]">识别为: SIEMENS · 含$变量</div></div>
              <span class="chip chip-warn">需转换</span>
            </div>
          </div>
        </div>

        <!-- 文件树 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>项目文件</h3>
          <div class="space-y-1 text-sm">
            <div class="flex items-center gap-2 px-2 py-1.5 text-white"><i data-lucide="folder" class="w-4 h-4 text-amber-400"></i><span>教学案例库</span></div>
            <div class="ml-4 space-y-1">
              <div class="flex items-center gap-2 px-2 py-1.5 text-[var(--text-2)] hover:bg-white/[.03] rounded cursor-pointer"><i data-lucide="folder" class="w-4 h-4 text-amber-400"></i><span>基础指令</span></div>
              <div class="flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer bg-blue-500/10 text-white"><i data-lucide="file-code" class="w-4 h-4 text-blue-400"></i><span class="mono text-xs">O0012.nc</span><span class="chip chip-brand ml-auto !text-[9px] !px-1.5 !py-0">当前</span></div>
              <div class="flex items-center gap-2 px-2 py-1.5 text-[var(--text-2)] hover:bg-white/[.03] rounded cursor-pointer"><i data-lucide="file-code" class="w-4 h-4 text-[var(--text-3)]"></i><span class="mono text-xs">O0013.nc</span></div>
              <div class="flex items-center gap-2 px-2 py-1.5 text-[var(--text-2)] hover:bg-white/[.03] rounded cursor-pointer"><i data-lucide="file-code" class="w-4 h-4 text-[var(--text-3)]"></i><span class="mono text-xs">G73_demo.mpf</span></div>
            </div>
            <div class="flex items-center gap-2 px-2 py-1.5 text-[var(--text-2)] hover:bg-white/[.03] rounded cursor-pointer"><i data-lucide="folder" class="w-4 h-4 text-amber-400"></i><span>对刀练习</span></div>
            <div class="flex items-center gap-2 px-2 py-1.5 text-[var(--text-2)] hover:bg-white/[.03] rounded cursor-pointer"><i data-lucide="folder" class="w-4 h-4 text-amber-400"></i><span>综合项目</span></div>
          </div>
        </div>

        <!-- 语法检查结果 -->
        <div class="card p-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><span class="accent-bar"></span>语法检查</h3>
          <div class="space-y-2 text-xs">
            <div class="flex items-start gap-2 text-emerald-300"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 mt-0.5 flex-shrink-0"></i><span>第 50 行 G73 参数完整</span></div>
            <div class="flex items-start gap-2 text-emerald-300"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 mt-0.5 flex-shrink-0"></i><span>刀补号 H01 已注册</span></div>
            <div class="flex items-start gap-2 text-amber-300"><i data-lucide="alert-circle" class="w-3.5 h-3.5 mt-0.5 flex-shrink-0"></i><span>第 50 行：建议检查 R 平面值 (当前 R2)</span></div>
            <div class="flex items-start gap-2 text-[var(--text-3)]"><i data-lucide="info" class="w-3.5 h-3.5 mt-0.5 flex-shrink-0"></i><span>SIEMENS 转换将使用 CYCLE83</span></div>
          </div>
        </div>
      </div>

      <!-- 中栏：代码编辑器 -->
      <div class="col-span-12 lg:col-span-6">
        <div class="card overflow-hidden">
          <!-- 编辑器顶栏 -->
          <div class="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-soft)] bg-[var(--bg-elev)]">
            <div class="flex items-center gap-2">
              <div class="w-2.5 h-2.5 rounded-full bg-red-500/70"></div>
              <div class="w-2.5 h-2.5 rounded-full bg-amber-500/70"></div>
              <div class="w-2.5 h-2.5 rounded-full bg-emerald-500/70"></div>
            </div>
            <div class="flex-1 text-center">
              <span class="text-xs text-[var(--text-2)] mono">O0012.nc · GSK 25iM-H 格式</span>
            </div>
            <div class="flex items-center gap-2 text-[var(--text-3)]">
              <i data-lucide="search" class="w-3.5 h-3.5 cursor-pointer hover:text-white"></i>
              <i data-lucide="settings-2" class="w-3.5 h-3.5 cursor-pointer hover:text-white"></i>
            </div>
          </div>

          <!-- 代码区域 -->
          <div class="flex mono text-[13px] leading-[22px]" style="background:#0A0F1C">
            <!-- 行号 -->
            <div class="py-4 px-3 text-right text-[var(--text-3)] select-none border-r border-[var(--border-soft)] bg-[#070A14]">
              ${gskCode.map((_,i)=>`<div class="${i===4?'text-amber-400 font-bold':''}">${(i+1).toString().padStart(2,'0')}</div>`).join('')}
            </div>
            <!-- 代码 -->
            <div class="py-4 px-4 flex-1 overflow-x-auto" id="codeArea">
              ${gskCode.map((line,i)=>renderLine(line,i===4)).join('')}
            </div>
          </div>

          <!-- 编辑器底栏 -->
          <div class="flex items-center gap-4 px-4 py-2 border-t border-[var(--border-soft)] bg-[var(--bg-elev)] text-[11px] text-[var(--text-3)] mono">
            <span>UTF-8</span>
            <span>·</span>
            <span>G代码 (GSK)</span>
            <span>·</span>
            <span>Ln 5, Col 23</span>
            <div class="flex-1"></div>
            <span class="text-emerald-400">● 语法正确</span>
            <span>·</span>
            <span>9 行 · 218 字符</span>
          </div>
        </div>

        <!-- AST 中间表示预览 -->
        <div class="card p-4 mt-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>AST 中间表示 (IR) 预览</h3>
            <span class="chip chip-brand">系统无关</span>
          </div>
          <div class="text-[11px] text-[var(--text-3)] mb-2">G代码经 AST 解析器解析为系统无关的 IR 指令，再由目标系统特征映射库反向生成对应代码</div>
          <div class="mono text-xs space-y-1.5 bg-[#0A0F1C] p-3 rounded-lg border border-[var(--border-soft)]">
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">SELECT_WORK_OFFSET</span> <span class="text-amber-300">54</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">ABSOLUTE_MODE</span> <span class="text-amber-300">ON</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">SPINDLE_ON</span> <span class="text-amber-300">RPM=1200 DIR=CW</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">RAPID_MOVE</span> <span class="text-amber-300">X=30 Y=20</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">LENGTH_COMP_ON</span> <span class="text-amber-300">TOOL=01 Z=50</span></div>
            <div class="bg-blue-500/10 -mx-3 px-3 py-1.5 border-l-2 border-blue-500"><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">PECK_DRILL_CYCLE</span> <span class="text-amber-300">X=30 Y=20 Z=-35 R=2 PECK=5 FEED=80 RETRACT=98</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">CANCEL_CYCLE</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">SPINDLE_OFF</span></div>
            <div><span class="text-fuchsia-400">[IR]</span> <span class="text-cyan-300">PROGRAM_END</span></div>
          </div>
        </div>
      </div>

      <!-- 右栏：多系统指令对比 -->
      <div class="col-span-12 lg:col-span-3 space-y-5">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><span class="accent-bar"></span>系统特征映射</h3>
            <span class="chip chip-brand">实时</span>
          </div>
          <div class="text-[11px] text-[var(--text-3)] mb-3">悬停查看差异说明 · 高亮行为不兼容项</div>

          <div class="space-y-4">
            ${mapping.map(m=>`
              <div class="border border-[var(--border-soft)] rounded-xl overflow-hidden">
                <div class="px-3 py-2 bg-[var(--bg-elev)] flex items-center justify-between">
                  <div><span class="mono text-cyan-300 font-bold text-sm">${m.base}</span> <span class="text-[11px] text-[var(--text-3)] ml-1">${m.baseFn}</span></div>
                </div>
                <div class="divide-y divide-[var(--border-soft)]/40">
                  ${m.systems.map(s=>{
                    const low=s.compat<70;
                    const mid=s.compat<100&&!low;
                    const cls=low?'border-l-2 border-l-red-500 bg-red-500/[.04]':mid?'border-l-2 border-l-amber-500 bg-amber-500/[.03]':'';
                    return `
                    <div class="tooltip-host px-3 py-2.5 ${cls}">
                      <div class="flex items-center justify-between mb-1">
                        <span class="text-xs font-semibold ${low?'text-red-300':mid?'text-amber-300':'text-white'}">${s.brand}</span>
                        <span class="mono text-xs ${low?'text-red-300':mid?'text-amber-300':'text-emerald-300'}">${s.code}</span>
                      </div>
                      <div class="flex items-center gap-3 text-[10px] text-[var(--text-3)] mono">
                        <span>Q: <span class="text-[var(--text-2)]">${s.params}</span></span>
                        <span>Z: <span class="text-[var(--text-2)]">${s.z}</span></span>
                      </div>
                      <div class="tooltip">${s.note} · 兼容度 ${s.compat}%</div>
                    </div>`;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 智能转换提示 -->
        <div class="card p-4 border-amber-500/30">
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0"><i data-lucide="wand-2" class="w-4 h-4 text-amber-400"></i></div>
            <div class="flex-1">
              <div class="text-sm font-semibold text-white mb-1">智能转换建议</div>
              <div class="text-xs text-[var(--text-2)] mb-3">检测到目标系统为 <span class="text-amber-300 mono">SIEMENS 828D</span>，需要执行以下转换：</div>
              <div class="space-y-1.5 text-xs">
                <div class="flex items-start gap-2"><span class="text-red-400 mono">-</span><span class="mono text-red-300">G73 → CYCLE83</span></div>
                <div class="flex items-start gap-2"><span class="text-red-400 mono">-</span><span class="mono text-red-300">G43 H01 → T1 D1</span></div>
                <div class="flex items-start gap-2"><span class="text-emerald-400 mono">+</span><span class="mono text-emerald-300">添加 MCALL 模态调用</span></div>
              </div>
              <button class="btn btn-primary w-full mt-3 justify-center !py-1.5 !text-xs"><i data-lucide="git-compare-arrows" class="w-3.5 h-3.5"></i>执行一键转换</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();

  // CAM 拖拽模拟
  const camDrop=document.getElementById('camDrop');
  camDrop.addEventListener('click',()=>{
    camDrop.innerHTML='<i data-lucide="loader" class="w-7 h-7 text-blue-400 mx-auto mb-2 animate-spin"></i><div class="text-xs text-white font-medium">解析中...</div><div class="text-[10px] text-[var(--text-3)] mt-1 mono">识别 CAM 格式</div>';
    lucide.createIcons();
    setTimeout(()=>{
      toast('success','CAM 文件解析完成','已识别为 GSK 25iM-H 格式 · 218 行 · 自动剥离注释 12 行');
      camDrop.innerHTML='<i data-lucide="file-up" class="w-7 h-7 text-blue-400 mx-auto mb-2"></i><div class="text-xs text-white font-medium">拖拽或点击上传</div><div class="text-[10px] text-[var(--text-3)] mt-1 mono">.nc / .cnc / .mpf / .txt</div>';
      lucide.createIcons();
    },1800);
  });

  // 对比系统切换
  root.querySelectorAll('[data-cmp]').forEach(el=>{
    el.addEventListener('click',()=>{
      root.querySelectorAll('[data-cmp]').forEach(x=>x.classList.remove('active'));
      el.classList.add('active');
    });
  });
  root.querySelectorAll('[data-sys]').forEach(el=>{
    el.addEventListener('click',()=>{
      root.querySelectorAll('[data-sys]').forEach(x=>x.classList.remove('active'));
      el.classList.add('active');
    });
  });
}

// G代码语法高亮（避免 Tailwind arbitrary value 渲染问题）
function renderLine(line,highlight){
  const hl=highlight?'bg-blue-500/15 -mx-4 px-4 border-l-2 border-blue-500':'';
  // 行级样式：当前行高亮
  let html=line
    .replace(/%/g,'<span style="color:#E879F9">%</span>')
    .replace(/\bO(\d+)/g,'<span style="color:#E879F9;font-weight:700">O$1</span>')
    .replace(/\b(N\d+)\b/g,'<span style="color:#64748B">$1</span>')
    .replace(/\b(G\d+\.?\d*)\b/g,'<span style="color:#22D3EE;font-weight:600">$1</span>')
    .replace(/\b(M\d+)\b/g,'<span style="color:#FBBF24;font-weight:600">$1</span>')
    .replace(/\bS(\d+)\b/g,'<span style="color:#34D399">S$1</span>')
    .replace(/\bF(\d+)\b/g,'<span style="color:#34D399">F$1</span>')
    .replace(/\bT(\d+)\b/g,'<span style="color:#E879F9">T$1</span>')
    .replace(/\bH(\d+)\b/g,'<span style="color:#E879F9">H$1</span>')
    .replace(/\b([XYZ])(-?\d+\.?\d*)/g,'<span style="color:#60A5FA">$1</span><span style="color:#FCD34D">$2</span>')
    .replace(/(\(.*?\))/g,'<span style="color:#94A3B8;font-style:italic">$1</span>');
  return `<div class="${hl}" style="line-height:22px">${html||'&nbsp;'}</div>`;
}
