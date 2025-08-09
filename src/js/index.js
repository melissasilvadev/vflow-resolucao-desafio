let anexos = [];

const cepInput = document.getElementById("cep");

const btnAddProduto = document.getElementById("add-produto");
const painelProdutos = document.getElementById("painel-produtos");
const modeloProduto = document.getElementById("modelo-produto");

const btnIncluirAnexo = document.getElementById("incluir-anexo");
const arquivoInput = document.getElementById("arquivo-anexado");
const painelAnexos = document.getElementById("painel-anexos");
const modeloAnexo = document.getElementById("modelo-anexo");


document.addEventListener("DOMContentLoaded", () => {
    adicionarProduto();
})

cepInput.addEventListener("blur", () => {
    const cepValor = cepInput.value.replace(/\D/g, "");
    if (cepValor.length == 8) {
        getAddress(cepValor);
    } else {
        showErrorMessage("Preencha o campo com 8 dígitos")
    }
})

btnAddProduto.addEventListener("click", adicionarProduto);

arquivoInput.addEventListener("change", (e) => {
    const arquivo = e.target.files[0];
    if (arquivo) {
        blobToBase64(arquivo, function (base64) {
            anexos.push({ nome: arquivo.name, blob: arquivo, blobBase64: base64 });
            salvarAnexo();
            adicionarItens();
        })
    }
})

document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    if (form.checkValidity() && anexos.length > 0) {
        const botaoEnvio = form.querySelector('button[type^="submit"]');
        botaoEnvio.setAttribute("data-target", `#meuModal`);
        botaoEnvio.click();
        salvarDador();
    } else {
        if (anexos.length === 0) {
            alert('Adicione pelo menos 1 anexo!');
        }
        form.reportValidity();
    }
})

function getAddress(cepValor) {
    fetch(`https://viacep.com.br/ws/${cepValor}/json/`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.erro) {
                showErrorMessage("CEP Inexistente");
                return;
            }
            fillAddress(data);
        })
        .catch(() => {
            showErrorMessage("Erro no servidor, por favor tente novamente mais tarde");
        })
}

function fillAddress(data) {
    document.getElementById("endereco").value = data.logradouro;
    document.getElementById("bairro").value = data.bairro;
    document.getElementById("municipio").value = data.localidade;
    document.getElementById("estado").value = data.estado;
}

function showErrorMessage(message) {
    alert(message);
}

function adicionarProduto() {
    const novoProduto = modeloProduto.content.cloneNode(true);
    painelProdutos.appendChild(novoProduto);
    atualizarInfoProduto();
}

function atualizarInfoProduto() {
    let produtos = document.querySelectorAll(".produto");
    produtos.forEach((produto, index) => {
        const indice = index + 1;
        produto.querySelector('legend').textContent = `Produto - ${indice}`;
        const conteudoModelo = modeloProduto.content.querySelector(".produto");
        produto.querySelectorAll('label').forEach((label, i) => {
            const forModelo = conteudoModelo.querySelectorAll('label')[i].getAttribute("for");
            label.setAttribute("for", `${forModelo}${indice}`);
        });
        produto.querySelectorAll('input').forEach((input, i) => {
            const idModelo = conteudoModelo.querySelectorAll('input')[i].getAttribute("id");
            const nameModelo = conteudoModelo.querySelectorAll('input')[i].getAttribute("name");
            input.setAttribute("id", `${idModelo}${indice}`);
            input.setAttribute("name", `${nameModelo}${indice}`);
        });

        const removerProduto = produto.querySelector('.remover-produto');
        removerProduto.onclick = function () {
            let produtosAtuais = document.querySelectorAll('.produto');
            if (produtosAtuais.length > 1) {
                produto.remove();
                atualizarInfoProduto();
            }else{
                alert("Mantenha no mínimo 1 produto!")
            }
        };

        const unidadesDeMedida = produto.querySelectorAll(".unidades-de-medida")
        const inputUnidadeMedida = produto.querySelector('input[name^="unidade-de-medida"]')

        unidadesDeMedida.forEach(unidadeSelecionada => {
            unidadeSelecionada.onclick = () => {
                inputUnidadeMedida.value = unidadeSelecionada.innerText;
            }
        })

        const qdtEstoque = produto.querySelector('input[name^="quantidade-estoque"]');
        const valorUnitario = produto.querySelector('input[name^="valor-unitario"]');
        const valorTotal = produto.querySelector('input[name^="valor-total"]');

        function calculoValorTotal() {
            const resultado = qdtEstoque.value * valorUnitario.value;
            valorTotal.value = resultado.toFixed(2);
        }
        qdtEstoque.onchange = calculoValorTotal
        valorUnitario.onchange = calculoValorTotal
    })
};


function blobToBase64(blob, callback) {
    const reader = new FileReader();
    reader.onload = function () {
        callback(reader.result);
    };
    reader.readAsDataURL(blob);
}

function salvarAnexo() {
    sessionStorage.setItem("anexos", JSON.stringify(anexos.map(a => ({
        nome: a.nome,
        blob: a.blobBase64
    }))))
}

function adicionarItens() {
    const novoAnexo = modeloAnexo.content.cloneNode(true);
    painelAnexos.appendChild(novoAnexo);
    atualizarItem();
}

function atualizarItem() {
    let itens = document.querySelectorAll(".item");
    itens.forEach((item, index) => {
        const indice = index + 1;
        item.querySelector('p').textContent = `Documento anexo - ${indice}`;

        const removerItem = item.querySelector('.remover-item');
        removerItem.onclick = function () {
            item.remove();
            anexos.splice(index, 1);
            salvarAnexo();
            atualizarItem();
        };

        const verAnexo = item.querySelector('.ver-anexo');
        verAnexo.onclick = function () {
            if (!anexos[index]) return;
            const anexo = anexos[index];
            const a = document.createElement('a');
            a.href = anexo.blobBase64;
            a.download = anexo.nome;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
    });
};

function salvarDador() {
    const dados = {
        razaoSocial: document.getElementById("razao-social").value,
        nomeFantasia: document.getElementById("cnpj").value,
        cnpj: document.getElementById("nome-fantasia").value,
        inscricaoEstadual: document.getElementById("inscricao-estadual").value,
        cep: document.getElementById("cep").value,
        inscricaoMunicipal: document.getElementById("incricao-municipal").value,
        endereco: document.getElementById("endereco").value,
        numero: document.getElementById("numero-do-endereco").value,
        complemento: document.getElementById("complemento-do-endereco").value,
        bairro: document.getElementById("bairro").value,
        municipio: document.getElementById("municipio").value,
        estado: document.getElementById("estado").value,
        nomeContato: document.getElementById("nome-contato").value,
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        produtos: [],
        anexos: []
    }

    document.querySelectorAll("#painel-produtos .produto").forEach((produto, index) => {
        dados.produtos.push({
            indice: index + 1,
            descricaoProduto: produto.querySelector('input[name^="produto"]').value,
            unidadeMedida: produto.querySelector('input[name^="unidade-de-medida"]').value,
            qtdeEstoque: produto.querySelector('input[name^="quantidade-estoque"]').value,
            valorUnitario: produto.querySelector('input[name^="valor-unitario"]').value,
            valorTotal: produto.querySelector('input[name^="valor-total"]').value
        });
    });


    anexos.forEach((anexo, index) => {
        dados.anexos.push({
            indice: index + 1,
            nomeArquivo: anexo.nome,
            blobArquivo: anexo.blobBase64
        });
    });

    console.log(JSON.stringify(dados, null, 2));
}