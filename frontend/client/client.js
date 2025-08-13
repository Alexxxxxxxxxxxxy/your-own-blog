
const toast = document.querySelector(".toast")
const toastBody = toast.querySelector(".toast-body")
const toastcontrol = new bootstrap.Toast(toast)
function getInfo(){
    // 获取用户头像
    axios({
        url:"http://127.0.0.1:3007/my/get/avatar",
        method:"get",
        headers:{
        "Authorization":localStorage.getItem("token")
        }
    }).then(result=>{
        console.log(result)
        if(result.data.status === 0){

            if(result.data.data.url){
                document.querySelector("img").src = `http://127.0.0.1:3007${result.data.data.url}`
            }
            else{
                document.querySelector("img").src = `http://127.0.0.1:3007/uploads/avatars/default.png`
            }
        }
    }).catch(err=>{
        console.log(err)
    })

    // 获取用户信息
    axios({
        url:"http://127.0.0.1:3007/my/userinfo",
        method:"get",
        headers:{
        "Authorization":localStorage.getItem("token")
        }
    }).then(result=>{
        document.querySelector(".nickname").value = result.data.data[0].username;
    }).catch(err=>{
        console.log(err)
    })
}
getInfo()

// // 头像修改
document.querySelector(".c-img").addEventListener("change",(e)=>{
    const file = e.target.files[0]
    const formdata = new FormData()
    formdata.append("avatar",file)
    axios({
        url:"http://127.0.0.1:3007/my/update/avatar",
        method:"post",
        data:formdata,
        headers:{
            "Authorization":localStorage.getItem("token")
        },
        data:formdata
    }).then(result=>{
        console.log(`http://127.0.0.1:3007/${result.data.data.url}`)
        document.querySelector("img").src = `http://127.0.0.1:3007${result.data.data.url}`
    }).catch(error=>alert(error.response.data.message))
})

// 提交修改
document.querySelector(".save").addEventListener("click",e=>{
    e.preventDefault()
    axios({
        url:"http://127.0.0.1:3007/my/userinfo",
        method:"post",
        data:{
            username: document.querySelector(".nickname").value
        },
        headers:{
        "Authorization":localStorage.getItem("token")
        }
    }).then((result)=>{
        getInfo()
        toastBody.innerHTML =  "保存成功"
        toastcontrol.show()
    }).catch(err=>alert(err.response.data.message))
})