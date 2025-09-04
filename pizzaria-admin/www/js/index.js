document.addEventListener('deviceready', onDeviceReady, false);

let applista = null;
let appcadastro = null;
let pizza = null;
let preco = null;
let imagem = null;
let listaPizzasCadastradas = null;
let itemid = null;

function onDeviceReady() {
  cordova.plugin.http.setDataSerializer('json');

  applista = document.getElementById("applista");
  appcadastro = document.getElementById("appcadastro");
  pizza = document.getElementById("pizza");
  preco = document.getElementById("preco");
  imagem = document.getElementById("imagem");

  document.getElementById("btnNovo").addEventListener("click", novo);
  document.getElementById("btnCancelar").addEventListener("click", cancelar);
  document.getElementById("btnFoto").addEventListener("click", tirarFoto);
  document.getElementById("btnSalvar").addEventListener("click", salvar);
  document.getElementById("btnExcluir").addEventListener("click", excluir);

  carregarPizzas();

}

function novo(){
  applista.style.display = 'none';
  appcadastro.style.display = 'flex';
}

function cancelar(){
  //O botão id="btnCancelar" deve fechar a tela de cadastro e retornar para a listagem das pizzas já cadastradas:
  applista.style.display = 'flex'; // exibe lista
  appcadastro.style.display = 'none'; // oculta cadastro
  limparCampos();
}

function limparCampos(){
  document.getElementById('pizza').value = '';
  document.getElementById('preco').value = '';
  document.getElementById('imagem').style.backgroundImage = "url('')";
}

const tirarFoto = () => {
  navigator.camera.getPicture(onSuccess, onFail, {  
    quality: 50, 
    destinationType: Camera.DestinationType.DATA_URL 
  });      
}
function onFail(message) {
  alert('Failed because: ' + message); 
} 
function onSuccess(imageData) { 
  document.getElementById('imagem').style.backgroundImage = "url('" + imageData + "')"; 
} 

function salvar(){
  if(pizza.value === '' || preco.value === ''){
    alert('Por favor, preencha todos os campos!');
    return;
  }
  if(isNaN(preco.value)){
    alert('Por favor, insira um preço válido! (somente números)');
    return;
  }

  cordova.plugin.http.post('https://backend-s0hl.onrender.com/admin/pizza/',{
    pizzaria: 'pizzaria_da_dib',
    pizza: pizza.value,
    preco: preco.value,
    imagem: imagem.style.backgroundImage
  }, {}, function(response) {
    alert('Pizza cadastrada com sucesso!');
    limparCampos();
  }, function(response) {
    alert('Erro ao cadastrar pizza: ' + response.error);
  });
}

function excluir(){
  if(pizza.value === ''){
    alert('Por favor, preencha o nome da pizza!');
    return;
  }

  cordova.plugin.http.delete('https://backend-s0hl.onrender.com/admin/pizza/pizzaria_da_dib/' + pizza.value, 
    {}, {}, function(response) {
      alert('Pizza excluída com sucesso!');
      limparCampos();
  }, function(response) {
    alert('Erro ao excluir pizza: ' + response.error);
  });
}

function carregarPizzas(){
  cordova.plugin.http.get('https://backend-s0hl.onrender.com/admin/pizzas/pizzaria_da_dib',
    {}, {}, function(response) {
      if(response.data != ''){
        listaPizzasCadastradas = JSON.parse(response.data);

        listaPizzasCadastradas.forEach((item, idx) => {
            const newDiv = document.createElement('div');
            newDiv.classList.add('linha');
            newDiv.innerHTML = item.pizza;
            newDiv.id = idx;
            newDiv.onclick = function () {
              carregarDadosPizza(newDiv.id);
            };
            listaPizzas.appendChild(newDiv);
            console.log(item);
            console.log(listaPizzasCadastradas);
        });
      }
    }, function(response) {
      alert('Erro ao carregar pizzas: ' + response.error);
    });
}

function carregarDadosPizza(id){
  const item = listaPizzasCadastradas[id];
  pizza.value = item.pizza;
  preco.value = item.preco;
  imagem.style.backgroundImage = item.imagem;
  novo();

  itemid = id;

  document.getElementById("btnSalvar").innerText = 'Atualizar';
  document.getElementById("btnSalvar").removeEventListener("click", salvar);
  document.getElementById("btnSalvar").addEventListener("click", atualizar);
}

function atualizar(){
  const item = listaPizzasCadastradas[itemid];

  if(pizza.value === '' || preco.value === ''){
    alert('Por favor, preencha todos os campos!');
    return;
  }
  if(isNaN(preco.value)){
    alert('Por favor, insira um preço válido! (somente números)');
    return;
  }

  cordova.plugin.http.put('https://backend-s0hl.onrender.com/admin/pizza/', {
    pizzaid: item.id,
    pizzaria: 'pizzaria_da_dib',
    pizza: pizza.value,
    preco: preco.value,
    imagem: imagem.style.backgroundImage
  }, {}, function(response) {
    alert('Pizza atualizada com sucesso!');
    limparCampos();
  }, function(response) {
    alert('Erro ao atualizar pizza: ' + response.error);
    cancelar();
  });

  document.getElementById("btnSalvar").innerText = 'Salvar';
  document.getElementById("btnSalvar").removeEventListener("click", atualizar);
  document.getElementById("btnSalvar").addEventListener("click", salvar);

  itemid = null;
}