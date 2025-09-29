import Note from "../models/noteSchema.js";
import User from "../models/userSchema.js";

// const cloudinary = require("cloudinary").v2 ;

export const createNoteController = async (req, res) => {
    try {
        const { title, desc } = req.body;
        console.log(title, desc);
        let createdNote;

        createdNote = await Note.create({
            title,
            desc,
        });
        console.log("createdNote", createdNote);

        // Updation with user collection
        const userId = req.user.id ;
        console.log("user id: ", req.user);

        const updationForUser = await User.findByIdAndUpdate(
            userId,
            { $push: { notes: createdNote._id } },
            { new: true }
        ).populate("notes");

        console.log(`${createdNote._id} is added in USER model and updationForUser is `, updationForUser);

        res.status(200).json({
            success: true,
            createdNote: createdNote,
            updationForUser: updationForUser,
        });
    } 
    
    catch (error) {
        console.log("Error:", error);
        res.status(500).json({ success: false, error: "note is not created", error:error });
    }
};

export const getAllNotesController = async (req, res) => {
    try{

        const id = req.user.id ;
        console.log("id=>", id);

        if(!id){
            return(
                res.status(400).json(
                    {
                        success : false ,
                        message : "ID is missing" ,
                        id : id ,
                    }
                )
            )
        }

        const allPosts = await User.findById(id).populate("notes");

        return(
            res.status(200).json(
                {
                    success : true ,
                    message : "got details" ,
                    allPosts : allPosts ,
                }
            )
        )

    }

    catch(error){
        return(
            res.status(400).json(
                {
                    success : false ,
                    message : "error in getting all posts" ,
                    error : error ,
                }
            )
        )
    }
}

export const getOneNoteController = async (req, res) =>{
    try{
        const { id } = req.query;
        console.log("id ==>", req.body, id,req.query);

        if(!id){
            return(
                res.status(400).json(
                    {
                        success : false ,
                        message : "id not availabe/undefined" ,
                        id : id ,
                    }
                )
            )
        }

        const note = await Note.findById(id);

        if(!note){
            return(
                res.status(400).json(
                    {
                        success : false ,
                        message : "noteID is wrong" ,
                        id : id ,
                    }
                )
            )
        }

        console.log("note=>", note);
        
        return(
            res.status(200).json(
                {
                    success : true ,
                    message : `got note from id= ${id} `,
                    note : note ,
                }
            )
        )

    }
    catch(error){
        return(
            res.status(400).json(
                {
                    success : false ,
                    message : "error in getting note",
                    error : error ,
                }
            )
        )
    }
}

export const deleteNoteController = async(req, res) =>{
    try{
        console.log("Request body:", req.body);
        const {noteId} = req.body ;
        console.log("noteId =>", noteId);

        const deletedNote = await Note.findByIdAndDelete(noteId);
        
        console.log("deletedNote =>", deletedNote);

       

        return(
            res.status(200).json(
                {
                    success : true ,
                    message : "Note deleted successfully" ,
                    deletedNote : deletedNote ,
                }
            )
        )

    }
    catch(error){
        return(
            res.status(400).json(
                {
                    success : false ,
                    message : "error in note deletetion" ,
                    error : error ,
                }
            )
        )
    }
}

export const updateNoteController = async (req, res) =>{
    try{
        const { title, desc, id } = req.body;
        console.log(title, desc, id);

        console.log(req.files);

        const availabeId = await Note.findById(id);

        if(!availabeId){
            return(
                res.status(400).json({
                    success : false ,
                    message : "noteId not available" ,
                })
            )
        }

        let updatedNote;

        
            updatedNote = await Note.findByIdAndUpdate(
                id,
                {
                    title : title,
                    desc : desc ,
                },
                { new: true } 
            );
            console.log("updatedNote", updatedNote);

            return(
                res.status(200).json({
                    success: true,
                    updatedNote: updatedNote,
                })
            )
    }
    catch (error) {
        console.log("Error:", error);
        res.status(400).json({ success: false, error: "note is not updated" });
    }
}