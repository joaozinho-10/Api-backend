// No terminal:
// npm init -y
// npm i express
// node index.js

const express = require("express");
const app = express();
const port = 3000;
const fs = require("fs");

app.use(express.json());

// Lê o último ID quando a API inicia
let ultimoId = JSON.parse(
    fs.readFileSync("controleId.json", "utf8")
).ultimoId;

// Função para salvar o último ID
function salvarUltimoId() {
    fs.writeFileSync(
        "controleId.json",
        JSON.stringify({ ultimoId }, null, 2),
        "utf8"
    );
}

// POST - Cadastrar uma nova aula
app.post("/horarios", (req, res) => {

    const { componenteCurricular, professor, diaSemana, ordemAula } = req.body;

    if (!componenteCurricular || !professor || !diaSemana || !ordemAula) {
        return res.status(400).json({
            erro: "Preencha todos os campos."
        });
    }

    try {

        const bd = JSON.parse(fs.readFileSync("bd.json", "utf8"));

        ultimoId++;
        salvarUltimoId();

        const aula = {
            id: ultimoId,
            componenteCurricular,
            professor,
            diaSemana,
            ordemAula
        };

        bd.push(aula);

        fs.writeFileSync(
            "bd.json",
            JSON.stringify(bd, null, 2),
            "utf8"
        );

        res.status(201).json({
            resposta: "Aula cadastrada!",
            aula
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

// GET - Consultar horário organizado
app.get("/horarios", (req, res) => {

    try {

        const bd = JSON.parse(fs.readFileSync("bd.json", "utf8"));

        const ordemDias = {
            "Segunda": 1,
            "Terça": 2,
            "Quarta": 3,
            "Quinta": 4,
            "Sexta": 5
        };

        bd.sort((a, b) => {

            if (ordemDias[a.diaSemana] === ordemDias[b.diaSemana]) {
                return a.ordemAula - b.ordemAula;
            }

            return ordemDias[a.diaSemana] - ordemDias[b.diaSemana];
        });

        res.status(200).json({
            resposta: bd
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

// DELETE - Excluir aula pelo ID
app.delete("/horarios/:id", (req, res) => {

    const id = Number(req.params.id);

    try {

        const bd = JSON.parse(fs.readFileSync("bd.json", "utf8"));

        const indiceAula = bd.findIndex(aula => aula.id === id);

        if (indiceAula === -1) {
            return res.status(404).json({
                erro: "Aula não encontrada."
            });
        }

        bd.splice(indiceAula, 1);

        fs.writeFileSync(
            "bd.json",
            JSON.stringify(bd, null, 2),
            "utf8"
        );

        res.status(200).json({
            resposta: "Aula excluída com sucesso!"
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.listen(port, () => {
    console.log("API rodando na porta " + port);
});