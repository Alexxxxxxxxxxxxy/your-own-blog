const path = require('path');
// 导入express框架
const express = require("express");

// 导入mysql处理模块
const mysql = require("../db/index.js");

// 导入joi模块判断密码是否合法
const Joi = require("joi")

// 导入bcrypt用于加密和解密用户密码
const bcrypt = require("bcryptjs");

// 导入处理formdata的模块
const multer = require("multer")

// 创建路由对象
const router = express.Router();

// 创建multer对象
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('只支持JPEG、PNG和GIF格式的图片'), false);
  }
};
const storage = multer.diskStorage({
    destination: "D:\\code\\blog_project\\backend\\uploads\\avatars",
    filename: function(req,file,cb){
        cb(null, file.originalname)
    }
})
const upload = multer({
    storage: storage,
    limits: { fileSize: 4 * 1024 * 1024 }, // 限制4MB
    fileFilter: fileFilter
});

// 创建获得用户信息的路由
router.get("/userinfo",(req,res)=>{
    // 获取唯一id
    const id = req.auth.id;

    // 查询的到数据
    const sql = "select id, username, status from users where id=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});

        // 查询不到
        if(result.length === 0) return res.send({status:1, msg:"查询的用户不存在!"});

        res.send({status:0, msg:"获取用户信息成功!", data:result});
    })
})

// 创建更新用户信息的路由
router.post("/userinfo",(req,res)=>{
    // 获取唯一id
    const id = req.auth.id;

    // 更新数据
    const updateSql = "update users set ? where id=?"
    mysql.query(updateSql,[req.body, id], (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"修改用户信息失败!"});

        // 更新成功
        res.send({status:0, msg:"修改用户信息成功!", data:result});
    })
})

// 创建更新密码的路由
router.post("/updatepwd",async(req,res,next)=>{
    // 获取唯一id
    const id = req.auth.id;

    // 获取用户提交的信息
    const userinfo = req.body;

    // 判断密码是否合法
    const schema = Joi.object({
        old_password: Joi.string().pattern(/^[a-zA-Z0-9_-]{8,30}$/),
        new_password: Joi.string().pattern(/^[a-zA-Z0-9_-]{8,30}$/),
    }).with("old_pssword", "new_password")

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 判断旧密码是否正确
    const sql = "select * from users where id=?";
    mysql.query(sql,id,(err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length !== 1) return res.send({status:1, msg:"查询错误！"});

        // 判断旧密码是否正确
        if(!bcrypt.compareSync(userinfo.old_password, result[0].password)) return res.send({status:1, msg:"原始密码错误！"});

        // 更新新密码
        const updateSql = "update users set password=? where id=?";
        const newPass = bcrypt.hashSync(userinfo.new_password, 10);
        mysql.query(updateSql,[newPass, id],(err,result)=>{
            // 执行错误
            if(err) return res.send({status:1, msg:err.message});
            if(result.affectedRows !== 1) return res.send({status:1, msg:"修改密码失败!"});

            // 执行成功
            res.send({status:0, msg:"修改密码成功!"});
        })
    })
})

// 创建更换用户头像的路由
router.post("/update/avatar",upload.single("avatar"),(req,res)=>{
    // 获取唯一id
    const id = req.auth.id;

    // 验证文件是否存在
    if (!req.file) {
      return res.status(400).send({ status: 1, msg: "未上传头像文件" });
    }

    // 获取图片信息
    const imageFile = req.file;

    const avatarurl = path.join("/uploads/avatars", imageFile.filename)


    // 更新数据
    const updateSql = "update users set user_pic=? where id=?";
    mysql.query(updateSql, [avatarurl, id],(err,result)=>{
        // 执行错误
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"更换头像失败!"});

        // 执行成功
        res.send({status:0, msg:"更换头像成功!", data:{
            url:avatarurl
        }});
    })
    
})

// 创建获取用户头像的路由
router.get("/get/avatar", (req,res)=>{
    // 获取唯一id
    const id = req.auth.id;

    // 获取用户头像地址
    const sql = "select user_pic from users where id=?";
    mysql.query(sql, id, (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length !== 1) return res.send({status:1, msg:"查询图片地址失败！"});

        // 执行成功
        res.send({status:0, msg:"获取头像成功!", data:{
            url:result[0].user_pic
        }});
    })
})

// 暴露模块
module.exports = router;