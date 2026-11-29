const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

// Load local .env without exposing secrets to browser code. Existing OS env vars take precedence.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || match[1].startsWith('#') || process.env[match[1]] !== undefined) continue;
    let value = match[2].trim();
    if ((value.startsWith('\"') && value.endsWith('\"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };
const destinations = [
  {id:'taipei',country:'台灣',city:'台北',countryCode:'TW',tag:'城市漫遊',desc:'巷弄美食、夜市文化與城市風景。',emoji:'🏙️',gradient:'sunset',best:'10–25°C'},
  {id:'tainan',country:'台灣',city:'台南',countryCode:'TW',tag:'古城美食',desc:'百年古蹟、牛肉湯與慢步調旅行。',emoji:'🏮',gradient:'peach',best:'18–29°C'},
  {id:'tokyo',country:'日本',city:'東京',countryCode:'JP',tag:'潮流購物',desc:'經典街區、設計選物與豐富美食。',emoji:'🗼',gradient:'pink',best:'8–24°C'},
  {id:'kyoto',country:'日本',city:'京都',countryCode:'JP',tag:'文化古都',desc:'寺院庭園、傳統街道與四季景色。',emoji:'⛩️',gradient:'green',best:'7–26°C'},
  {id:'osaka',country:'日本',city:'大阪',countryCode:'JP',tag:'美食娛樂',desc:'熱鬧商圈、章魚燒與近郊一日遊。',emoji:'🍜',gradient:'orange',best:'9–27°C'},
  {id:'seoul',country:'韓國',city:'首爾',countryCode:'KR',tag:'流行文化',desc:'韓流、美妝購物與特色咖啡店。',emoji:'🌃',gradient:'violet',best:'-2–26°C'},
  {id:'busan',country:'韓國',city:'釜山',countryCode:'KR',tag:'海岸度假',desc:'海景步道、海鮮市場與海岸列車。',emoji:'🌊',gradient:'blue',best:'5–25°C'},
  {id:'hanoi',country:'越南',city:'河內',countryCode:'VN',tag:'文化探索',desc:'老城街巷、咖啡文化與歷史景點。',emoji:'🛵',gradient:'lime',best:'14–32°C'},
  {id:'danang',country:'越南',city:'峴港',countryCode:'VN',tag:'海島放鬆',desc:'海灘、山茶半島與近郊古城。',emoji:'🏝️',gradient:'aqua',best:'22–34°C'},
  {id:'shanghai',country:'中國大陸',city:'上海',countryCode:'CN',tag:'都會風格',desc:'外灘天際線、歷史街區與摩登生活。',emoji:'🌆',gradient:'blue',best:'5–29°C'},
  {id:'chengdu',country:'中國大陸',city:'成都',countryCode:'CN',tag:'美食慢遊',desc:'茶館文化、川菜與熊貓基地。',emoji:'🐼',gradient:'green',best:'5–30°C'}
];
const hotels = [
  {id:'h1',name:'台北漫步旅店',city:'台北',country:'台灣',countryCode:'TW',price:1880,rating:4.6,reviews:328,area:'中山區',type:'設計旅店',desc:'鄰近捷運與巷弄咖啡店，適合城市探索。',emoji:'🏨',gradient:'sunset',features:['近捷運','設計風格','咖啡']},
  {id:'h2',name:'台南日光寓所',city:'台南',country:'台灣',countryCode:'TW',price:2200,rating:4.8,reviews:214,area:'中西區',type:'特色民宿',desc:'老屋改造空間，步行可探索古蹟與美食。',emoji:'🏡',gradient:'peach',features:['老屋風格','近景點','安靜']},
  {id:'h3',name:'東京新宿城市飯店',city:'東京',country:'日本',countryCode:'JP',price:3200,rating:4.5,reviews:912,area:'新宿',type:'商務飯店',desc:'交通便利，適合初次造訪東京的旅客。',emoji:'🏙️',gradient:'pink',features:['交通便利','購物','商務']},
  {id:'h4',name:'京都町家小宿',city:'京都',country:'日本',countryCode:'JP',price:2850,rating:4.9,reviews:176,area:'東山',type:'日式旅宿',desc:'日式町家氛圍，適合文化與散步行程。',emoji:'⛩️',gradient:'green',features:['日式體驗','文化景點','安靜']},
  {id:'h5',name:'大阪難波好住處',city:'大阪',country:'日本',countryCode:'JP',price:2450,rating:4.4,reviews:540,area:'難波',type:'商務飯店',desc:'靠近美食與購物商圈，方便安排市區行程。',emoji:'🍜',gradient:'orange',features:['近商圈','美食','交通便利']},
  {id:'h6',name:'首爾弘大設計旅店',city:'首爾',country:'韓國',countryCode:'KR',price:2600,rating:4.7,reviews:401,area:'弘大',type:'設計旅店',desc:'周邊有音樂、咖啡店與年輕潮流文化。',emoji:'🎧',gradient:'violet',features:['潮流商圈','咖啡','交通便利']},
  {id:'h7',name:'釜山海雲台海景房',city:'釜山',country:'韓國',countryCode:'KR',price:3100,rating:4.8,reviews:287,area:'海雲台',type:'海景飯店',desc:'適合想看海、散步與放鬆的旅客。',emoji:'🌊',gradient:'blue',features:['海景','度假','近海灘']},
  {id:'h8',name:'河內老城漫遊旅館',city:'河內',country:'越南',countryCode:'VN',price:1350,rating:4.5,reviews:633,area:'還劍郡',type:'精品旅館',desc:'走路即可探索老城街區與在地小吃。',emoji:'🛵',gradient:'lime',features:['高 CP 值','近美食','市中心']},
  {id:'h9',name:'峴港海岸度假酒店',city:'峴港',country:'越南',countryCode:'VN',price:2900,rating:4.7,reviews:358,area:'美溪海灘',type:'度假飯店',desc:'海灘休閒氛圍，適合安排放空假期。',emoji:'🏝️',gradient:'aqua',features:['海景','度假','泳池']},
  {id:'h10',name:'上海外灘城市酒店',city:'上海',country:'中國大陸',countryCode:'CN',price:3500,rating:4.6,reviews:724,area:'黃浦區',type:'商務飯店',desc:'方便前往外灘與城市經典地標。',emoji:'🌆',gradient:'blue',features:['城市景觀','近景點','交通便利']},
  {id:'h11',name:'成都巷弄旅居',city:'成都',country:'中國大陸',countryCode:'CN',price:1750,rating:4.7,reviews:298,area:'錦江區',type:'特色旅宿',desc:'感受茶館與在地生活，適合美食旅行。',emoji:'🐼',gradient:'green',features:['在地體驗','美食','高 CP 值']}
];
const attractions = [
  {city:'台北',country:'台灣',name:'台北 101',kind:'城市地標',desc:'登高欣賞台北城市景觀。',emoji:'🏙️'},
  {city:'台南',country:'台灣',name:'赤崁樓',kind:'歷史文化',desc:'認識台南府城歷史。',emoji:'🏮'},
  {city:'東京',country:'日本',name:'淺草寺',kind:'文化古蹟',desc:'漫步雷門與仲見世商店街。',emoji:'⛩️'},
  {city:'京都',country:'日本',name:'伏見稻荷大社',kind:'自然文化',desc:'沿著千本鳥居感受京都風景。',emoji:'🦊'},
  {city:'大阪',country:'日本',name:'道頓堀',kind:'美食購物',desc:'體驗大阪美食與熱鬧街景。',emoji:'🍜'},
  {city:'首爾',country:'韓國',name:'景福宮',kind:'歷史文化',desc:'探索韓國傳統宮殿建築。',emoji:'🏯'},
  {city:'釜山',country:'韓國',name:'海雲台海水浴場',kind:'海岸風景',desc:'沿著海岸散步欣賞海景。',emoji:'🌊'},
  {city:'河內',country:'越南',name:'還劍湖',kind:'城市散步',desc:'感受河內市中心的日常風景。',emoji:'🌿'},
  {city:'峴港',country:'越南',name:'美溪海灘',kind:'海岸風景',desc:'享受沙灘與海岸日光。',emoji:'🏝️'},
  {city:'上海',country:'中國大陸',name:'外灘',kind:'城市地標',desc:'欣賞浦江兩岸城市天際線。',emoji:'🌆'},
  {city:'成都',country:'中國大陸',name:'成都大熊貓繁育研究基地',kind:'自然生態',desc:'近距離認識大熊貓保育。',emoji:'🐼'}
];

function send(res, status, data, type='application/json; charset=utf-8') { res.writeHead(status, {'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}); res.end(type.startsWith('application/json') ? JSON.stringify(data) : data); }
function readBody(req) { return new Promise((resolve,reject)=>{ let s=''; req.on('data',c=>{s+=c; if(s.length>1e6) reject(new Error('Request too large'));}); req.on('end',()=>{try{resolve(s?JSON.parse(s):{});}catch{reject(new Error('Invalid JSON'));}}); req.on('error',reject); }); }
function localPlan(input={}) {
  const city = destinations.find(d=>d.city===input.city) || destinations.find(d=>d.country===input.country) || destinations[0];
  const days = Math.min(7,Math.max(1,Number(input.days)||3));
  const picks = attractions.filter(a=>a.city===city.city);
  const hotelPicks = hotels.filter(h=>h.city===city.city).sort((a,b)=>b.rating-a.rating);
  const themes = input.style || '經典探索';
  return {title:`${city.city} ${days} 天 ${themes}行程`,intro:`依照${city.city}的城市特色，安排景點探索、在地美食與彈性休息時間。這是示範行程，出發前請確認景點開放時間與交通資訊。`,days:Array.from({length:days},(_,i)=>({day:i+1,title:['城市初體驗','文化與在地生活','自由探索與購物','近郊慢旅行','美食與風景','深度探索','彈性收尾'][i],items:[{time:'上午',name:picks[i%Math.max(1,picks.length)]?.name||`${city.city}代表景點`,note:'建議預留交通與拍照時間。'},{time:'下午',name:themes==='美食'?'探索在地市場與特色餐廳':`${city.city}特色街區散步`,note:'依天氣與個人步調彈性調整。'},{time:'晚上',name:'品嚐當地料理／夜間散步',note:'可選擇交通便利的用餐區域。'}]})),hotels:hotelPicks.slice(0,3).map(h=>({name:h.name,price:h.price,rating:h.rating,area:h.area})),budgetNote:`住宿預算約 NT$${Number(input.budget)||3000}/晚；以上為示範規劃，非即時報價。`,source:'demo'};
}
async function aiPlan(input) {
  const prompt=`請以繁體中文規劃一份有個人特色、可實際執行的亞洲旅遊行程。城市：${input.city||'台北'}；天數：${input.days||3}；每晚住宿預算新台幣：${input.budget||3000}；偏好：${input.style||'經典探索'}。
重要要求：每次都要依照本次條件重新設計，不要套用固定模板或重複相同景點組合；安排不同且合理的景點、餐飲與街區體驗，注意地理位置與交通動線；每天至少安排上午、下午、晚上三個時段，並提供具體名稱和實用提醒。若資訊不確定，明確標示需出發前查證。
請只回傳純 JSON，格式為 {"title":"","intro":"","days":[{"day":1,"title":"","items":[{"time":"上午","name":"","note":""}]}],"hotels":[{"name":"","price":0,"rating":0,"area":""}],"budgetNote":""}。不要捏造即時房價、空房或訂房狀態；住宿價格若無可靠資料請標示估算。`;
  // Google Gemini free-tier API. Keep the key on the server, never in public/.
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        contents: [{role:'user', parts:[{text:prompt}]}],
        systemInstruction: {parts:[{text:'你是謹慎的亞洲旅遊規劃助理。只輸出合法 JSON，不宣稱未驗證的即時資訊。'}]},
        generationConfig: {temperature:0.85, responseMimeType:'application/json'}
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Gemini API 回應 ${response.status}: ${detail.slice(0,300)}`);
    }
    const payload = await response.json();
    const content = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '';
    const parsed = JSON.parse(content.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
    parsed.source = 'ai';
    return parsed;
  }
  // Keep OpenAI support for users who already have a paid API key.
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const endpoint=process.env.AI_API_URL||'https://api.openai.com/v1/chat/completions';
    const model=process.env.AI_MODEL||'gpt-4o-mini';
    const response=await fetch(endpoint,{method:'POST',headers:{'Authorization':`Bearer ${openaiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:'你是謹慎的亞洲旅遊規劃助理。只輸出合法 JSON，不宣稱未驗證的即時資訊。'},{role:'user',content:prompt}],temperature:0.85})});
    if(!response.ok) throw new Error(`AI API 回應 ${response.status}`);
    const payload=await response.json(); const content=payload.choices?.[0]?.message?.content||'';
    const parsed=JSON.parse(content.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')); parsed.source='ai'; return parsed;
  }
  return localPlan(input);
}

const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET' && url.pathname==='/api/health') return send(res,200,{ok:true,service:'AsiaTrip AI',aiConfigured:Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),aiProvider:process.env.GEMINI_API_KEY?'Gemini':(process.env.OPENAI_API_KEY?'OpenAI':'demo')});
    if(req.method==='GET' && url.pathname==='/api/destinations') return send(res,200,destinations);
    if(req.method==='GET' && url.pathname==='/api/hotels') {
      const q=(url.searchParams.get('q')||'').toLowerCase(), country=url.searchParams.get('country')||'', city=url.searchParams.get('city')||'', max=Number(url.searchParams.get('max')||0), minRating=Number(url.searchParams.get('rating')||0), sort=url.searchParams.get('sort')||'recommended';
      let rows=hotels.filter(h=>(!q||`${h.name} ${h.city} ${h.area} ${h.desc}`.toLowerCase().includes(q))&&(!country||h.country===country)&&(!city||h.city===city)&&(!max||h.price<=max)&&h.rating>=minRating);
      if(sort==='price-asc') rows.sort((a,b)=>a.price-b.price); else if(sort==='price-desc') rows.sort((a,b)=>b.price-a.price); else if(sort==='rating') rows.sort((a,b)=>b.rating-a.rating);
      return send(res,200,{items:rows,total:rows.length,note:'示範住宿資料，價格非即時報價，並非可直接訂房庫存。'});
    }
    if(req.method==='GET' && url.pathname==='/api/attractions') return send(res,200,attractions);
    if(req.method==='POST' && url.pathname==='/api/plan') { const input=await readBody(req); const plan=await aiPlan(input); return send(res,200,plan); }
    if(req.method==='GET' && url.pathname==='/api/ai-status') return send(res,200,{configured:Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),provider:process.env.GEMINI_API_KEY?'Gemini':(process.env.OPENAI_API_KEY?'OpenAI':'demo'),model:process.env.GEMINI_API_KEY?(process.env.GEMINI_MODEL||'gemini-2.5-flash'):(process.env.AI_MODEL||'gpt-4o-mini')});
    if(req.method==='GET') {
      let pathname=decodeURIComponent(url.pathname); if(pathname==='/') pathname='/index.html';
      const file=path.resolve(ROOT,'public',`.${pathname}`);
      if(!file.startsWith(path.resolve(ROOT,'public')+path.sep)) return send(res,403,{error:'Forbidden'});
      fs.readFile(file,(err,buf)=>{if(err) return send(res,404,{error:'Not found'}); send(res,200,buf,MIME[path.extname(file)]||'application/octet-stream');}); return;
    }
    send(res,405,{error:'Method not allowed'});
  } catch(e) { send(res,500,{error:e.message||'Server error'}); }
});
server.listen(PORT,()=>console.log(`AsiaTrip AI running at http://localhost:${PORT}`));
