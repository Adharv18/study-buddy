import { OllamaEmbeddings } from "@langchain/ollama";
const embeddings = new OllamaEmbeddings({
    model:'nomic-embed-text',
    baseUrl:'http://127.0.0.1:11434'
})

const vector = await embeddings.embedQuery('Third normal form removes transitive dependencies')
console.log(vector.length)
console.log(vector)