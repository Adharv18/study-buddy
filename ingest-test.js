import 'dotenv/config'
import mongoose from 'mongoose'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { OllamaEmbeddings } from '@langchain/ollama'
import {chunkModel} from './chunk.model.js'

const text = `Normalization is the process of organizing a database to reduce redundancy. First normal form requires that every column holds a single value and every row is unique. Second normal form removes partial dependencies, so every non-key column depends on the whole primary key. Third normal form removes transitive dependencies, so non-key columns depend only on the key. A transaction is a group of operations that must succeed or fail together. The ACID properties are atomicity, consistency, isolation and durability.`
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize:200,
    chunkOverlap:40
})
const embeddings = new OllamaEmbeddings({
    model:'nomic-embed-text',
    baseUrl:'http://127.0.0.1:11434'
})
await mongoose.connect(process.env.MONGO_URI)
const chunks = await splitter.splitText(text)
const vectors = await embeddings.embedDocuments(chunks)
for(let i =0;i<chunks.length;i++){
    await chunkModel.create({
        userId:'test-user',
        text:chunks[i],
        embedding:vectors[i]
    })
}
console.log('Saved ',chunks.length,' chunks')
await mongoose.disconnect()