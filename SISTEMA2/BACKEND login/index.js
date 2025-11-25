const express = require('express')
const cors = require('cors')
const mysql = require('mysql2/promise')
const app = express()
app.use(cors())
app.use(express.json())
const crypto = require('crypto')
const conexao = require ('./bd.js')
const porta = 3000

app.listen(porta, () => (
    console.log(`servidor rodando em http://localhost:${porta}`)
))

app.post("/login", async (req,res)=>{
    try {
        
        const{email} = req.body
        let {senha} = req.body

        senha = senha.trim()
        senha = senha.replace("⠀","")

        if (email == "") {
            return res.json({"resposta":"Preencha o campo email"})
        } else if (senha == "") {
            return res.json({"resposta":"Preencha o campo senha"})
        }

        const hash = crypto.createHash("sha256").update(senha).digest("hex")

        // BUSCA NA TABELA CADASTRO
        const sql = `SELECT * FROM cadastro WHERE email = ? AND senha = ?`
    
        const [resultado] = await conexao.execute(sql,[email, hash])
        
        if(resultado.length == 1){
            // SALVA NA TABELA LOGIN (AGORA FUNCIONANDO)
            const loginSql = `INSERT INTO login (email, senha) VALUES (?, ?)`
            await conexao.execute(loginSql, [email, hash])
            
            // ✅ RETORNA O ID DO USUÁRIO PARA O FRONTEND
            res.json({
                "resposta": "Login realizado com sucesso!",
                "usuario_id": resultado[0].id,
                "nome": resultado[0].nome
            })
        } else {
            res.json({"resposta":"Email ou senha inválidos"})
        }

    } catch (error) {
        console.log(error)
        res.json({"resposta":"Erro no servidor"})
    }
})