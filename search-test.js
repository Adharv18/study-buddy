import 'dotenv/config'
import mongoose from 'mongoose'
import { OllamaEmbeddings } from '@langchain/ollama'
import { chunkModel } from './chunk.model.js'

const embeddings = new OllamaEmbeddings({
    model:'nomic-embed-text',
    baseUrl:'http://127.0.0.1:11434'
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

await mongoose.connect(process.env.MONGO_URI)

const question = 'What does third normal form remove?'
const questionVector = await embeddings.embedQuery(question)
const chunks = await chunkModel.find({userId:'test-user'})

const scored = chunks.map(c=>({
    text : c.text,
    score: cosineSimilarity(questionVector,c.embedding)
}))

scored.sort((x,y)=>y.score-x.score)

console.log("Question : ",question)
console.log(scored.slice(0,3))

await mongoose.disconnect()