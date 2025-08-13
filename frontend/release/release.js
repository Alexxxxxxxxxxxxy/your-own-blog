// 文本编辑器
const { createEditor, createToolbar } = window.wangEditor

const editorConfig = {
  placeholder: '请输入内容',
  onChange(editor) {
    const html = editor.getHtml()
    console.log('editor content', html)
    // 也可以同步到 <textarea>
  },
}

const editor = createEditor({
  selector: '#editor-container',
  html: '<p><br></p>',
  config: editorConfig,
  mode: 'default', // or 'simple'
})

const toolbarConfig = {}

const toolbar = createToolbar({
  editor,
  selector: '#toolbar-container',
  config: toolbarConfig,
  mode: 'default', // or 'simple'
})

// 渲染页面
function renderpage(){
  // 获取文章分类
  axios({
    url:"http://127.0.0.1:3007/my/article/category",
    method:"get",
    headers:{
      "Authorization":localStorage.getItem("token")
    },
  }).then(result=>{
    // 分类列表
    const catelist = result.data.data;
    const htmlstring = "<option selected>推荐</option>"+catelist.map(c => {
      return `<option value="${c.id}">${c.name}</option>`
    }).join("");

    document.querySelector("#channel-select").innerHTML = htmlstring;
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
    document.querySelector(".client").innerHTML = result.data.data[0].username;
    document.querySelector(".client-name").innerHTML = result.data.data[0].username;
  }).catch(err=>{
    console.log(err)
  })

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
        document.querySelector("#avator").src = `http://127.0.0.1:3007${result.data.data.url}`
      }
    }
  }).catch(err=>{
    console.log(err)
  })
}
renderpage()
// 获取提示框
const toastLiveExample = document.querySelector('.toast');
const toastContent = document.querySelector('.toast-body');
const toastcontrol = new bootstrap.Toast(toastLiveExample); 

// 页面跳转
const to_blog = document.querySelector(".to-blog");
to_blog.addEventListener('click',function(){
  location.href = "../page/page.html"
})

document.querySelector("#formFile").addEventListener('change', function(e){
  // 更换封面
  const file = e.target.files[0];
  const name = file.name
  document.querySelector(".img-select img").src = URL.createObjectURL(file);
})

  // 发布文章的设置
const form = document.querySelector("form");
form.addEventListener('submit', (e) => {
  e.preventDefault()

  const file = document.querySelector("#formFile").files[0]
  // 获取提交的内容数据
  const formdata = new FormData();
  formdata.append("title",document.querySelector("#title").value)
  formdata.append("pub_date",new Date().toISOString())
  formdata.append("content",editor.getHtml())
  formdata.append("cover_img",file)
  formdata.append("cateid",document.querySelector("#channel-select").value)
  

  axios({
    url:"http://localhost:3007/my/article/release",
    method:"post",
    headers:{
      "Authorization":localStorage.getItem("token")
    },
    data:formdata,
  }).then(result=>{
    toastContent.innerText = result.data.msg;
    if(toastLiveExample.classList.contains("text-bg-danger")){
        toastLiveExample.classList.replace("text-bg-danger", "text-bg-success")
    }
    else{
        toastLiveExample.classList.add("text-bg-success")
    }
    toastcontrol.show();
    setTimeout(()=>{
      location.href = "../page/page.html"
    },2000)
  }).catch(err=>{
    toastContent.innerText = err.response.data.message || err.msg || "提交数据失败!";
    if(toastLiveExample.classList.contains("text-bg-success")){
        toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
    }
    else{
        toastLiveExample.classList.add("text-bg-danger")
    }
    toastcontrol.show();
  })
})

// 账户管理页面跳转
document.querySelector(".management").addEventListener('click', function(e){
  location.href = "../client/client.html";
})