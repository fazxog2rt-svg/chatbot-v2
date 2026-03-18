
const chatBody = document.getElementById('chat-body');
const input = document.getElementById('message-input');
const form = document.getElementById('chat-form');
const historyDiv = document.getElementById('history');

let chats = JSON.parse(localStorage.getItem('chats')) || [];
let currentChat = chats[0] || [];

function save(){
  localStorage.setItem('chats', JSON.stringify(chats));
}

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

function newChat(){
  currentChat=[];
  chats.push(currentChat);
  save();
  renderHistory();
  render();
}

async function send(text){
  currentChat.push({role:'user', text});
  render();

  let loading={role:'bot', text:''};
  currentChat.push(loading);

  const context=currentChat.map(m=>({
    role:m.role==='user'?'user':'assistant',
    content:m.text
  }));

  try{
    const res=await puter.ai.chat(context);
    let reply=res.toString();

    loading.text='';
    for(let w of reply.split(' ')){
      loading.text+=w+' ';
      render();
      await new Promise(r=>setTimeout(r,30));
    }

  }catch{
    loading.text='Error koneksi';
  }

  save();
  render();
}

form.onsubmit=e=>{
  e.preventDefault();
  if(!input.value) return;
  send(input.value);
  input.value='';
};

renderHistory();
render();
