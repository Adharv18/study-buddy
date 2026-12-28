import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
    sessionId:{
        type : String,
        required : true
    },
    role:{
        type:String,
        enum:['Human','AI'],
        required:true
    },
    content:{
        type:String,
        required:true
    }
},{
    timestamps:true,
    versionKey:false
})

export const conversation = mongoose.model('OldChat',conversationSchema)