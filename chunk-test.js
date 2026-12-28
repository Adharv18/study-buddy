import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
const text = `Normalization is the process of organizing a database to reduce redundancy. First normal form requires that every column holds a single value and every row is unique. Second normal form removes partial dependencies, so every non-key column depends on the whole primary key. Third normal form removes transitive dependencies, so non-key columns depend only on the key. Boyce-Codd normal form is a stricter version of third normal form. A transaction is a group of operations that must succeed or fail together. The ACID properties are atomicity, consistency, isolation and durability.`
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize:200,
    chunkOverlap:40
})
const chunks = await splitter.splitText(text)
console.log("Number of chunks",chunks)
console.log(chunks)