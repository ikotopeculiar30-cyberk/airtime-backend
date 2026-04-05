const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

let users = [];

/* HOME */
app.get("/", (req,res)=>{
  res.send("Server running ✅");
});

/* PAYSTACK WEBHOOK */
app.post("/paystack-webhook",(req,res)=>{

const event = req.body;

if(event.event==="charge.success"){

let email = event.data.customer.email;

let phone = event.data.metadata.custom_fields[0].value;
let network = event.data.metadata.custom_fields[1].value;

let user = users.find(u=>u.email===email);

if(!user){
user = {email,phone,network,entries:0};
users.push(user);
}

user.entries++;

console.log("Entry added:", user);

/* JACKPOT CHECK */
let total = users.reduce((a,b)=>a+b.entries,0)*50;

if(total>=20000){

let pool=[];
users.forEach(u=>{
for(let i=0;i<u.entries;i++) pool.push(u);
});

let winners=[];

while(winners.length<5){
let w = pool[Math.floor(Math.random()*pool.length)];
if(!winners.includes(w)) winners.push(w);
}

console.log("🎉 WINNERS:", winners);

}

}

res.sendStatus(200);
});

/* START SERVER */
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log("Running on "+PORT));