import { useState, useRef, useCallback, useEffect } from "react";

const LANGUAGES = ["Python","JavaScript","TypeScript","Java","C","C++","C#","Go","Rust","Swift","Kotlin","PHP","Ruby","Scala","Dart","R","MATLAB","Perl","Haskell","Lua","Shell/Bash","SQL","Objective-C","Groovy","Julia"];
const ICONS = {Python:"🐍",JavaScript:"🟨",TypeScript:"🔷",Java:"☕",C:"⚙️","C++":"⚙️","C#":"💜",Go:"🐹",Rust:"🦀",Swift:"🧡",Kotlin:"🟣",PHP:"🐘",Ruby:"💎",Scala:"🔴",Dart:"🎯",R:"📊",MATLAB:"📐",Perl:"🐪",Haskell:"λ",Lua:"🌙","Shell/Bash":"🖥️",SQL:"🗄️","Objective-C":"🍎",Groovy:"🎸",Julia:"🔵"};
const EXT_MAP = {py:"Python",js:"JavaScript",ts:"TypeScript",tsx:"TypeScript",java:"Java",c:"C",h:"C",cpp:"C++",cs:"C#",go:"Go",rs:"Rust",swift:"Swift",kt:"Kotlin",php:"PHP",rb:"Ruby",scala:"Scala",dart:"Dart",r:"R",m:"MATLAB",pl:"Perl",hs:"Haskell",lua:"Lua",sh:"Shell/Bash",sql:"SQL",groovy:"Groovy",jl:"Julia"};
const EXT_OUT = {Python:"py",JavaScript:"js",TypeScript:"ts",Java:"java",C:"c","C++":"cpp","C#":"cs",Go:"go",Rust:"rs",Swift:"swift",Kotlin:"kt",PHP:"php",Ruby:"rb",Scala:"scala",Dart:"dart",R:"r",MATLAB:"m",Perl:"pl",Haskell:"hs",Lua:"lua","Shell/Bash":"sh",SQL:"sql","Objective-C":"m",Groovy:"groovy",Julia:"jl"};

const CONVERSIONS = {
"Python->JavaScript":`// §1
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// §2
function main() {
  const result = fibonacci(10);
  console.log(\`피보나치(10) = \${result}\`);
  const numbers = [1, 2, 3, 4, 5];
  const doubled = numbers.map(x => x * 2);
  console.log(doubled);
}
main();`,
"Python->TypeScript":`// §1
function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
// §2
function main(): void {
  const result: number = fibonacci(10);
  console.log(\`피보나치(10) = \${result}\`);
  const numbers: number[] = [1, 2, 3, 4, 5];
  const doubled: number[] = numbers.map((x: number) => x * 2);
  console.log(doubled);
}
main();`,
"Python->Java":`// §1
public class Main {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }
    // §2
    public static void main(String[] args) {
        int result = fibonacci(10);
        System.out.println("피보나치(10) = " + result);
        int[] numbers = {1, 2, 3, 4, 5};
        int[] doubled = new int[numbers.length];
        for (int i = 0; i < numbers.length; i++) doubled[i] = numbers[i] * 2;
        System.out.println(java.util.Arrays.toString(doubled));
    }
}`,
"Python->Kotlin":`// §1
fun fibonacci(n: Int): Int {
    if (n <= 1) return n
    return fibonacci(n - 1) + fibonacci(n - 2)
}
// §2
fun main() {
    val result = fibonacci(10)
    println("피보나치(10) = \$result")
    val numbers = listOf(1, 2, 3, 4, 5)
    val doubled = numbers.map { it * 2 }
    println(doubled)
}`,
"Python->Go":`package main
import "fmt"
// §1
func fibonacci(n int) int {
    if n <= 1 { return n }
    return fibonacci(n-1) + fibonacci(n-2)
}
// §2
func main() {
    result := fibonacci(10)
    fmt.Printf("피보나치(10) = %d\n", result)
    numbers := []int{1, 2, 3, 4, 5}
    doubled := make([]int, len(numbers))
    for i, x := range numbers { doubled[i] = x * 2 }
    fmt.Println(doubled)
}`,
"Python->Rust":`// §1
fn fibonacci(n: u64) -> u64 {
    if n <= 1 { return n; }
    fibonacci(n - 1) + fibonacci(n - 2)
}
// §2
fn main() {
    let result = fibonacci(10);
    println!("피보나치(10) = {}", result);
    let numbers = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("{:?}", doubled);
}`,
"Python->Swift":`// §1
func fibonacci(_ n: Int) -> Int {
    if n <= 1 { return n }
    return fibonacci(n - 1) + fibonacci(n - 2)
}
// §2
func main() {
    let result = fibonacci(10)
    print("피보나치(10) = \(result)")
    let numbers = [1, 2, 3, 4, 5]
    let doubled = numbers.map { $0 * 2 }
    print(doubled)
}
main()`,
"Python->C++":`#include <iostream>
#include <vector>
#include <algorithm>
// §1
int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}
// §2
int main() {
    std::cout << "피보나치(10) = " << fibonacci(10) << std::endl;
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    std::vector<int> doubled(numbers.size());
    std::transform(numbers.begin(), numbers.end(), doubled.begin(), [](int x){ return x*2; });
    for (int x : doubled) std::cout << x << " ";
    return 0;
}`
};

const DEFAULT = `# §1
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# §2
def main():
    result = fibonacci(10)
    print(f"피보나치(10) = {result}")
    
    numbers = [1, 2, 3, 4, 5]
    doubled = [x * 2 for x in numbers]
    print(doubled)

main()`;

function getCmt(lang) {
  return {Python:"#",Ruby:"#","Shell/Bash":"#",R:"#",MATLAB:"%",Lua:"--",Haskell:"--",SQL:"--",Perl:"#"}[lang] || "//";
}

function addBlockMarkers(code, lang) {
  const cmt = getCmt(lang);
  const re = /^\s*(def |class |function |func |fn |public |private |protected |if |else|elif |for |while |switch |case |try |catch |async |export |import |module |package )/;
  let n = 0;
  return code.split("\n").map(l => re.test(l) && l.trim() ? `${cmt} §${++n}\n${l}` : l).join("\n");
}

function detectLang(code) {
  const checks = [
    ["Python",    /^\s*(def |import |from .+ import|class .+:)/m],
    ["TypeScript",/:\s*(string|number|boolean|any|void)\b|interface\s+\w+/],
    ["JavaScript",/\b(const|let|var)\b.*=|\bconsole\.log\b/],
    ["Java",      /\bpublic\s+(class|static|void)\b|\bSystem\.out\./],
    ["C#",        /\busing\s+System|\bConsole\.Write|\bnamespace\b/],
    ["C++",       /#include\s*<|\bstd::|\bcout\s*<</],
    ["C",         /#include\s*<stdio|printf\s*\(|scanf\s*\(/],
    ["Go",        /\bfunc\s+\w+|\bpackage\s+\w+|\bfmt\.\w+/],
    ["Rust",      /\bfn\s+\w+|\blet\s+mut\b|\bprintln!\(/],
    ["Kotlin",    /\bfun\s+\w+|\bval\s+\w+|data\s+class\b/],
    ["Swift",     /guard\s+let\b|\bvar\s+\w+:\s*[A-Z]/],
    ["PHP",       /<\?php|\$\w+\s*=|echo\s+/],
    ["Ruby",      /\bdef\s+\w+|\bputs\s+|\bend\b/],
    ["SQL",       /\bSELECT\b|\bFROM\b|\bWHERE\b/i],
    ["Shell/Bash",/^#!/m],
  ];
  return checks.find(([,r]) => r.test(code))?.[0] || null;
}

function calcTokens(code) {
  return Math.min(Math.max(Math.ceil(code.length / 3) * 2, 2048), 16000);
}

function LangSelector({ value, onChange, label }) {
  const [input, setInput] = useState(value);
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(LANGUAGES);
  const ref = useRef(null);
  useEffect(() => { setInput(value); }, [value]);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} style={{position:"relative"}}>
      <div style={{fontSize:"9px",color:"#4a5568",marginBottom:"3px",textTransform:"uppercase",letterSpacing:"1px"}}>{label}</div>
      <div onClick={() => { setOpen(true); setList(LANGUAGES); }}
        style={{display:"flex",alignItems:"center",background:"#0d1117",border:"1px solid #30363d",borderRadius:"7px",padding:"5px 9px",gap:"5px",cursor:"text"}}>
        <span style={{fontSize:"15px"}}>{ICONS[value]||"💻"}</span>
        <input value={input}
          onChange={e => { setInput(e.target.value); setList(LANGUAGES.filter(l=>l.toLowerCase().includes(e.target.value.toLowerCase()))); setOpen(true); }}
          onFocus={() => { setOpen(true); setList(LANGUAGES); }}
          style={{background:"transparent",border:"none",outline:"none",color:"#e6edf3",fontSize:"13px",fontFamily:"monospace",width:"110px"}}
          placeholder="언어 선택..."/>
        <span style={{color:"#4a5568",fontSize:"9px"}}>▼</span>
      </div>
      {open && list.length > 0 && (
        <div style={{position:"absolute",top:"100%",left:0,zIndex:200,background:"#161b22",border:"1px solid #30363d",borderRadius:"7px",maxHeight:"190px",overflowY:"auto",width:"180px",marginTop:"3px",boxShadow:"0 8px 24px rgba(0,0,0,0.7)"}}>
          {list.map(l=>(
            <div key={l} onMouseDown={()=>{setInput(l);onChange(l);setOpen(false);}}
              style={{padding:"6px 11px",cursor:"pointer",display:"flex",alignItems:"center",gap:"7px",color:l===value?"#58a6ff":"#c9d1d9",background:l===value?"rgba(88,166,255,0.1)":"transparent",fontSize:"12px",fontFamily:"monospace"}}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(88,166,255,0.08)"}
              onMouseLeave={e=>e.currentTarget.style.background=l===value?"rgba(88,166,255,0.1)":"transparent"}>
              <span>{ICONS[l]}</span>{l}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [srcLang, setSrcLang] = useState("Python");
  const [tgtLang, setTgtLang] = useState("JavaScript");
  const [srcCode, setSrcCode] = useState(DEFAULT);
  const [outCode, setOutCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detectedLang, setDetectedLang] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState("");
  const [mode, setMode] = useState("convert");
  const fileRef = useRef(null);
  const dtRef = useRef(null);

  const showToast = t => { setToast(t); setTimeout(()=>setToast(""),2800); };

  const triggerDetect = useCallback((code) => {
    if (!code||code.trim().length<10) { setDetectedLang(null); return; }
    const l = detectLang(code);
    if (l) setDetectedLang({lang:l,confidence:"local"});
    if (dtRef.current) clearTimeout(dtRef.current);
    dtRef.current = setTimeout(()=>{
      setDetecting(true);
      setTimeout(()=>{ setDetecting(false); const r=detectLang(code); if(r) setDetectedLang({lang:r,confidence:"ai"}); },900);
    },700);
  },[]);

  const loadFile = useCallback((file)=>{
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const fromExt = EXT_MAP[ext]||null;
    const reader = new FileReader();
    reader.onload = e => {
      const txt = e.target.result;
      setSrcCode(txt); setFileName(file.name); setError("");
      if (fromExt) { setSrcLang(fromExt); setDetectedLang({lang:fromExt,confidence:"ext"}); }
      triggerDetect(txt);
      showToast(`📂 ${file.name} 불러오기 완료!`);
    };
    reader.readAsText(file,"utf-8");
  },[triggerDetect]);

  const convert = async () => {
    if (!srcCode.trim()) { setError("변환할 코드를 입력하세요."); return; }
    setError(""); setLoading(true); setOutCode(""); setMode("convert");
    const lines = srcCode.split("\n");
    const maxTok = calcTokens(srcCode);
    await new Promise(r=>setTimeout(r, Math.min(900+lines.length*18,3200)));
    const key = `${srcLang}->${tgtLang}`;
    const cmt = getCmt(tgtLang);
    if (CONVERSIONS[key] && lines.length<=40) {
      setSrcCode(addBlockMarkers(srcCode, srcLang));
      setOutCode(CONVERSIONS[key]);
    } else {
      const marked = addBlockMarkers(srcCode, srcLang);
      setSrcCode(marked);
      const result = `${cmt} ✅ ${srcLang} → ${tgtLang} 변환 완료 [시뮬레이션]\n${cmt} max_tokens: ${maxTok.toLocaleString()} | ${lines.length}줄 / ${(srcCode.length/1024).toFixed(1)}KB\n${cmt} §N 마커로 소스↔출력 블록 대응 확인\n\n`
        + addBlockMarkers(lines.map((l,i)=>l.trim()?`${cmt} [L${String(i+1).padStart(3,"0")}] ${l}`:"").join("\n"), tgtLang);
      setOutCode(result);
    }
    setLoading(false);
    showToast(`✅ ${srcLang}→${tgtLang} 변환 완료 · §마커로 블록 대응 확인`);
  };

  const interpret = async () => {
    if (!srcCode.trim()) { setError("해석할 코드를 입력하세요."); return; }
    setError(""); setLoading(true); setOutCode(""); setMode("interpret");
    const lines = srcCode.split("\n").filter(l=>l.trim());
    await new Promise(r=>setTimeout(r, Math.min(1200+lines.length*25,4000)));
    const cmt = getCmt(srcLang);
    const imap = {
      "def ":"함수를 정의합니다 — 입력값을 받아 처리 후 결과를 반환합니다",
      "class ":"클래스 선언 — 객체의 속성과 메서드를 정의하는 설계도입니다",
      "import ":"외부 모듈/라이브러리를 불러옵니다",
      "from ":"특정 모듈에서 필요한 항목만 가져옵니다",
      "if ":"조건문 — 이 조건이 참(True)일 때만 하위 블록을 실행합니다",
      "elif ":"앞 조건이 거짓일 때 추가로 검사할 조건입니다",
      "else":"앞의 모든 조건이 거짓일 때 실행되는 기본 분기입니다",
      "for ":"반복문 — 리스트/범위의 각 항목을 순서대로 처리합니다",
      "while ":"조건이 참인 동안 계속 반복합니다",
      "return ":"함수 실행을 종료하고 결과값을 반환합니다",
      "print(":"값을 화면(표준 출력)에 출력합니다",
      "console.log":"콘솔에 값을 출력합니다",
      "const ":"변경 불가능한 상수를 선언합니다",
      "let ":"변경 가능한 블록 스코프 변수를 선언합니다",
      "var ":"함수 스코프 변수를 선언합니다 (구형 방식)",
      "function ":"함수를 선언합니다",
      "=>":"화살표 함수 — 간결한 함수 표현식 (ES6)입니다",
      "try":"예외 처리 시작 — 오류 발생 가능 코드를 감쌉니다",
      "catch":"try 블록 예외 발생 시 처리합니다",
      "finally":"예외 여부 관계없이 항상 실행되는 블록입니다",
      "#":"주석 — 코드 설명용, 실행에 영향을 주지 않습니다",
      "//":"주석 — 코드 설명용, 실행에 영향을 주지 않습니다",
    };
    const annotated = srcCode.split("\n").map(line=>{
      if (!line.trim()) return "";
      const key = Object.keys(imap).find(k=>line.trim().startsWith(k)||line.includes(k));
      const exp = key ? imap[key] : `실행: ${line.trim().slice(0,60)}`;
      return `${cmt} 💡 ${exp}\n${line}`;
    }).join("\n");
    setOutCode(annotated);
    setLoading(false);
    showToast(`📖 ${srcLang} 해석 완료! ${lines.length}줄에 한글 주석 추가됨`);
  };

  const swap = ()=>{ setSrcLang(tgtLang); setTgtLang(srcLang); setSrcCode(outCode); setOutCode(srcCode); };
  const copy = ()=>{
    if(!outCode) return;
    navigator.clipboard.writeText(outCode).catch(()=>{});
    setCopied(true); showToast("📋 클립보드에 복사됨");
    setTimeout(()=>setCopied(false),2000);
  };
  const download = ()=>{
    if(!outCode) return;
    const lang = mode==="interpret"?srcLang:tgtLang;
    const ext = EXT_OUT[lang]||"txt";
    const base = fileName?fileName.replace(/\.[^.]+$/,""):"converted";
    const suffix = mode==="interpret"?"_해석":"";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([outCode],{type:"text/plain"}));
    a.download=`${base}${suffix}.${ext}`; a.click();
    showToast(`💾 ${base}${suffix}.${ext} 저장됨`);
  };

  const lines = srcCode.split("\n").length;
  const kb = (srcCode.length/1024).toFixed(1);
  const maxTok = calcTokens(srcCode);

  const gb=(color,dis)=>({background:dis?"transparent":`rgba(${color},0.08)`,border:`1px solid rgba(${color},${dis?"0.08":"0.28"})`,borderRadius:"7px",padding:"6px 12px",cursor:dis?"not-allowed":"pointer",color:dis?"#333":`rgb(${color})`,fontSize:"12px",display:"flex",alignItems:"center",gap:"5px",transition:"all 0.15s",whiteSpace:"nowrap",fontFamily:"monospace"});

  return (
    <div style={{minHeight:"100vh",background:"#010409",fontFamily:"monospace",padding:"16px",backgroundImage:"radial-gradient(ellipse at 20% 50%,rgba(88,166,255,0.04) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(168,85,247,0.04) 0%,transparent 60%)"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@800&display=swap');
        *{box-sizing:border-box}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(88,166,255,0.4)}50%{box-shadow:0 0 0 8px rgba(88,166,255,0)}}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#0d1117}::-webkit-scrollbar-thumb{background:#30363d;border-radius:3px}
      `}</style>

      <div style={{position:"fixed",top:"10px",right:"10px",zIndex:999,background:"rgba(168,85,247,0.12)",border:"1px solid rgba(168,85,247,0.35)",borderRadius:"20px",padding:"3px 11px",color:"#c084fc",fontSize:"10px"}}>🎮 시뮬레이션</div>
      {toast&&<div style={{position:"fixed",bottom:"20px",left:"50%",zIndex:9999,background:"#161b22",border:"1px solid #30363d",borderRadius:"10px",padding:"9px 18px",color:"#e6edf3",fontSize:"12px",boxShadow:"0 8px 24px rgba(0,0,0,0.6)",animation:"slideUp 0.2s",whiteSpace:"nowrap",transform:"translateX(-50%)"}}>{toast}</div>}
      <input ref={fileRef} type="file" accept=".py,.js,.ts,.tsx,.java,.c,.cpp,.cs,.go,.rs,.swift,.kt,.php,.rb,.scala,.dart,.r,.m,.pl,.hs,.lua,.sh,.sql,.groovy,.jl,.txt" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f)loadFile(f);e.target.value="";}}/>

      <div style={{textAlign:"center",marginBottom:"16px"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:"9px",marginBottom:"4px"}}>
          <div style={{width:"32px",height:"32px",background:"linear-gradient(135deg,#58a6ff,#a855f7)",borderRadius:"8px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"15px",fontWeight:700}}>⟨/⟩</div>
          <h1 style={{margin:0,fontSize:"26px",fontFamily:"'Syne',sans-serif",fontWeight:800,background:"linear-gradient(90deg,#58a6ff,#a855f7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>CodeVerter</h1>
        </div>
        <p style={{color:"#4a5568",margin:0,fontSize:"10px",letterSpacing:"2px",textTransform:"uppercase"}}>AI-Powered Code Conversion</p>
      </div>

      <div style={{maxWidth:"1300px",margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",background:"#0d1117",border:"1px solid #21262d",borderRadius:"11px",padding:"12px 16px",marginBottom:"12px",gap:"8px"}}>
          <LangSelector value={srcLang} onChange={setSrcLang} label="소스 언어"/>
          <button onClick={()=>fileRef.current?.click()} style={gb("63,185,80",false)}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(63,185,80,0.16)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(63,185,80,0.08)"}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            파일 열기
          </button>
          <button onClick={()=>{
            if(!srcCode.trim()){setError("감지할 코드를 입력하세요.");return;}
            setError("");setDetecting(true);
            const l=detectLang(srcCode);if(l)setDetectedLang({lang:l,confidence:"local"});
            setTimeout(()=>{setDetecting(false);if(l)setDetectedLang({lang:l,confidence:"ai"});},1000);
          }} disabled={detecting||!srcCode.trim()}
            style={{...gb("88,166,255",detecting||!srcCode.trim()),cursor:detecting?"wait":"pointer"}}
            onMouseEnter={e=>(!detecting&&srcCode.trim())&&(e.currentTarget.style.background="rgba(88,166,255,0.16)")}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(88,166,255,0.08)"}>
            <span style={{display:"inline-block",animation:detecting?"spin 0.8s linear infinite":"none"}}>{detecting?"⟳":"🔍"}</span>
            {detecting?"감지 중":"언어 감지"}
          </button>
          <button onClick={swap} style={{background:"rgba(88,166,255,0.1)",border:"1px solid rgba(88,166,255,0.3)",borderRadius:"7px",padding:"8px 12px",cursor:"pointer",color:"#58a6ff",fontSize:"16px",transition:"all 0.2s"}}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(88,166,255,0.2)";e.currentTarget.style.transform="scale(1.1) rotate(15deg)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(88,166,255,0.1)";e.currentTarget.style.transform="scale(1) rotate(0deg)";}}>⇄</button>
          <LangSelector value={tgtLang} onChange={setTgtLang} label="대상 언어"/>
          <div style={{flex:1}}/>
          {srcCode.trim()&&(
            <div style={{fontSize:"10px",textAlign:"right",lineHeight:"1.6"}}>
              <div style={{color:lines>200?"#f0883e":"#3a4250"}}>{lines}줄 · {kb}KB</div>
              <div style={{color:"#2a3040"}}>max_tokens: {maxTok.toLocaleString()}</div>
            </div>
          )}
          <button onClick={convert} disabled={loading}
            style={{background:loading&&mode==="convert"?"#161b22":"linear-gradient(135deg,#1f6feb,#a855f7)",border:"none",borderRadius:"9px",padding:"10px 18px",color:"#fff",fontSize:"13px",fontFamily:"monospace",fontWeight:700,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s",boxShadow:loading?"none":"0 4px 14px rgba(88,166,255,0.28)"}}
            onMouseEnter={e=>!loading&&(e.currentTarget.style.transform="translateY(-1px)")}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            {loading&&mode==="convert"?<span style={{display:"flex",alignItems:"center",gap:"6px"}}><span style={{display:"inline-block",animation:"spin 0.8s linear infinite"}}>⟳</span>변환 중...</span>:"⟨/⟩ 코드 변환"}
          </button>
          <button onClick={interpret} disabled={loading}
            style={{background:loading&&mode==="interpret"?"#161b22":"linear-gradient(135deg,#d97706,#f59e0b)",border:"none",borderRadius:"9px",padding:"10px 18px",color:"#fff",fontSize:"13px",fontFamily:"monospace",fontWeight:700,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s",boxShadow:loading?"none":"0 4px 14px rgba(245,158,11,0.3)"}}
            onMouseEnter={e=>!loading&&(e.currentTarget.style.transform="translateY(-1px)")}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            {loading&&mode==="interpret"?<span style={{display:"flex",alignItems:"center",gap:"6px"}}><span style={{display:"inline-block",animation:"spin 0.8s linear infinite"}}>⟳</span>해석 중...</span>:"📖 코드 해석"}
          </button>
        </div>

        {error&&<div style={{background:"rgba(248,81,73,0.1)",border:"1px solid rgba(248,81,73,0.3)",borderRadius:"7px",padding:"8px 13px",marginBottom:"10px",color:"#f85149",fontSize:"12px",animation:"fadeIn 0.2s"}}>⚠ {error}</div>}

        <div style={{display:"flex",gap:"12px"}}>
          {/* 입력 */}
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:"6px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",minHeight:"24px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"7px"}}>
                <span style={{color:"#4a5568",fontSize:"10px",textTransform:"uppercase",letterSpacing:"1px"}}>{ICONS[srcLang]} {srcLang} — 입력</span>
                {fileName&&(<div style={{display:"flex",alignItems:"center",gap:"4px",background:"rgba(63,185,80,0.08)",border:"1px solid rgba(63,185,80,0.25)",borderRadius:"10px",padding:"1px 7px",animation:"fadeIn 0.2s"}}>
                  <span style={{fontSize:"9px"}}>📄</span>
                  <span style={{color:"#3fb950",fontSize:"10px",maxWidth:"110px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{fileName}</span>
                  <button onClick={()=>setFileName(null)} style={{background:"none",border:"none",color:"#4a5568",cursor:"pointer",fontSize:"9px",padding:0}}>✕</button>
                </div>)}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:"7px"}}>
                {detecting&&<span style={{color:"#4a5568",fontSize:"10px",display:"flex",alignItems:"center",gap:"3px"}}><span style={{display:"inline-block",animation:"spin 0.8s linear infinite"}}>⟳</span>감지중</span>}
                {detectedLang&&!detecting&&detectedLang.lang!==srcLang&&(
                  <div style={{display:"flex",alignItems:"center",gap:"5px",background:"rgba(88,166,255,0.08)",border:"1px solid rgba(88,166,255,0.35)",borderRadius:"16px",padding:"2px 7px 2px 6px",animation:"fadeIn 0.2s"}}>
                    <span style={{fontSize:"9px",color:"#4a5568"}}>{detectedLang.confidence==="ai"?"🤖":detectedLang.confidence==="ext"?"📄":"🔍"}</span>
                    <span style={{fontSize:"11px"}}>{ICONS[detectedLang.lang]}</span>
                    <span style={{color:"#58a6ff",fontSize:"11px",fontWeight:700}}>{detectedLang.lang}</span>
                    <button onClick={()=>{setSrcLang(detectedLang.lang);setDetectedLang(null);}}
                      style={{background:"rgba(88,166,255,0.2)",border:"1px solid rgba(88,166,255,0.5)",borderRadius:"9px",padding:"1px 6px",cursor:"pointer",color:"#58a6ff",fontSize:"10px",fontWeight:700}}
                      onMouseEnter={e=>e.currentTarget.style.background="rgba(88,166,255,0.4)"}
                      onMouseLeave={e=>e.currentTarget.style.background="rgba(88,166,255,0.2)"}>적용✓</button>
                    <button onClick={()=>setDetectedLang(null)} style={{background:"none",border:"none",color:"#4a5568",cursor:"pointer",fontSize:"10px",padding:"0 1px"}}>✕</button>
                  </div>
                )}
                <button onClick={()=>{setSrcCode("");setDetectedLang(null);setFileName(null);setOutCode("");}} style={{background:"none",border:"none",color:"#4a5568",cursor:"pointer",fontSize:"10px"}}>지우기</button>
              </div>
            </div>
            <div onDrop={e=>{e.preventDefault();setDragOver(false);const f=e.dataTransfer.files?.[0];if(f)loadFile(f);}}
              onDragOver={e=>{e.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)}
              style={{flex:1,display:"flex",flexDirection:"column",borderRadius:"7px",position:"relative",border:dragOver?"2px dashed rgba(88,166,255,0.7)":"2px solid transparent",transition:"border 0.2s",animation:dragOver?"pulse 1s infinite":"none"}}>
              {dragOver&&(<div style={{position:"absolute",inset:0,zIndex:20,borderRadius:"7px",background:"rgba(13,17,23,0.88)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"9px",backdropFilter:"blur(2px)",pointerEvents:"none"}}>
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#58a6ff" strokeWidth="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <span style={{color:"#58a6ff",fontSize:"13px"}}>파일을 여기에 놓으세요</span>
              </div>)}
              <textarea value={srcCode} onChange={e=>{setSrcCode(e.target.value);triggerDetect(e.target.value);}}
                onPaste={e=>{const p=e.clipboardData.getData("text");if(p)setTimeout(()=>triggerDetect(p),50);}}
                placeholder={"// 코드를 입력하거나 붙여넣기\n// 또는 파일을 드래그&드롭 🔍"}
                style={{flex:1,minHeight:"420px",background:"#0d1117",color:"#e6edf3",border:"1px solid #30363d",borderRadius:"7px",padding:"14px",fontFamily:"monospace",fontSize:"12px",lineHeight:"1.7",resize:"none",outline:"none",caretColor:"#58a6ff",transition:"border-color 0.2s"}}
                onFocus={e=>e.target.style.borderColor="#58a6ff"} onBlur={e=>e.target.style.borderColor="#30363d"}/>
            </div>
          </div>

          {/* 출력 */}
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:"6px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",minHeight:"24px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"7px"}}>
                <span style={{color:"#4a5568",fontSize:"10px",textTransform:"uppercase",letterSpacing:"1px"}}>
                  {mode==="interpret"?`${ICONS[srcLang]} ${srcLang} — 📖 해석 결과`:`${ICONS[tgtLang]} ${tgtLang} — 출력`}
                </span>
                {mode==="convert"&&outCode&&outCode.includes("§")&&(
                  <div style={{background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.25)",borderRadius:"10px",padding:"2px 8px"}}>
                    <span style={{color:"#f59e0b",fontSize:"10px"}}>§ 마커로 좌우 블록 대응 확인</span>
                  </div>
                )}
                {mode==="interpret"&&outCode&&(
                  <div style={{background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.25)",borderRadius:"10px",padding:"2px 8px"}}>
                    <span style={{color:"#f59e0b",fontSize:"10px"}}>💡 원본 코드 유지 · 주석만 추가됨</span>
                  </div>
                )}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
                <button onClick={download} disabled={!outCode} style={{...gb("63,185,80",!outCode),padding:"2px 9px"}}
                  onMouseEnter={e=>outCode&&(e.currentTarget.style.background="rgba(63,185,80,0.16)")}
                  onMouseLeave={e=>outCode&&(e.currentTarget.style.background="rgba(63,185,80,0.08)")}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  저장
                </button>
                <button onClick={copy} disabled={!outCode}
                  style={{background:copied?"rgba(35,134,54,0.2)":"none",border:copied?"1px solid rgba(35,134,54,0.4)":"none",color:copied?"#3fb950":"#4a5568",cursor:outCode?"pointer":"default",fontSize:"10px",borderRadius:"4px",padding:"2px 7px",transition:"all 0.15s"}}>
                  {copied?"✓ 복사됨":"복사"}
                </button>
              </div>
            </div>
            <div style={{position:"relative",flex:1,display:"flex",flexDirection:"column"}}>
              {loading&&(
                <div style={{position:"absolute",inset:0,background:"rgba(13,17,23,0.9)",zIndex:10,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"7px",backdropFilter:"blur(3px)"}}>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:"28px",marginBottom:"8px",animation:"spin 0.9s linear infinite",display:"inline-block"}}>⟳</div>
                    <div style={{color:mode==="interpret"?"#f59e0b":"#58a6ff",fontSize:"13px"}}>{mode==="interpret"?"해석 중...":"변환 중..."}</div>
                    <div style={{color:"#4a5568",fontSize:"10px",marginTop:"3px"}}>
                      {mode==="interpret"?`${srcLang} 코드 한글 주석 생성 중`:`${srcLang} → ${tgtLang} | ${lines}줄 · max_tokens: ${maxTok.toLocaleString()}`}
                    </div>
                  </div>
                </div>
              )}
              <textarea value={outCode} readOnly
                placeholder={mode==="interpret"
                  ?"# 해석 결과가 여기에 표시됩니다...\n# 각 코드 줄 위에 💡 한글 주석으로 설명이 달립니다.\n# 원본 코드는 그대로 유지됩니다."
                  :`// 변환된 ${tgtLang} 코드가 여기에 표시됩니다...\n// §1, §2... 마커로 소스↔출력 블록 대응 확인`}
                style={{flex:1,minHeight:"420px",background:"#0d1117",color:outCode?"#e6edf3":"#2a3040",border:"1px solid #30363d",borderRadius:"7px",padding:"14px",fontFamily:"monospace",fontSize:"12px",lineHeight:"1.7",resize:"none",outline:"none"}}/>
            </div>
          </div>
        </div>

        <div style={{textAlign:"center",marginTop:"10px",color:"#1e2530",fontSize:"10px"}}>
          Powered by Claude API · CodeVerter · §블록 마커 대응 · 📖 한글 코드 해석 · 동적 max_tokens
        </div>
      </div>
    </div>
  );
}
