//for chatting
import {Conversation} from '../model/conversation.model.js'
export const sendMessage=async (req,res)=>{
    try {
        const senderId=req.id
        const receiverId=req.params.id;
        const {message}=req.body

        let conversation= await Conversationonversation.findOne({
            participants:{$all:[senderId,receiverId]}


        })
        //establish the conversation if not started yet
        if(!conversation){
            conversation=await Conversation.create({
                participants:[senderId,receiverId]
            })
        }
        const newMessage= await Message.create({
            senderId,
            receiverId,
            message
        })

        if(newMessage) conversation.messages.push(newMessage._id)
        await Promise.all([conversation.save(),newMessage.save()])

        //implement socket io for real time data transfer



        return res.status(201).json({
            success:true,
            newMessage
        })

    } catch (error) {
        console.log(first)
    }
}
export const getMessage= async(req,res)=>{
    try {
        const senderId=req.id
        const receiverId=req.params.id;

        const conversation=await Conversation.find({
            participants:{$all:[senderId,receiverId]}
        })

        if(!conversation) return res.status(200).json({
            success:true, messages:[]
        })
        return res.status(200).json({
            success:true, messages:conversation?.message                // ? use when undefined value insert then code doesn't stop
        })
    } catch (error) {
        console.log(error)
    }
}