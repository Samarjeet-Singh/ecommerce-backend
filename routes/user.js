const express = require("express");
const router = express.Router();
const connectDB = require("./config/db");



// export async function GET() {
//   await connectDB();
//   const tasks = await Task.find().sort({ createdAt: -1 });
//   return Response.json(tasks);
// }

// const users = [
//     {id: 1, name: "Alice"},
//     {id: 2, name: "Bob"},
// ];

router.get("/", async(req, res) => {
    try{
        const todos = await Todo.find();
        res.json(todos);
    } catch(error){
        res.status(500).json({message:"Unable to fetch todos"});
    }
});

module.exports = router;    