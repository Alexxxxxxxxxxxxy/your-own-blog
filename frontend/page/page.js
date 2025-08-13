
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
// 页面跳转
const to_release = document.querySelector(".to-release");
to_release.addEventListener('click',function(){
  location.href = "../release/release.html";
})

// 退出登录
const logout = document.querySelector(".logout");
logout.addEventListener('click', function() {
  localStorage.removeItem('token');
  window.location.href = '../login/login.html';
});

// 页面渲染函数
function renderarticle(){
  // 获取所有文章分类
  axios({
    url:"http://127.0.0.1:3007/my/article/category",
    method:"get",
    headers:{
      "Authorization":localStorage.getItem("token")
    }
  }).then(result=>{
    const catelist = result.data.data;
    const htmlstring = "<option selected>推荐</option>"+catelist.map(c => {
      return `<option value="${c.id}">${c.name}</option>`
    }).join("");

    document.querySelector("#channel-select").innerHTML = htmlstring;
  }).catch(err=>{
    console.log(err)
  })

  const tbody = document.querySelector(".article-list");
 // 获取所有文章
  axios({
    url:"http://127.0.0.1:3007/my/article/getauthorarticles",
    method:"get",
    headers:{
      "Authorization":localStorage.getItem("token")
    }
  }).then(result=>{
    // 获取成功
    if(result.data.status === 0){
      const articlelist = result.data.data;
      const htmlstring = articlelist.map(c => {
        const status = c.status===0? "待审核" : "审核通过";
        const condition = c.status===0? "notpass":"pass";
        return`
        <tr class="a${c.id}">
          <td class="img">
              <img src="http://localhost:3007/${c.cover_img}" alt="文章封面">
          </td>
          <td>${c.title}</td>
          <td>
              <div class="status ${condition}">${status}</div>
          </td>
          <td>${new Date(c.pub_date).toLocaleDateString()}</td>
          <td>0</td>
          <td>0</td>
          <td>0</td>
          <td class="act">
              <li class="edit"></li>
              <li class="delete"></li>
          </td>
        </tr>
        `
      })
      tbody.innerHTML = htmlstring;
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
    if(result.data.status === 0){

      if(result.data.data.url){
        document.querySelector("#avator").src = `http://127.0.0.1:3007${result.data.data.url}`
      }
    }
  }).catch(err=>{
    console.log(err)
  })
}


// 渲染页面
renderarticle()

// 获取提示框
const toastLiveExample = document.querySelector('.toast');
const toastContent = document.querySelector('.toast-body');
const toastcontrol = new bootstrap.Toast(toastLiveExample); 

// 编辑和删除操作
const tbody = document.querySelector(".article-list");
article_id = null;
tbody.addEventListener('click',function(e){
    // 判断是否是编辑操作
    if(e.target.className === "edit"){
      const edition = document.querySelector(".edition");
      edition.style.opacity = 1;
      edition.style.zIndex = 2;
      // 获取文章id
      article_id = e.target.parentNode.parentNode.className.split("a")[1];

      // 请求文章信息
      axios({
        url:"http://127.0.0.1:3007/my/article/getarticle/" + article_id,
        method:"get",
        headers:{
          "Authorization":localStorage.getItem("token")
        }
      }).then(result=>{
        // 获取文章成功
          if(result.data.status === 0){
            // 获取文章分类
            axios({
              url:"http://127.0.0.1:3007/my/article/category",
              method:"get",
              headers:{
                "Authorization":localStorage.getItem("token")
              }
            }).then(result=>{
              // 分类列表
              const catelist = result.data.data;
              const htmlstring = "<option selected>推荐</option>"+catelist.map(c => {
                return `<option value="${c.id}">${c.name}</option>`
              }).join("");

              document.querySelector("#edit-select").innerHTML = htmlstring;

              const optionlist = Array.from(document.querySelector(`#edit-select`).options);

              // 填写文章分类
              optionlist.find(o=>{
                return o.value === ""+cateid
              }).selected = true;
            }).catch(err=>{
              alert(err.response.data.message || err.msg || "获取分类失败!");
            })
            // 获取文章内容
            const {title, content, pub_date, cateid, authorid, cover_img, id} = result.data.data[0];
            // 加载图片 
            console.log(`http://localhost:3007${cover_img}`)
            document.querySelector(".edit-img-select img").src = `http://localhost:3007/${cover_img}`;
            
            document.querySelector("#edit-title").value= title;
            editor.setHtml(content)
          }
      }).catch(err=>{
        console.log(err)
      })
    }

    // 判断是否是删除操作
    else if(e.target.className === "delete"){
      // 获取文章id
      article_id = e.target.parentNode.parentNode.className.split("a")[1];
      if(confirm("您确定删除该文章吗？")){
        // 删除文章
        // 这里是实际删除，软删除可以设置isdel
        axios({
          url:"http://127.0.0.1:3007/my/article/deletearticle/"+article_id,
          method:"delete",
          headers:{
            "Authorization":localStorage.getItem("token")
          }
        }).then(result=>{
          tbody.removeChild(e.target.parentNode.parentNode);
          toastContent.innerText = result.data.msg;
          if(toastLiveExample.classList.contains("text-bg-danger")){
          toastLiveExample.classList.replace("text-bg-danger", "text-bg-success")
          }
          else{
              toastLiveExample.classList.add("text-bg-success")
          }
          toastcontrol.show();
        }).catch(err=>{
          toastContent.innerText = err.response.data.message || err.msg;
          if(toastLiveExample.classList.contains("text-bg-success")){
              toastLiveExample.classList.replace("text-bg-success", "text-bg-danger")
          }
          else{
              toastLiveExample.classList.add("text-bg-danger")
          }
          toastcontrol.show();
        })
      }
    }
})

document.querySelector("#edit-formFile").addEventListener('change', function(e){
  // 更换封面
  const file = e.target.files[0];
  const name = file.name
  document.querySelector(".edit-img-select img").src = URL.createObjectURL(file);
})

document.querySelector(".edit-btn").addEventListener('click',function(e){
  // 获填写内容
  const formdata = new FormData();
  formdata.append("title", document.querySelector("#edit-title").value);
  formdata.append("content", editor.getHtml());
  formdata.append("cateid", document.querySelector("#edit-select").value);
  formdata.append("pub_date",new Date().toISOString());
  formdata.append("cover_img",document.querySelector("#edit-formFile").files[0]);

  // 更新文章
  axios({
    url:"http://127.0.0.1:3007/my/article/updatearticle/"+article_id,
    method:"post",
    headers:{
      "Authorization":localStorage.getItem("token")
    },
    data:formdata,
  }).then(result=>{
    // 更新文章成功
    if(result.data.status === 0){
      renderarticle()
      toastContent.innerHTML = result.data.msg;

      // 弹出提示框
      toastContent.innerText = result.data.msg;
      if(toastLiveExample.classList.contains("text-bg-danger")){
          toastLiveExample.classList.replace("text-bg-danger", "text-bg-success")
      }
      else{
          toastLiveExample.classList.add("text-bg-success")
      }
      toastcontrol.show();
      setTimeout(()=>{
        document.querySelector(".edition").style.opacity = 0;
        document.querySelector(".edition").style.zIndex = -1;
      },1000)
      setTimeout(() => {
        // 改变审核状态
        axios({
          url:"http://127.0.0.1:3007/my/article/changestatus/"+article_id,
          method:"post",
          headers:{
            "Authorization":localStorage.getItem("token")
          }
        }).then(result=>{
          renderarticle()
        }).catch(err=>{
          console.log(err)
        })
      }, 30000);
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


// 账户管理页面跳转
document.querySelector(".management").addEventListener('click', function(e){
  location.href = "../client/client.html";
})