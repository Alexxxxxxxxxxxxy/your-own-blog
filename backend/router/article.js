const path = require('path')
// 导入express框架
const express = require("express");

// 导入mysql处理模块
const mysql = require("../db/index.js");

// 导入joi模块判断数据是否合法
const Joi = require("joi")

// 导入处理formdata的模块
const multer = require("multer")

// 创建router对象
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
    destination: "D:\\code\\blog_project\\backend\\uploads\\covers",
    filename: function(req,file,cb){
        cb(null, file.originalname)
    }
})
const upload = multer({
    storage: storage,
    limits: { fileSize: 4 * 1024 * 1024 }, // 限制4MB
    fileFilter: fileFilter
});

// 获取所有文章的分类
router.get("/category", (req, res)=>{
    // 从数据库中提取全部分类
    const sql = "select * from article_c where isdel=0 order by id";
    mysql.query(sql, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length===0) return res.send({status:1, msg:"未查询到分类数据！"});

        // 执行成功
        res.send({status:0, msg:"获取分类成功", data:result});
    })
})

// 新增文章的分类
router.post("/addcategory",async (req, res,next)=>{
    // 获取用户数据
    const userinfo = req.body;

    // 判断数据是否合法
    const schema = Joi.object({
        name: Joi.string().min(1).max(15).required(),
        alias: Joi.string().min(1).max(15).required(),
    }).with("name", "alias")

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 查看是否被占用了
    const sql = "select * from article_c where name=? or alias=?";
    mysql.query(sql, [userinfo.name, userinfo.alias], (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length !== 0){
            const conflictError = new Error("该分类名或别名已经被占用！");
            conflictError.statusCode = 409;
            return next(conflictError);
        }

        // 添加分类
        const updateSql = "insert into article_c (name, alias) values(?,?)";
        mysql.query(updateSql,[userinfo.name, userinfo.alias], (err,result)=>{
            // 执行失败
            if(err) return res.send({status:1, msg:err.message});
            if(result.affectedRows !== 1) return res.send({status:1, msg:"新增文章分类失败!请重新尝试"});

            // 执行成功
            res.send({status:0, msg:"新增文章分类成功!"});
        })
    })
})

// 删除文章分类
router.post("/deletecategory/:id",async (req,res,next)=>{
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema = Joi.number().integer().required();
    
    try{
        const value = await schema.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 删除分类
    const sql = "delete from article_c where id=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"删除分类失败!"});

        // 执行成功
        res.send({status:0, msg:"删除分类成功!"});
    })
})

// 获取文章分类
router.get("/getcategory/:id", async (req,res,next)=>{
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema = Joi.number().integer().required();
    
    try{
        const value = await schema.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 获取分类
    const sql = "select * from article_c where id=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length !== 1) return res.send({status:1, msg:"查询到多条分类！"});

        // 执行成功
        res.send({status:0, msg:"获取分类成功", data:result});
    })
})

// 更新文章分类
router.post("/updatecategory/:id", async (req,res,next)=>{
    // 获取用户数据
    const userinfo = req.body;
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema = Joi.number().integer().required();
    
    try{
        const value = await schema.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 判断数据是否合法
    const schema2 = Joi.object({
        name: Joi.string().min(1).max(15).required(),
        alias: Joi.string().min(1).max(15).required(),
    }).with("name", "alias")

    try{
        const value = await schema2.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 更新分类
    const updateSql = "update article_c set ? where id=?";
    mysql.query(updateSql, [req.body, id], (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"更新分类失败！"});

        // 执行成功
        res.send({status:0, msg:"更新分类成功!"});
    })
})

// 发布文章模块
router.post("/release",upload.single('cover_img') ,async (req,res,next)=>{
    // 获取用户信息
    const {title, content, pub_date, cateid, authorid} = req.body;
    const userinfo = {title, content, pub_date, cateid};
    // 判断输入是否合法
    const schema = Joi.object({
        title: Joi.string().max(255).required(),
        content: Joi.string().min(1).required(),
        pub_date: Joi.date().required(),
        cateid: Joi.number().integer().required(),
    })

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 获取图片
    const imgfile = req.file;
    if(!imgfile){
        const imgError = new Error("请上传文件！");
        imgError.statusCode = 400;
        return next(imgError);
    }

    const coverpath = path.join("./uploads/covers/", imgfile.filename)
    userinfo.cover_img = coverpath;
    userinfo.authorid = req.auth.id;

    // 发布文章到服务器
    const updateSql = "insert into articles set?";
    mysql.query(updateSql,[userinfo], (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"发布文章失败!"});

        // 执行成功
        res.send({status:0, msg:"发布文章成功!",data:result});
    })
})

// 获取文章内容
router.get("/getarticle/:id", async (req, res,next)=>{
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema = Joi.number().integer().required();
    
    try{
        const value = await schema.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 获取文章内容
    const sql = "select * from articles where id=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length !== 1) return res.send({status:1, msg:"查询文章失败！"});

        // 执行成功
        res.send({status:0, msg:"获取文章成功", data:result});
    })
})

// 删除文章
router.delete("/deletearticle/:id", async (req, res,next)=>{
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema = Joi.number().integer().required();
    
    try{
        const value = await schema.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 删除文章
    // 这里是实际删除，如果是软删除的话直接将isdel改为1，这样查询数据时不会显示，但是该文章还在数据库存在
    const updateSql = "delete from articles where id=?";
    mysql.query(updateSql,[id], (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"删除文章失败!"});

        // 执行成功
        res.send({status:0, msg:"删除文章成功!"});
    })
})

// 更新文章内容
router.post("/updatearticle/:id", upload.single('cover_img'),async (req,res,next)=>{
    // 获得唯一id
    const id = req.params.id;

    // 判断id是否合法
    const schema2 = Joi.number().integer().required();
    
    try{
        const value = await schema2.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 获取用户信息
    const {title, content, pub_date, cateid} = req.body;
    const userinfo = {title, content, pub_date, cateid};
    // 判断输入是否合法
    const schema = Joi.object({
        title: Joi.string().max(255).required(),
        content: Joi.string().min(1).required(),
        pub_date: Joi.date().required(),
        cateid: Joi.number().integer().required(),
    })

    try{
        const value = await schema.validateAsync(userinfo);
    }
    catch(err){
        return next(err);
    }

    // 获取图片
    const imgfile = req.file;
    if(!imgfile){
        const imgError = new Error("请上传文件！");
        imgError.statusCode = 400;
        return next(imgError);
    }

    const coverpath = path.join("./uploads/covers/", imgfile.filename)
    userinfo.cover_img = coverpath;
    userinfo.authorid = req.auth.id;
    userinfo.status = 0;

    // 更新文章数据
    const updateSql = "update articles set ? where id=?";
    mysql.query(updateSql,[userinfo,id], (err,result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"更新文章失败!"});

        // 执行成功
        res.send({status:0, msg:"更新文章成功!",data:result});
    })
})

// 获取个人所有文章
router.get("/getauthorarticles", async (req, res,next)=>{
    // 获得唯一id
    const id = req.auth.id;

    // 判断id是否合法
    const schema2 = Joi.number().integer().required();
    
    try{
        const value = await schema2.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 获取个人所有文章
    const sql = "select * from articles where authorid=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.length === 0) return res.send({status:1, msg:"获取文章失败！"});

        // 执行成功
        res.send({status:0, msg:"获取文章成功", data:result});
    })
})

// 改变审核状态
router.post("/changestatus/:id", async (req, res,next)=>{
    // 获取唯一id
    const id = req.params.id;

     // 判断id是否合法
    const schema2 = Joi.number().integer().required();
    
    try{
        const value = await schema2.validateAsync(id);
    }
    catch(err){
        return next(err);
    }

    // 更改状态
    const sql = "update articles set status=1 where id=?";
    mysql.query(sql, id, (err, result)=>{
        // 执行失败
        if(err) return res.send({status:1, msg:err.message});
        if(result.affectedRows !== 1) return res.send({status:1, msg:"审核失败!"});

        // 执行成功
        res.send({status:0, msg:"审核成功!", data:result});
    })
})

// 暴露模板
module.exports = router;