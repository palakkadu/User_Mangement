const mongoose= require("mongoose")

const connection=(async ()=>{
    try {
        await mongoose.connect('mongodb://localhost:27017/Management')
        console.log("DB COnnection Succesfull :"+mongoose.connection.readyState)

    } catch (error) {
        console.log(error)
        console.log("DB COnnection faild :"+mongoose.connection.readyState)
    }
})

module.exports=connection;