import mongoose from 'mongoose'
const chunkSchema = new mongoose.Schema({
    userId:{
        type:String,
        required:true
    },
    text:{
        type:String,
        required:true
    },
    embedding:{
        type:[Number],
        required:true
    }
},{
    timestamps:true
})

export const chunkModel = mongoose.model('Chunk',chunkSchema)