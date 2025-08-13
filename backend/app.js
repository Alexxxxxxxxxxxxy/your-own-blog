// 导入 express 框架
const express = require("express");

// 导入cors解决跨域问题
const cors = require("cors");

// 引入api router配置文件
const api_router = require("../backend/router/user.js")

// 引入用户信息router配置文件
const user_router = require("../backend/router/userinfo.js")

// 导入文章router配置文件
const article_router = require("../backend/router/article.js")

// 配置joi
const Joi = require("joi")

// 导入解析token的模块
const {expressjwt:expressJWT} = require("express-jwt")
const config = require("../backend/router/config.js")

// 创建express实例
const app = express();
// 将cors注册为全局中间件
app.use(cors());
// 托管静态资源
app.use("/uploads",express.static("./uploads"))

// 接受json和xxx-form-Data格式的数据
app.use(express.json());
app.use(express.urlencoded({ extended: false }))


// 设置解析token的中间件
app.use(expressJWT({
    secret:config.secretKey,
    algorithms: ["HS256"],
}).unless({path:[/^\/api\//]})
)

// 使用路由
app.use("/api", api_router);
app.use("/my", user_router);
app.use("/my/article",article_router)


// 设置全局的错误中间件
app.use((err, req, res, next)=>{
    // 处理验证错误
    if (err instanceof Joi.ValidationError){
        return res.status(400).json({
            status:1,
            message:"参数校对失败!",
            details:err.details.map(e=>({
                field:e.path.join('.'),
                message: e.message.replace(/"/g,"")
            }))
        })
    }

    // 处理身份认证错误
    else if (err.name === "UnauthorizedError"){
        return res.status(401).json({
            status:1,
            message:err.message || "身份认证失败!请登录后再尝试访问！"
        })
    }


    // 处理数据库错误或者服务器错误
    res.status(500).json({
        status:1,
        message:err.message || "服务器内部发生错误!"
    })
})


// 设置端口号，开启服务器
app.listen(3007,() =>{
    console.log("api server running on port http://127.0.0.1:3007")
})