// 导入mysql模块
const mysql = require("mysql");

//创建连接
const db = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "520510you",
    database: "lr_users"
})

// 暴露模块
module.exports = db;