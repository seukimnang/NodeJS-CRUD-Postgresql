require("dotenv").config();
import express, { Request, Response } from "express";
import morgan from "morgan";
import cors from "cors";
import { connectDB, sequelize } from "./config/db";
import noteRoute from "./route/note.route";

const jwt = require('jsonwebtoken');
const app = express();

// test login with jwt
export const user = { email:'kim@gmail.com', password: '123456'};

app.post('/login',(req, res) => {
  console.log(req)
  if(!req.body.email || !req.body.password) return res.json({'message': 'Email And Password Are required'})
  if(req.body.email == user.email && req.body.password == user.password){
    const access_token = jwt.sign(user, process.env.JWT_SECRET_KEY);
    return res.json({access_token});
  }
  res.json({'messagn': 'Unauthorization'});

});
const jwtVerify = (req, res, next) => {
  const access_token = req.header(process.env.TOKEN_HEADER_KEY);
  jwt.verify(access_token, process.env.JWT_SECRET_KEY, (err, user)=>{
    if(err) return res.json({message : 'Somethings Wrong !'})
    req.user = user;
    next();
  });
}

app.get('/user', jwtVerify,(req,res) => {
  res.json({'message':'Can Access'});
})

// End block login 


app.use(express.json({ limit: "10kb" }));
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// ["http://localhost:3000"]
app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);

app.use("/api/notes", noteRoute);

app.all("*", (req: Request, res: Response) => {
  res.status(404).json({
    status: "fail",
    message: `Route: ${req.originalUrl} does not exist on this server`,
  });
});

const PORT = 8000;
app.listen(PORT, async () => {
  console.log("🚀Server started Successfully");
  await connectDB();
  sequelize.sync({ force: false }).then(()=>{
    console.log("Synced database successfully...");
  });
});
