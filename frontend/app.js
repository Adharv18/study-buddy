const chat = document.getElementById('chat')
const input = document.getElementById('input')
const sendButton = document.getElementById('send')
sendButton.addEventListener('click',async ()=>{
    const query = input.value 
    const msg = document.createElement('p')
    msg.textContent = 'You :'+query
    chat.appendChild(msg)
    input.value = ''
    const reply = document.createElement('p')
    reply.textContent = 'Bot: thinking...'
    chat.appendChild(reply)
    const token = localStorage.getItem('token')
    const result = await fetch('/chat',{
        method:'POST',
        headers:{
            'Content-Type':'application/json',
            'Authorization':'Bearer '+token
        },
        body: JSON.stringify({query})
    })
    const data = await result.json()
    reply.textContent = 'Bot: '+(data.reply || data.error)
})
input.addEventListener('keydown',(e)=>{
    if(e.key === 'Enter'){
        sendButton.click()
    }
})

const emailInput = document.getElementById('email')
const passwordInput = document.getElementById('password')
const loginButton = document.getElementById('loginButton')
const loginMessage = document.getElementById('loginMessage')
loginButton.addEventListener('click',async ()=>{
    const res = await fetch('/auth/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:emailInput.value,password:passwordInput.value})
    })
    const data = await res.json()
    if(data.token){
        localStorage.setItem('token',data.token)
        loginMessage.textContent = 'Logged in'
        
    }else{
        loginMessage.textContent = data.error;
    }
})

const historyBox = document.getElementById('history')
const historyButton = document.getElementById('historyButton')

async function loadHistory(){
    const response = await fetch('/history',{
        headers:{'Authorization':'Bearer '+localStorage.getItem('token')}
    })
    const data = await response.json()
    if(!response.ok){
        historyBox.textContent = 'Please Login again'
        return
    }
    historyBox.innerHTML= ''
    data.messages.forEach(m=>{
        const p = document.createElement('p')
        p.textContent = (m.role === 'Human' ? 'You: ':'Bot: ')+m.content
        historyBox.append(p)
    })
    if(data.messages.length === 0)
        historyBox.textContent = 'No history yet'
}

historyButton.addEventListener('click',async ()=>{
    if(historyBox.textContent){
        historyBox.innerHTML = ''
        historyButton.textContent = 'SHOW HISTORY'
    }else{
        await loadHistory()
        historyButton.textContent = 'HIDE HISTORY'
    }
})




const notesInput = document.getElementById('notes')
const saveNotesButton = document.getElementById('saveNotes')
const notesMessage = document.getElementById('notesMessage')
saveNotesButton.addEventListener('click',async ()=>{
    notesMessage.textContent = 'Saving...'
    const res = await fetch('/notes',{
        method:'POST',
        headers:{
            'Content-Type':'application/json',
            'Authorization':'Bearer '+localStorage.getItem('token')
        },
        body:JSON.stringify({text:notesInput.value})
    })
    const data = await res.json()
    notesMessage.textContent = data.message || data.error
    if(res.ok) 
        notesInput.value = ''
})

document.getElementById('logoutButton').addEventListener('click',()=>{
    localStorage.removeItem('token')
    location.reload()
})


document.getElementById('uploadButton').addEventListener('click',async ()=>{
    const form = new FormData()
    form.append('file',document.getElementById('file').files[0])
    notesMessage.textContent = 'Reading file...'
    const res = await fetch('/upload',{
        method:'POST',
        headers:{'Authorization':'Bearer '+localStorage.getItem('token')},
        body:form
    })
    const data = await res.json()
    notesMessage.textContent = data.message || data.error
})

document.getElementById('signupButton').addEventListener('click',async ()=>{
    const res = await fetch('/auth/signup',{
        method : 'POST',
        headers : {'Content-Type':'application/json'},
        body : JSON.stringify({email:emailInput.value,password:passwordInput.value})
    })
    const data = await res.json()
    loginMessage.textContent = res.ok ? 'Account created, now click LOGIN': data.error
})

