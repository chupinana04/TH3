const express = require("express");
const User = require("../db/userModel");
const router = express.Router();

router.post("/", async (request, response) => {
  
});

router.get("/list", async (request, response) => {
    try {
        const users = await User.find({}, "_id first_name last_name");
        response.status(200).json(users);
    } catch (error) {
        response.status(500).json({ error: "Internal Server Error" });
    }

});

router.get("/:id", async (request, response) => {
    const userID = request.params.id;
    // console.log("Fetching user with ID:", userID);
    try {
        const user = await User.findById(userID, "_id, first_name, last_name,location, description, occupation");
        console.log("Found user:", user);
        if (user){
            response.status(200).json(user);
        }else{
            response.status(404).json({ error: "User Not Found" });
        }
    } catch (error) {
        response.status(400).json({ error: "Bad Request" });
    }
})
module.exports = router;