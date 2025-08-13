// 配置router
const express = require("express")
const router = express.Router()

// 引入mysql处理模块
const mysql = require("../db/index.js")

// 导入加密模块
const bcrypt = require("bcryptjs")

// 验证填写信息的模板
const Joi = require("joi")

// 导入生成token的模块
const jwt = require("jsonwebtoken")
const secret = require("./config.js")

// 设置注册路由
router.post("/register", async (req,res,next)=>{
    // 接受用户数据
    const userinfo = req.body;

    // 验证数据是否满足条件:
    const schema = Joi.object({
        username:Joi.string().alphanum().min(4).max(10).required(),
        password: Joi.string().pattern(/^[a-zA-Z0-9_-]{8,30}$/),
        repeated_password: Joi.ref("password"),
    }).with("pssword", "repeated_password")

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 判断用户名是否已被注册
    const sql = "select * from users where username=?";
    mysql.query(sql, userinfo.username, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length >= 1){
            const conflictError = new Error("该用户名已注册");
            conflictError.statusCode = 409;
            return next(conflictError);
        }

        // 执行成功
        // 加密密码
        userinfo.password = bcrypt.hashSync(userinfo.password, 10);

        // 插入数据
        const insertSql = "insert into users set?";
        mysql.query(insertSql, {username: userinfo.username, password: userinfo.password}, (err, result)=>{
            // 执行失败
            if(err) return res.send({status:1, msg:err.message});

            // 执行成功但是影响行数不等于1
            if(result.affectedRows != 1) return res.send({status:1, msg:"注册失败，请稍后再试!"});

            // 执行成功
            res.send({status:0, msg:"注册成功",data:result});
        })
    })
})

// 设置登录路由
router.post("/login", async (req,res,next)=>{
    // 接受用户数据
    const userinfo = req.body;

    // 检查前端提交数据格式
    const schema = Joi.object({
        username:Joi.string().alphanum().min(4).max(10).required(),
        password: Joi.string().pattern(/^[a-zA-Z0-9_-]{8,30}$/),
    })

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 判断用户名是否在数据库
    const sql = "select * from users where username=?"
    mysql.query(sql,userinfo.username,(err,result)=>{
        // 执行出错
        if(err)return res.send({status:1,msg:err.message});

        // 找不到用户
        if(result.length != 1) return res.send({status:1, msg:"用户不存在"});

        // 判断加密密码和用户输入密码是否一致
        if(!bcrypt.compareSync(userinfo.password, result[0].password)) return res.send({status:1, msg:"密码错误"});

        // 生成token
        const user = {...userinfo, password:"***", id:result[0].id};
        const token = jwt.sign(user,secret.secretKey, {expiresIn:"5h"});

        // 登陆成功
        res.send({status:0, msg:"登录成功", token:"Bearer "+ token});
    })
})


// 暴露模块
module.exports = router;