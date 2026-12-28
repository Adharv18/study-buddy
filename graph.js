import { StateGraph,Annotation,START,END } from "@langchain/langgraph";
import { ChatOllama } from "@langchain/ollama";
import { SystemMessage,HumanMessage } from "@langchain/core/messages";
const llm = new ChatOllama({
    model : "llama3.2:3b",
    baseUrl:"http://localhost:11434"
})

const graphState = Annotation.Root({
    query: Annotation(),
    history:Annotation(),
    reply:Annotation()
})

const generateNode = async (state)=>{
    const response = await llm.invoke([
        new SystemMessage("You are Study Buddy, a friendly assistant which has a brain of a professor that explains concepts in simple words with short examples."),
        ...state.history,
        new HumanMessage
    ])
}