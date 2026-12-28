import exp from 'express'
import {ChatOllama} from '@langchain/ollama'
import { SystemMessage,HumanMessage,AIMessage } from '@langchain/core/messages'
import { config } from 'dotenv'
import { mongoose } from 'mongoose'
import { conversation } from './conversation.model.js'
import bcryptjs from 'bcryptjs'
import { User } from './user.model.js'
import jwt from 'jsonwebtoken'
import { requireAuth } from './auth.middleware.js'
import { OllamaEmbeddings } from '@langchain/ollama'
import { chunkModel } from './chunk.model.js'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import multer from 'multer'
import { PDFParse } from 'pdf-parse'
import mammoth from 'mammoth'
config()
const app = exp()
const llm = new ChatOllama({
    model : "llama3.2:3b",
    baseUrl : "http://localhost:11434"
})
const embeddings = new OllamaEmbeddings({
    model:'nomic-embed-text',
    baseUrl:'http://127.0.0.1:11434'
})
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize:200,
    chunkOverlap:40
})
function cosineSimilarity(a,b){
    let dot = 0,normA = 0,normB = 0
    for(let i = 0;i<a.length;i++){
        dot += a[i]*b[i]
        normA += a[i]*a[i]
        normB += b[i]*b[i]
    }
    return dot/(Math.sqrt(normA)*Math.sqrt(normB))
}
app.use(exp.json())
app.use(exp.static('frontend'))
app.get('/health',(req,res)=>{
    res.json({status : "ok"})
})
app.post('/chat',requireAuth, async (req,res)=>{
    try{
        const {query} = req.body
        const sessionId = req.userId
        if(!query){
            return res.status(400).json({error : "Query is required"})
        }
        const savedChat = await conversation.find({sessionId}).sort({createdAt:-1}).limit(12)
        savedChat.reverse()
        const history = savedChat.map(i=> i.role === 'Human' ? new HumanMessage(i.content) : new AIMessage(i.content))
        const questionVector = await embeddings.embedQuery(query)
        const chunks = await chunkModel.find({userId:req.userId})
        const scored = chunks.map(c=>({text:c.text,score:cosineSimilarity(questionVector,c.embedding)}))
        scored.sort((x,y)=>y.score-x.score)
        const context = scored.slice(0,3).map(c=>c.text).join('\n')
        const response = await llm.invoke([
            new SystemMessage(`You are Study Buddy, a friendly assistant which has a brain of a professor that explains concepts in simple words with short examples. Use these notes if they are relevant:\n${context}`)
            ,...history
            ,new HumanMessage(query)
        ])
        //To display the token
        console.log(response.usage_metadata)
        await conversation.create({sessionId,role:'Human',content:query})
        await conversation.create({sessionId,role:'AI',content:response.content})
        res.json({reply : response.content})
    }catch(err){
        console.log(err)
        res.status(500).json({error : "LLM server issue"})
    }
})

app.post('/notes',requireAuth,async (req,res)=>{
    try{
        const {text} = req.body
        if(!text){
            return res.status(400).json({error:"Text is required"})
        }
        const chunks = await splitter.splitText(text)
        const vectors = await embeddings.embedDocuments(chunks)
        await chunkModel.insertMany(chunks.map((c,i)=>({userId:req.userId,text:c,embedding:vectors[i]})))
        res.status(201).json({message:`Saved ${chunks.length} chunks`})
    }catch(err){
        console.log(err.message)
        res.status(500).json({error:"Could not save notes"})
    }
})


const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024}})//(Setting 5mb size limit)
app.post('/upload',requireAuth,upload.single('file'),async (req,res)=>{
    try{
        if(!req.file)
            return res.status(400).json({error:"No file selected"})
        const name = req.file.originalname.toLowerCase()
        let text = ''
        if(name.endsWith('.pdf')){
            const parser = new PDFParse({data:req.file.buffer})
            text = (await parser.getText({pageJoiner:''})).text
            await parser.destroy()
        }else if(name.endsWith('.docx')){
            text = (await mammoth.extractRawText({buffer:req.file.buffer})).value
        }else if(name.endsWith('.txt')){
            text = req.file.buffer.toString('utf-8')
        }else{
            return res.status(400).json({error:"Only PDF,DOCX or TXT files allowed"})
        }
        if(!text.trim())
            return res.status(400).json({error:"No readable text in the uploaded file"})
        const chunks = await splitter.splitText(text)
        const vectors = await embeddings.embedDocuments(chunks)
        await chunkModel.insertMany(chunks.map((c,i)=>({userId:req.userId,text:c,embedding:vectors[i]})))
        res.status(201).json({message:`Saved ${chunks.length} chunks`})
    }catch(err){
        console.log(err.message)
        res.status(500).json({error:"Could not read the file"})
    }
})


app.post('/auth/signup',async (req,res)=>{
    try{
        const email = req.body.email
        const password = req.body.password
        if(!email || !password || password.length<6){
            return res.status(400).json({error:"Email and a password of length above 6 is required"})
        }
        const oldEmail = await User.findOne({email})
        if(oldEmail){
            return res.status(409).json({error:"Email already registered"})
        }
        const passwordHash = await bcryptjs.hash(password,10)
        await User.create({email,passwordHash})
        res.status(201).json({message : "Account created on the registered account"})
    }catch(err){
        console.log(err.message)
        res.status(500).json({error :"Signup failed"})
    }
})



app.post('/auth/login',async (req,res)=>{
    try{
        const email = req.body.email
        const password = req.body.password
        if(!email || !password || password.length<6){
            return res.status(400).json({error:"Email and a password of length above 6 is required"})
        }
        const oldEmail = await User.findOne({email})
        if(!oldEmail){
            return res.status(401).json({error : "No account found with given email"})
        }
        const matchedAccount = await bcryptjs.compare(password,oldEmail.passwordHash)
        if(!matchedAccount){
            return res.status(401).json({error : "Invalid email or password"})
        }
        const token = jwt.sign(
            {userId : oldEmail._id.toString()},
            process.env.JWT_CODE,
            {expiresIn:'1h'}
        )
        res.json({token})
    }catch(err){
        console.log(err.message)
        res.status(500).json({error :"Login failed"})
    }
})



app.get('/auth/me',requireAuth,(req,res)=>{
    res.json({userId:req.userId})
})
mongoose.connect(process.env.MONGO_URI).then(()=>{
    console.log("MongoDB connected")
    app.listen(4000,()=>{console.log("Server is listening at port 4000")})
}).catch((err)=>{
    console.log("DB connection failed",err.message)
})



app.get('/history',requireAuth,async (req,res)=>{
    try{
        const savedChat = await conversation.find({sessionId:req.userId}).sort({createdAt:-1}).limit(12)
        savedChat.reverse()
        const messages = savedChat.map(i=>({role:i.role,content:i.content}))
        res.json({messages})
    }catch(err){
        console.log(err.message)
        res.status(500).json({err:"Could not load earlier chat history"})
    }
})