
// 获取姓名和密码的dom元素
const username = document.querySelector('#inputname');
const psword = document.querySelector('#inputPassword6');

// 获取表单元素
const form = document.querySelector('form');

// 获取提示框
const toastLiveExample = document.querySelector('.toast');
const toastContent = document.querySelector('.toast-body');
const toastcontrol = new bootstrap.Toast(toastLiveExample); 

// 获取注册按钮
const register = document.querySelector('.register');

form.reset();
// 登录逻辑
form.addEventListener('submit', e => {
    // 阻止默认跳转行为
    e.preventDefault();

    const namereg = /[a-zA-Z1-9_-]{4,10}/;
    const passwordreg = /.{8,20}/;

    // 检车用户名和密码是否合法
    if (!namereg.test(username.value)) {
        toastContent.innerText = "请输入正确的用户名";
        if(toastLiveExample.classList.contains("text-bg-success")){
            toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
        }
        else{
            toastLiveExample.classList.add("text-bg-danger")
        }
        toastcontrol.show();
        return "";
    }
    else if (!passwordreg.test(psword.value)) {
        toastContent.innerText = "请输入正确的密码";
        if(toastLiveExample.classList.contains("text-bg-success")){
            toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
        }
        else{
            toastLiveExample.classList.add("text-bg-danger")
        }
        toastcontrol.show();
        return "";
    }

    // 数据合法发送请求
    axios({
        url:"http://127.0.0.1:3007/api/login",
        method:"post",
        data:{
            username:username.value,
            password:psword.value,
        },
    }).then(result=>{
        if(result.data.status === 0){
            form.reset();
            // 保存token
            localStorage.setItem('token', result.data.token);

            // 弹出提示框
            toastContent.innerText = result.data.msg;
            if(toastLiveExample.classList.contains("text-bg-danger")){
                toastLiveExample.classList.replace("text-bg-danger", "text-bg-success")
            }
            else{
                toastLiveExample.classList.add("text-bg-success")
            }
            toastcontrol.show();

            // 页面跳转
            setTimeout(() => {
                location.href = "../page/page.html";
            }, 1000);
        }
        else{
            // 弹出提示框
            toastContent.innerText = result.data.msg;
            if(toastLiveExample.classList.contains("text-bg-success")){
            toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
        }
        else{
            toastLiveExample.classList.add("text-bg-danger")
        }
        toastcontrol.show();
        }
    }).catch(err=>{
        toastContent.innerText = err.response.data.message;
        if(toastLiveExample.classList.contains("text-bg-success")){
            toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
        }
        else{
            toastLiveExample.classList.add("text-bg-danger")
        }
        toastcontrol.show();
    })
})

// 注册跳转
register.addEventListener('click', e => {
    location.href="../register/register.html"
})