const express = require("express");
const Photo = require("../db/photoModel");
const router = express.Router();
const mongoose = require("mongoose");
const User = require("../db/userModel");
router.get("/list", async (request, response) => {
  try {
    const photos = await Photo.find({}, "_id user_id comment file_name date_time");
    response.status(200).json(photos);
  } catch (error) {
    response.status(500).json({ error: "Internal Server Error" });      
  }
});


router.get("/photosOfUser/:id", async (req, res) => {
  const userId = req.params.id;

  // 1. Kiểm tra id có phải ObjectId hợp lệ không
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  try {
    // 2. Kiểm tra user có tồn tại không
    const user = await User.findById(userId).select("_id");
    if (!user) {
      return res.status(400).json({ error: "No user with given id" });
    }

    // 3. Lấy tất cả ảnh của user đó
    const photos = await Photo.find({ user_id: userId })
      .select("_id user_id comments file_name date_time")
      .lean(); // convert sang plain object cho dễ chỉnh sửa

    if (photos.length === 0) {
      // tuỳ yêu cầu, có thể trả [] hoặc 404
      return res.status(200).json([]);
    }

    // 4. Lấy tất cả user_id trong comments để query 1 lần
    const commentUserIds = [];
    photos.forEach((photo) => {
      photo.comments.forEach((c) => {
        if (c.user_id) commentUserIds.push(c.user_id.toString());
      });
    });

    const uniqueIds = [...new Set(commentUserIds)];

    const commentUsers = await User.find({ _id: { $in: uniqueIds } })
      .select("_id first_name last_name")
      .lean();

    const userMap = {};
    commentUsers.forEach((u) => {
      userMap[u._id.toString()] = u;
    });

    // 5. Build đúng format: thay user_id trong comment bằng object user
    const result = photos.map((photo) => ({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: photo.comments.map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user: userMap[c.user_id.toString()] || null,
      })),
    }));

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    
    return res.status(500).json({ error: "Internal Server Error" });
  }
});


module.exports = router;
