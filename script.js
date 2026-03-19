const chatBody = document.getElementById('chat-body');
const input = document.getElementById('message-input');
const form = document.getElementById('chat-form');
const historyDiv = document.getElementById('history');

let chats = JSON.parse(localStorage.getItem('chats')) || [];
let currentChat = chats[0] || [];

/* ================= SAVE ================= */
function save(){
  localStorage.setItem('chats', JSON.stringify(chats));
}

/* ================= RENDER ================= */
function render(){
  chatBody.innerHTML='';
  currentChat.forEach(m=>{
    const div=document.createElement('div');
    div.className='message '+m.role;
    div.textContent=m.text;
    chatBody.appendChild(div);
  });
  chatBody.scrollTop = chatBody.scrollHeight;
}

/* ================= HISTORY ================= */
function renderHistory(){
  historyDiv.innerHTML='';
  chats.forEach(c=>{
    const div=document.createElement('div');
    div.className='history-item';
    div.textContent=c[0]?.text.slice(0,20) || 'Chat Baru';
    div.onclick=()=>{currentChat=c; render();}
    historyDiv.appendChild(div);
  });
}

/* ================= NEW CHAT ================= */
function newChat(){
  currentChat=[];
  chats.push(currentChat);
  save();
  renderHistory();
  render();
}

/* ================= SEND ================= */
async function send(text){
  currentChat.push({role:'user', text});
  render();

  let loading={role:'bot', text:'...'};
  currentChat.push(loading);
  render();

  const context=currentChat.map(m=>({
    role:m.role==='user'?'user':'assistant',
    content:m.text
  }));

  try{
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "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",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3-super-120b-a12b:free",
        messages: context
      })
    });

    const data = await res.json();
    let reply = data.choices[0].message.content;

    loading.text='';
    for(let word of reply.split(' ')){
      loading.text += word + ' ';
      render();
      await new Promise(r => setTimeout(r, 20));
    }

  }catch(err){
    console.error(err);
    loading.text='Error koneksi (OpenRouter)';
  }

  save();
  render();
}

/* ================= FORM ================= */
form.onsubmit=e=>{
  e.preventDefault();
  if(!input.value) return;
  send(input.value);
  input.value='';
};

/* ================= INIT ================= */
renderHistory();
render();
