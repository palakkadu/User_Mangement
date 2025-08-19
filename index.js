const express =require('express')
const app = express()
const PORT="3000"
const HOST="127.0.0.1"
const fs=require("fs")
// ***********************************
const  mongoose=require("mongoose")
const conn=require("./config/db")
conn()
// ***********************************
const multer =require("multer")
const storage= multer.diskStorage({
    destination:"public/uploads/",
    filename:(req,file,cb)=>{
        cb(null,Date.now()+"_"+file.originalname)
    }
}) 
const upload=multer({storage:storage})


// ***********************************
const users=require('./modals/users')
const bcrypt= require('bcrypt')
// middleware 
app.use(express.static('public/'))
app.use(express.urlencoded({extended:true}))
app.use(express.json())
// ********************************

app.get('/',(req,res)=>{
    // res.send("home")
    res.render('login.ejs')
})

app.post('/login',async (req,res)=>{
    try {
        const user= await users.findOne({userEmail:req.body.userEmail})
        const vaildPassword= await bcrypt.compare(req.body.userPassword,user.userPassword)

        if(user){
            if(vaildPassword){

                // res.send("<h1>User credential Vaild</h1>")
                res.redirect('/dashboard');
            }else{
                res.send(`
                    <script>
                    alert('Password Incorrect')
                    window.location.href='/'
                    </script>
                    `)
            }
        }
        else{
            res.send("user invaild")
        }
        
    } catch (error) {
        console.log("faild to fetch data")
        console.log(error)
        
    }
})

app.get('/signup',(req,res)=>{
    // res.send("home")
    res.render('signup.ejs')
})

app.post('/signup',upload.single("userProfile"),async(req,res)=>{
  
    try {
                  
        req.body.userPassword = await bcrypt.hash(req.body.userPassword,10)
        const reqData={
        "userName": req.body.userName,
  "userEmail": req.body.userEmail,
  "userPhone": req.body.userPhone,
  "userPassword":  req.body.userPassword,
  "userAge": req.body.userAge,
  "userProfile":req.file ? req.file.filename : "" 


    }
        const userData= new users(reqData)
        await userData.save()
        console.log("User Data Insered")
        res.send(`
            <script>
            alert('Proflie created ')
            window.location.href='/'
            </script>
            `)

        
    } catch (error) {
        console.log("User data not inseted")
        console.log(error)
        
    }
})

app.get('/dashboard',async (req,res)=>{
    try {
        const userData= await users.find()
        // console.log(userData)
        res.render('dashborad.ejs',{userData})
    } catch (error) {
        console.log("Faild to fetch data")
        console.log(error)
    }
})
app.get('/update/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const result = await users.findById(id);
    console.log(result.userPassword);

    // Ensure we pass the data object correctly
    res.render('updatepage.ejs', { data: result });
  } catch (err) {
    console.log("Error fetching user:", err);
    res.status(500).send("Error fetching user details");
  }
});
app.post('/updateform/:id', upload.single("userProfile"), async (req, res) => {
  const id = req.params.id;
  
//   req.body.userPassword = await bcrypt.hash(req.body.userPassword,10)

  try {
    const userData = {
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      userPhone: req.body.userPhone,
      userAge: req.body.userAge,
    

    };
      const existingUser = await users.findById(id);
    if (req.body.userPassword && req.body.userPassword.trim() !== "") {
      userData.userPassword = await bcrypt.hash(req.body.userPassword, 10);
    } else {
      // keep old password
      userData.userPassword = existingUser.userPassword;
    }


    // If new image is uploaded
    if (req.file) {
      userData.userProfile = req.file.filename;

      const data = await users.findById(id);
      const path = "public/uploads/" + data.userProfile;

      fs.unlink(path, (err) => {
        if (err) {
          console.log("Old image delete error:", err);
        }
      });
    }

    await users.findByIdAndUpdate(id, userData);
    res.redirect('/dashboard');
  } catch (error) {
    console.log("Update error:", error);
    res.redirect('/dashboard');
  }
});
app.get('/deletedata/:id',async(req,res)=>{
    try{
        
        const id=req.params.id
        const data=await users.findById(id)
        
        const path="public/uploads/"+data.userProfile;
        fs.unlink(path,(err)=>{
            if(err){
                console.log(err)
            }
        })
        console.log(id)
        await users.findByIdAndDelete(id)
        
        res.redirect('/dashboard')
    }catch(err){
        console.log("Error " +err    )
    }
    
    
})
app.get('/logout',(req,res)=>{
    res.redirect('/')
})

app.listen(PORT,()=>{
    console.log(`Server RUnning http://${HOST}:${PORT}`)
})