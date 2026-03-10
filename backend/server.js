import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { GoogleGenerativeAI } from "@google/generative-ai"

dotenv.config()

const app = express()
app.use(cors())

app.get("/", (req,res)=>{
  res.send("OpsMind AI backend running")
})

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

const documents = [
{
text:"Employees must submit medical documents for extended sick leave.",
source:"HR_policy.pdf",
page:18
}
]

app.get("/chat", async(req,res)=>{

res.setHeader("Content-Type","text/event-stream")

const question = req.query.q

let context = documents.map(d=>d.text).join("\n")

if(!context){

res.write("data:I don't know based on the provided documents\n\n")
res.end()
return

}

const model = genAI.getGenerativeModel({model:"gemini-1.5-flash"})

const prompt = `
Answer ONLY using context.

Context:
${context}

Question:
${question}
`

const result = await model.generateContent(prompt)

const answer = result.response.text()

for(const word of answer.split(" ")){

res.write(`data:${word} \n\n`)
await new Promise(r=>setTimeout(r,40))

}

res.end()

})

app.listen(5000,()=>console.log("Server running"))